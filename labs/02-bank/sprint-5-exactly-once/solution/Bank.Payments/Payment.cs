using Bank.Kernel;

namespace Bank.Payments;

/// <summary>Sent means: we have let it go and don't know yet how it ends. That is a state of its own, and not an error.</summary>
public enum PaymentStatus { Requested, Sent, Settled, Refused }

/// <summary>For us, an account at another bank is only a name and a number. We know neither its balance nor its status.</summary>
public sealed record Beneficiary(string Name, Iban Iban);

/// <summary>
/// The life of one payment to another bank. It takes time, and in the middle nobody can take it back.
/// </summary>
public sealed class Payment
{
    public string Id { get; }
    public Iban From { get; }
    public Beneficiary To { get; private init; } = null!;
    public Money Amount { get; private init; } = null!;
    public PaymentStatus Status { get; private set; }
    public Refusal? Refusal { get; private set; }

    private Payment(string id, Iban from) => (Id, From) = (id, from);

    public static Payment Request(string id, Iban from, Beneficiary to, Money amount)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new DomainRuleViolation("A payment needs an id.");
        if (string.IsNullOrWhiteSpace(to.Name)) throw new DomainRuleViolation("Who gets the money?");
        if (!amount.IsPositive) throw new DomainRuleViolation($"The amount must be more than zero, and it is {amount}.");
        if (from == to.Iban) throw new DomainRuleViolation("The two accounts are the same.");
        return new Payment(id, from) { To = to, Amount = amount };
    }

    /// <summary>Is it the same wish, or another one that uses the same id by mistake?</summary>
    public bool AsksForTheSameAs(Payment other) => (Id, From, To, Amount) == (other.Id, other.From, other.To, other.Amount);

    public bool IsOver => Status is PaymentStatus.Settled or PaymentStatus.Refused;

    public void MarkSent()
    {
        if (Status != PaymentStatus.Requested) throw new DomainRuleViolation($"Payment {Id} is {Status} and can't be sent.");
        Status = PaymentStatus.Sent;
    }

    public void Settle()
    {
        if (Status == PaymentStatus.Settled) return;                    // the same news again
        if (Status != PaymentStatus.Sent) throw new DomainRuleViolation($"Payment {Id} is {Status} and can't be settled.");
        Status = PaymentStatus.Settled;
    }

    public void Refuse(Refusal why)
    {
        if (Status == PaymentStatus.Refused) return;
        if (Status == PaymentStatus.Settled) throw new DomainRuleViolation($"Payment {Id} has arrived. It can't be refused any more.");
        (Status, Refusal) = (PaymentStatus.Refused, why);
    }
}
