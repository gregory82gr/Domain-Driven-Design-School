using Bank.Kernel;

namespace Bank.Payments;

/// <summary>Leads a payment from the request to its end. The order of the steps is the most important thing here.</summary>
public sealed class PaymentDesk(ICustomerMoney money, IPaymentNetwork network)
{
    private readonly Dictionary<string, Payment> _payments = [];

    public Payment Pay(string id, string from, string toName, string to, decimal amount, string currency = "EUR")
    {
        var payment = Payment.Request(id, Iban.Parse(from), new Beneficiary(toName, Iban.Parse(to)), new Money(amount, Currency.Parse(currency)));
        _payments.Add(id, payment);

        if (money.Reserve(payment) is { } problem)
        {
            payment.Refuse(new Refusal(RefusalReason.OurSide, problem));
            return payment;
        }
        payment.MarkSent();                             // before we send: from here on, only the network can end it
        Hear(payment, network.Send(payment));
        return payment;
    }

    public Payment Find(string id) => _payments.GetValueOrDefault(id) ?? throw new DomainRuleViolation($"There is no payment {id}.");

    /// <summary>Payments whose end we don't know yet. The money stays reserved.</summary>
    public IReadOnlyList<Payment> Open() => [.. _payments.Values.Where(p => !p.IsOver)];

    /// <summary>Runs every few seconds.</summary>
    public void AskAgain()
    {
        foreach (var payment in Open()) Hear(payment, network.Ask(payment));
    }

    private void Hear(Payment payment, NetworkAnswer answer)
    {
        switch (answer)
        {
            case NetworkAnswer.Arrived:
                payment.Settle();
                money.Settle(payment);
                break;
            case NetworkAnswer.Refused refused:
                payment.Refuse(refused.Why);
                money.Release(payment);
                break;
            case NetworkAnswer.NotKnown:
                break;                                  // no news is no news. We neither settle nor release.
        }
    }
}
