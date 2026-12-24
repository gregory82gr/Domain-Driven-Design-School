using Nexus.Kernel;

namespace Nexus.FollowUp.Storage;

/// <summary>Nobody sends a message when something does not happen. So we have to look ourselves, for example once a minute.</summary>
/// <param name="beforeSaving">Only for tests: what happens while we are working?</param>
public sealed class DeadlineTimer(FollowUpDb db, IClock clock, Action? beforeSaving = null)
{
    public void Tick()
    {
        foreach (var process in db.FollowUps.Where(f => f.ReportedAt == null).ToList()) process.CheckDeadlines(clock.UtcNow);
        beforeSaving?.Invoke();
        db.SaveChanges();                               // the note "already reminded" and the message, or neither
    }
}
