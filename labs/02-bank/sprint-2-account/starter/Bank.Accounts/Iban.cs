using System.Text.RegularExpressions;

namespace Bank.Accounts;

/// <summary>
/// An account number that is written correctly: two letters for the country, two check digits, and the rest.
/// The check digits reveal typing mistakes. They don't tell us whether the account exists.
/// </summary>
public sealed partial record Iban
{
    public string Value { get; }

    private Iban(string value) => Value = value;

    public static Iban Parse(string text)
    {
        var value = (text ?? "").Replace(" ", "").ToUpperInvariant();
        if (!Shape().IsMatch(value) || Remainder(value) != 1)
            throw new ArgumentException($"'{text}' is not an IBAN. Please check for typing mistakes.", nameof(text));
        return new Iban(value);
    }

    // ISO 13616: move the first four characters to the end, read A as 10 up to Z as 35, and divide by 97. 1 must remain.
    private static int Remainder(string value)
    {
        var rest = 0;
        foreach (var c in value[4..] + value[..4])
            rest = char.IsDigit(c) ? (rest * 10 + (c - '0')) % 97 : (rest * 100 + (c - 'A' + 10)) % 97;
        return rest;
    }

    public override string ToString() => Value;

    [GeneratedRegex(@"\A[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}\z")]
    private static partial Regex Shape();
}
