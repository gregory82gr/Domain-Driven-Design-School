using Bank.Payments;

namespace Bank.Network;

/// <summary>Translates between our payments and the messages of the network. No code of theirs gets past this class.</summary>
public sealed class InstantNetwork(IInstantScheme scheme) : IPaymentNetwork
{
    public NetworkAnswer Send(Payment p) => Listen(() => scheme.Submit(
        new CreditTransfer(p.Id, p.From.Value, p.To.Name, p.To.Iban.Value, p.Amount.Amount, p.Amount.Currency.Code)));

    public NetworkAnswer Ask(Payment p) => Listen(() => scheme.Status(p.Id));

    private static NetworkAnswer Listen(Func<StatusReport?> call)
    {
        try { return Translate(call()); }
        catch (TimeoutException) { return new NetworkAnswer.NotKnown(); }       // our line is silent. That says nothing about the payment.
    }

    private static NetworkAnswer Translate(StatusReport? report) => report switch
    {
        { TxSts: "ACCP" } => new NetworkAnswer.Arrived(),
        { TxSts: "RJCT" } => new NetworkAnswer.Refused(new Refusal(Reason(report.Rsn), $"RJCT {report.Rsn}")),
        null => new NetworkAnswer.NeverSeen(),
        _ => new NetworkAnswer.NotKnown()                                       // a status that we don't understand isn't a yes and isn't a no
    };

    private static RefusalReason Reason(string? code) => code switch
    {
        "AC01" => RefusalReason.NoSuchAccount,
        "AC04" => RefusalReason.AccountClosed,
        "AC06" => RefusalReason.AccountBlocked,
        "AB05" or "AB06" or "AB07" => RefusalReason.BankNotReachable,           // a timeout too, but at their side, and the payment was stopped
        _ => RefusalReason.Other
    };
}
