using Bank.Network;

namespace Bank.Host;

/// <summary>Takes the place of the network as long as nobody has connected one.</summary>
public sealed class OfflineScheme : IInstantScheme
{
    public StatusReport Submit(CreditTransfer transfer) => throw new TimeoutException();
    public StatusReport? Status(string endToEndId) => throw new TimeoutException();
}
