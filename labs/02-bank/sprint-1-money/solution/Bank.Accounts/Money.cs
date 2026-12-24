using System.Globalization;

namespace Bank.Accounts;

/// <summary>
/// An amount and its currency, never one without the other. It can always be paid: there is no 0.005 euro.
/// Money can be negative, because a balance can. Whether a deposit may be negative is a question for the account.
/// </summary>
public sealed record Money : IComparable<Money>
{
    public decimal Amount { get; }
    public Currency Currency { get; }

    public Money(decimal amount, Currency currency)
    {
        if (decimal.Round(amount, currency.Decimals) != amount)
            throw new ArgumentException($"{amount.ToString(CultureInfo.InvariantCulture)} {currency} can't be paid. Somebody has to decide first how to round.", nameof(amount));
        (Amount, Currency) = (amount, currency);
    }

    public static Money Euro(decimal amount) => new(amount, Currency.Eur);
    public static Money Zero(Currency currency) => new(0, currency);

    public bool IsPositive => Amount > 0;
    public bool IsZero => Amount == 0;

    public static Money operator +(Money a, Money b) => new(a.Amount + a.Same(b).Amount, a.Currency);
    public static Money operator -(Money a, Money b) => new(a.Amount - a.Same(b).Amount, a.Currency);
    public static Money operator -(Money a) => new(-a.Amount, a.Currency);
    public static bool operator <(Money a, Money b) => a.CompareTo(b) < 0;
    public static bool operator >(Money a, Money b) => a.CompareTo(b) > 0;

    public int CompareTo(Money? other) => other is null ? 1 : Amount.CompareTo(Same(other).Amount);

    /// <summary>Percent of an amount: 1.5 means 1.5%. Half a cent is rounded away from zero, as agreed with the accountants.</summary>
    public Money Percent(decimal percent) =>
        new(decimal.Round(Amount * percent / 100, Currency.Decimals, MidpointRounding.AwayFromZero), Currency);

    /// <summary>Divides without losing a cent. The parts differ by one smallest coin at most, and the first ones are the larger ones.</summary>
    public IReadOnlyList<Money> Split(int parts)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(parts, 1);
        if (Amount < 0) throw new ArgumentException("Only an amount that isn't negative can be split.");

        var coin = new decimal(1, 0, 0, false, (byte)Currency.Decimals);        // 0.01 for the euro, 1 for the yen
        var coins = Amount / coin;
        var (each, left) = (decimal.Floor(coins / parts), coins % parts);
        return [.. Enumerable.Range(0, parts).Select(i => new Money((each + (i < left ? 1 : 0)) * coin, Currency))];
    }

    private Money Same(Money other) => other.Currency == Currency
        ? other
        : throw new ArgumentException($"{this} and {other} have different currencies. Somebody has to exchange first.");

    public override string ToString() => $"{Amount.ToString("F" + Currency.Decimals, CultureInfo.InvariantCulture)} {Currency}";
}
