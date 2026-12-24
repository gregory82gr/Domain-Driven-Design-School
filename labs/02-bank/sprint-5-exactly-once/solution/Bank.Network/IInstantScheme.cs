namespace Bank.Network;

// The language of the others. The names are shortened from ISO 20022, the standard for messages between banks (pacs.008 and pacs.002).
// This is a small extract for teaching, not a complete interface.

public sealed record CreditTransfer(string EndToEndId, string DbtrAcct, string CdtrNm, string CdtrAcct, decimal IntrBkSttlmAmt, string Ccy);

/// <param name="TxSts">ACCP: accepted. RJCT: rejected.</param>
/// <param name="Rsn">Only if it was rejected: a code of four characters.</param>
public sealed record StatusReport(string OrgnlEndToEndId, string TxSts, string? Rsn = null);

/// <summary>The connection to the network. Both methods throw a TimeoutException when no answer comes.</summary>
public interface IInstantScheme
{
    /// <summary>In our example, the network knows each id: if the same transfer arrives again, it only repeats its answer.</summary>
    StatusReport Submit(CreditTransfer transfer);

    /// <returns>Null if the network has no payment with this id.</returns>
    StatusReport? Status(string endToEndId);
}
