namespace Bank.Payments;

/// <summary>Why a payment can't be made, as far as our customer has to know.</summary>
public enum RefusalReason { OurSide, NoSuchAccount, AccountClosed, AccountBlocked, BankNotReachable, Other }

/// <param name="Detail">For the colleagues who look into it. Not for the screen of the customer.</param>
public sealed record Refusal(RefusalReason Reason, string Detail);
