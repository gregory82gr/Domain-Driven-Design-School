using Microsoft.EntityFrameworkCore;

namespace Nexus.Messaging;

/// <summary>A message that waits in the database of the sender.</summary>
public sealed class OutboxMessage
{
    private OutboxMessage(Guid id, string type, string body) => (Id, Type, Body) = (id, type, body);

    public static OutboxMessage From(Message m) => new(m.Id, m.Type, m.Body);
    public Message ToMessage() => new(Id, Type, Body);

    public long Number { get; private set; }            // given by the database: the order of sending
    public Guid Id { get; private set; }
    public string Type { get; private set; }
    public string Body { get; private set; }
    public DateTimeOffset? SentAt { get; private set; }
    public int Attempts { get; private set; }
    public string? LastProblem { get; private set; }

    internal void Sent(DateTimeOffset at) => (SentAt, Attempts, LastProblem) = (at, Attempts + 1, null);
    internal void Failed(string problem) => (Attempts, LastProblem) = (Attempts + 1, problem);
}

/// <summary>Carries waiting messages away. It runs again and again, for example every second in a background service.</summary>
public sealed class OutboxRelay(DbContext db, Action<Message> send, Func<DateTimeOffset> now)
{
    /// <returns>How many messages were sent.</returns>
    public int SendWaiting(int atMost = 100)
    {
        var sent = 0;
        foreach (var waiting in db.Set<OutboxMessage>().Where(m => m.SentAt == null).OrderBy(m => m.Number).Take(atMost).ToList())
        {
            try { send(waiting.ToMessage()); }
            catch (Exception problem)
            {
                waiting.Failed(problem.Message);
                db.SaveChanges();
                break;                                  // the next one must not overtake it
            }
            // If the power fails exactly here, the message was sent and we don't know it. It will be sent again.
            waiting.Sent(now());
            db.SaveChanges();
            sent++;
        }
        return sent;
    }
}
