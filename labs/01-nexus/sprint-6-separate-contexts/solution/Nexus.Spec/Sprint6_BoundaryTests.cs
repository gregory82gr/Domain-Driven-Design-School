using System.Reflection;
using Nexus.Alarms;
using Nexus.Compliance;
using Nexus.Diagnostics;
using Nexus.Host;
using Nexus.Kernel;
using Nexus.Storage;
using Xunit;

public class Sprint6_BoundaryTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    private sealed class FixedClock : IClock { public DateTimeOffset UtcNow { get; set; } = T; }

    private static readonly Assembly Kernel = typeof(AggregateRoot).Assembly, Alarms = typeof(AlarmFlood).Assembly,
        Diagnostics = typeof(RootCauseCase).Assembly, Compliance = typeof(ReportFile).Assembly,
        Storage = typeof(NexusDb).Assembly, Host = typeof(NexusConsole).Assembly;

    /* ---------- the context map, as a test ---------- */

    // Who may use whom. If you need a new line here, first talk about it, and then change the map.
    private static readonly Dictionary<Assembly, Assembly[]> Map = new()
    {
        [Kernel] = [],
        [Alarms] = [Kernel],
        [Diagnostics] = [Kernel],
        [Compliance] = [Kernel],
        [Storage] = [Kernel, Diagnostics],
        [Host] = [Kernel, Alarms, Diagnostics, Compliance]
    };

    [Fact]
    public void Every_project_uses_only_what_the_map_allows()
    {
        foreach (var (project, allowed) in Map)
        {
            var used = project.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Nexus."));
            var forbidden = used.Except(allowed.Select(a => a.GetName().Name!)).ToList();
            Assert.True(forbidden.Count == 0, $"{project.GetName().Name} must not use {string.Join(", ", forbidden)}");
        }
    }

    [Fact]
    public void The_shared_kernel_grows_only_on_purpose() =>
        Assert.Equal(
            ["AggregateRoot", "AuditTrail", "DomainRuleViolation", "EventDispatcher", "IClock", "IDomainEvent", "SignalTag", "SystemClock"],
            Kernel.GetExportedTypes().Select(t => t.Name).Order());

    [Fact]
    public void No_context_knows_a_framework()
    {
        foreach (var context in new[] { Kernel, Alarms, Diagnostics, Compliance })
            Assert.All(context.GetReferencedAssemblies(), a => Assert.StartsWith(a.Name!.StartsWith("Nexus.") ? "Nexus." : "System", a.Name!));
    }

    [Fact]
    public void Every_aggregate_guards_its_properties()
    {
        var roots = new[] { Alarms, Diagnostics, Compliance }.SelectMany(a => a.GetExportedTypes()).Where(t => t.IsSubclassOf(typeof(AggregateRoot))).ToList();
        Assert.Equal(["AlarmFlood", "ReportFile", "RootCauseCase"], roots.Select(t => t.Name).Order());
        Assert.DoesNotContain(roots.SelectMany(t => t.GetProperties()), p => p.SetMethod is { IsPublic: true });
        Assert.DoesNotContain(roots.SelectMany(t => t.GetConstructors()), c => c.IsPublic);
    }

    /* ---------- the new context ---------- */

    private static ReportFile AReport() => ReportFile.Start("RCA-1", new ReportedCause("FV-104", T));

    [Fact]
    public void A_report_is_due_30_days_after_the_cause_was_found()
    {
        var report = AReport();
        Assert.Equal(T.AddDays(30), report.DueAt);
        Assert.False(report.IsOverdue(T.AddDays(30)));
        Assert.True(report.IsOverdue(T.AddDays(30).AddSeconds(1)));
    }

    [Fact]
    public void A_submitted_report_is_never_overdue_and_is_submitted_once()
    {
        var report = AReport();
        report.Submit("danai", T.AddDays(31));                              // late, but accepted
        Assert.False(report.IsOverdue(T.AddDays(60)));
        Assert.Throws<DomainRuleViolation>(() => report.Submit("danai", T.AddDays(32)));
        Assert.Equal(new ReportSubmitted("RCA-1", "danai", T.AddDays(31)), Assert.Single(report.TakeEvents()));
    }

    /* ---------- the contexts work together ---------- */

    [Fact]
    public void A_verdict_reaches_compliance_in_its_own_words()
    {
        var (clock, events) = (new FixedClock(), new EventDispatcher());
        var (desk, compliance) = (new DiagnosticsDesk(clock, events), new ComplianceDesk(clock));
        ReportPolicy.Apply(events, compliance);

        desk.OpenCase("RCA-1", "U1");
        desk.AddEvidence("RCA-1", "U1.FW.FV104.POS", T, T.AddMinutes(4), "latency above 200 ms");
        desk.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        desk.CloseCase("RCA-1", "FV-104", "engineer-2210");

        Assert.Equal(new ReportedCause("FV-104", T), compliance.Find("RCA-1").Cause);
        clock.UtcNow = T.AddDays(31);
        Assert.Equal("RCA-1", Assert.Single(compliance.Overdue()).IncidentNumber);
    }
}
