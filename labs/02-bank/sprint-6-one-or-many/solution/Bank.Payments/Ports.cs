using Bank.Kernel;

namespace Bank.Payments;

// What this context needs from others, in its own words. Who fulfills it is decided outside.

/// <summary>
/// The money of our customer. It is reserved before we send, and leaves the account only when the payment has arrived.
/// Each of the three may be called again for the same payment. The second time has no effect.
/// If the accounts run in another program, each of them can throw <see cref="MoneyNotReachable"/>.
/// </summary>
public interface ICustomerMoney
{
    /// <returns>Null if the money is reserved. Otherwise the reason why not.</returns>
    string? Reserve(Payment payment);
    void Settle(Payment payment);
    void Release(Payment payment);
}

/// <summary>We have asked for the money and got no answer. Perhaps it is reserved, perhaps not. So we ask again later.</summary>
public sealed class MoneyNotReachable() : Exception("The accounts don't answer.");

/// <summary>The way to the other banks.</summary>
public interface IPaymentNetwork
{
    /// <summary>May be called again with the same payment. The network recognizes the id and doesn't pay twice.</summary>
    NetworkAnswer Send(Payment payment);

    /// <summary>What has become of it? Asking doesn't send anything.</summary>
    NetworkAnswer Ask(Payment payment);
}

/// <summary>Yes and no are not enough.</summary>
public abstract record NetworkAnswer
{
    private NetworkAnswer() { }

    public sealed record Arrived : NetworkAnswer;
    public sealed record Refused(Refusal Why) : NetworkAnswer;

    /// <summary>We don't know. Perhaps it has arrived, perhaps not, perhaps it is still on its way.</summary>
    public sealed record NotKnown : NetworkAnswer;

    /// <summary>The network has never heard of this id. Perhaps our message got lost before it arrived.</summary>
    public sealed record NeverSeen : NetworkAnswer;
}
