using Nexus.Diagnostics;
using Xunit;

[Collection("NexusConsole")]     // the console is static: classes that use it must not run at the same time
public class Sprint1_SafetyNetTests
{
    private sealed class FixedClock(DateTimeOffset now) : IClock
    {
        public DateTimeOffset UtcNow { get; set; } = now;
    }

    private readonly FixedClock _clock = new(new(2026, 4, 18, 17, 12, 14, TimeSpan.Zero));

    [Fact]
    public void The_desk_takes_the_time_from_its_clock()
    {
        var desk = new DiagnosticsDesk(_clock);
        desk.OpenCase("RCA-1", "U1");
        Assert.Equal(["17:12:14 opened RCA-1"], desk.Audit);
    }

    [Fact]
    public void Time_moves_only_when_the_clock_moves()
    {
        var desk = new DiagnosticsDesk(_clock);
        desk.OpenCase("RCA-1", "U1");
        desk.AddEvidence("RCA-1", "U1.FW.FV104.POS", _clock.UtcNow.AddMinutes(-4), _clock.UtcNow, "slow");   // needed since sprint 3
        desk.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        _clock.UtcNow = _clock.UtcNow.AddMinutes(8);
        desk.CloseCase("RCA-1", "FV-104", "engineer-2210");
        Assert.Equal("17:20:14 engineer-2210 closed RCA-1: FV-104", desk.Audit[^1]);
    }

    [Fact]
    public void Two_desks_share_nothing()
    {
        var one = new DiagnosticsDesk(_clock);
        var two = new DiagnosticsDesk(_clock);
        one.OpenCase("RCA-1", "U1");
        Assert.Empty(two.Audit);
        Assert.Throws<KeyNotFoundException>(() => two.Summary("RCA-1"));
    }

    [Fact]
    public void The_audit_trail_is_read_only()
    {
        var desk = new DiagnosticsDesk(_clock);
        desk.OpenCase("RCA-1", "U1");
        Assert.False(desk.Audit is List<string>, "a caller can cast the audit trail back to a list and change it");
    }

    [Fact]
    public void The_old_console_and_the_desk_give_the_same_answer()
    {
        var desk = new DiagnosticsDesk(_clock);
        NexusConsole.Reset();
        desk.OpenCase("RCA-1", "U1");
        NexusConsole.OpenCase("RCA-1", "U1");
        desk.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        Assert.Equal(desk.Summary("RCA-1"), NexusConsole.Summary("RCA-1"));
    }
}
