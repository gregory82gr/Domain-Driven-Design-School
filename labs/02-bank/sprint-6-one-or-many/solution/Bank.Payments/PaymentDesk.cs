using Bank.Kernel;

namespace Bank.Payments;

/// <summary>
/// Leads a payment from the request to its end. The power may fail between any two lines.
/// So each step can be repeated, and we note down that it is done only after it is done.
/// </summary>
public sealed class PaymentDesk(Func<IPayments> work, ICustomerMoney money, IPaymentNetwork network)
{
    /// <param name="id">Chosen by the phone of the customer before the first attempt. A second attempt uses the same id.</param>
    public Payment Pay(string id, string from, string toName, string to, decimal amount, string currency = "EUR")
    {
        var wanted = Payment.Request(id, Iban.Parse(from), new Beneficiary(toName, Iban.Parse(to)), new Money(amount, Currency.Parse(currency)));

        using (var payments = work())
        {
            if (payments.Find(id) is { } known)
            {
                if (!known.AsksForTheSameAs(wanted)) throw new DomainRuleViolation($"The id {id} belongs to another payment.");
            }
            else
            {
                payments.Add(wanted);
                try { payments.Save(); }
                catch (PaymentChangedMeanwhile) { }                         // two taps at the same moment: the other one was faster
            }
        }
        return Continue(id);
    }

    public Payment Find(string id)
    {
        using var payments = work();
        return Known(payments, id);
    }

    /// <summary>Payments that haven't come to their end yet.</summary>
    public IReadOnlyList<Payment> Open()
    {
        using var payments = work();
        return payments.Open();
    }

    /// <summary>Runs every few seconds, and after each start of the program. One payment with a problem doesn't stop the others.</summary>
    public void AskAgain()
    {
        foreach (var id in Open().Select(p => p.Id)) Continue(id);
    }

    /// <summary>Takes the next steps, wherever the payment stands. If it is over, nothing happens.</summary>
    private Payment Continue(string id)
    {
        using var payments = work();
        var payment = Known(payments, id);
        try
        {
            if (payment.Status == PaymentStatus.Requested)
            {
                if (money.Reserve(payment) is { } problem)
                {
                    payment.Refuse(new Refusal(RefusalReason.OurSide, problem));
                    payments.Save();
                    return payment;
                }
                payment.MarkSent();
                payments.Save();                                            // before we send. Otherwise it could be on its way, and we wouldn't know.
                Hear(network.Send(payment));
            }
            else if (payment.Status == PaymentStatus.Sent)
            {
                var answer = network.Ask(payment);
                Hear(answer is NetworkAnswer.NeverSeen ? network.Send(payment) : answer);
            }
            return payment;
        }
        catch (PaymentChangedMeanwhile) { return Find(id); }                // somebody else is already taking care of it
        catch (MoneyNotReachable) { return payment; }                       // it stays where it is, and the next round goes on from there

        void Hear(NetworkAnswer answer)
        {
            // First the money, then our note. The other way round, a power cut in between would leave the money reserved forever.
            if (answer is NetworkAnswer.Arrived)
            {
                money.Settle(payment);
                payment.Settle();
            }
            else if (answer is NetworkAnswer.Refused refused)
            {
                money.Release(payment);
                payment.Refuse(refused.Why);
            }
            else return;                                                    // no news is no news. We neither settle nor release.
            payments.Save();
        }
    }

    private static Payment Known(IPayments payments, string id) => payments.Find(id) ?? throw new DomainRuleViolation($"There is no payment {id}.");
}
