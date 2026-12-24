using System.Text.RegularExpressions;

namespace Nexus.Diagnostics;

/// <summary>The name of a signal, such as U1.FW.FV104.POS: at least two parts, separated by dots.</summary>
public sealed partial record SignalTag
{
    public string Value { get; }

    private SignalTag(string value) => Value = value;

    public static SignalTag Parse(string text)
    {
        var value = (text ?? "").Trim().ToUpperInvariant();
        if (value.Length > 80 || !Shape().IsMatch(value))
            throw new ArgumentException($"'{text}' is not a signal tag. Expected something like U1.FW.FV104.POS.", nameof(text));
        return new SignalTag(value);
    }

    public override string ToString() => Value;

    [GeneratedRegex(@"\A[A-Z0-9-]+(\.[A-Z0-9-]+)+\z")]
    private static partial Regex Shape();
}
