namespace Bank.Accounts;

/// <summary>A currency knows how small its smallest coin is. For the euro it is 0.01, for the yen it is 1.</summary>
public sealed record Currency
{
    // The codes and the number of decimals come from the standard ISO 4217.
    public static readonly Currency Eur = new("EUR", 2);
    public static readonly Currency Usd = new("USD", 2);
    public static readonly Currency Gbp = new("GBP", 2);
    public static readonly Currency Jpy = new("JPY", 0);

    private static readonly Currency[] All = [Eur, Usd, Gbp, Jpy];

    public string Code { get; }
    public int Decimals { get; }

    private Currency(string code, int decimals) => (Code, Decimals) = (code, decimals);

    public static Currency Parse(string text) =>
        All.FirstOrDefault(c => c.Code == text?.Trim().ToUpperInvariant())
        ?? throw new ArgumentException($"We keep no accounts in '{text}'.", nameof(text));

    public override string ToString() => Code;
}
