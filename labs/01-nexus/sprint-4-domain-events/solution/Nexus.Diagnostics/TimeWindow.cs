namespace Nexus.Diagnostics;

/// <summary>A stretch of time with a start and a later end. Both ends belong to it.</summary>
public sealed record TimeWindow
{
    public DateTimeOffset Start { get; }
    public DateTimeOffset End { get; }

    public TimeWindow(DateTimeOffset start, DateTimeOffset end)
    {
        if (end <= start)
            throw new ArgumentException("A time window must end after it starts.", nameof(end));
        Start = start;
        End = end;
    }

    public TimeSpan Length => End - Start;

    public bool Contains(DateTimeOffset moment) => moment >= Start && moment <= End;
}
