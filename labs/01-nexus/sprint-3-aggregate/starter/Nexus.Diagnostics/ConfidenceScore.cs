namespace Nexus.Diagnostics;

/// <summary>How strongly the evidence points at a cause: from 0 (not at all) to 1 (certain).</summary>
public readonly record struct ConfidenceScore : IComparable<ConfidenceScore>
{
    public decimal Value { get; }

    public ConfidenceScore(decimal value)
    {
        if (value is < 0m or > 1m)
            throw new ArgumentOutOfRangeException(nameof(value), value, "A confidence score is between 0 and 1.");
        Value = value;
    }

    public static ConfidenceScore FromPercent(decimal percent) => new(percent / 100m);

    public int CompareTo(ConfidenceScore other) => Value.CompareTo(other.Value);

    public override string ToString() => $"{Value * 100m:0}%";
}
