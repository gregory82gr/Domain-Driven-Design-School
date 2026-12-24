namespace Bank.Contracts;

// Requests to Accounts. Each may arrive twice, and the second time has no effect. The id of the payment makes that possible.

public sealed record ReserveMoneyV1(string PaymentId, string Iban, decimal Amount, string Currency);
public sealed record SettleMoneyV1(string PaymentId, string Iban);
public sealed record ReleaseMoneyV1(string PaymentId, string Iban);

/// <param name="Why">Only if it was refused.</param>
public sealed record MoneyAnswerV1(bool Done, string? Why = null);
