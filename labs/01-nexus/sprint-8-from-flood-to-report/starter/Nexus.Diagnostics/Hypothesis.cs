namespace Nexus.Diagnostics;

/// <summary>
/// A possible cause inside a case. It is an entity: its confidence changes, and it is still the same hypothesis.
/// Everybody can read it. The methods that change it are internal, and RootCauseCase is the one that calls them.
/// </summary>
public sealed class Hypothesis
{
    internal Hypothesis(string cause, ConfidenceScore confidence) => (Cause, Confidence) = (cause, confidence);

    public string Cause { get; }
    public ConfidenceScore Confidence { get; private set; }
    public string? RejectedBecause { get; private set; }
    public bool IsRejected => RejectedBecause is not null;

    internal void Rescore(ConfidenceScore confidence) => Confidence = confidence;
    internal void Reject(string reason) => RejectedBecause = reason;
}
