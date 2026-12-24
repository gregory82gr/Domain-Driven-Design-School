using Bank.Kernel;

namespace Bank.Payments;

// What this context needs from others, in its own words. Who fulfills it is decided outside.

/// <summary>The money of our customer. It is reserved before we send, and leaves the account only when the payment has arrived.</summary>
public interface ICustomerMoney
{
    /// <returns>Null if the money is reserved. Otherwise the reason why not.</returns>
    string? Reserve(Payment payment);
    void Settle(Payment payment);
    void Release(Payment payment);
}

/// <summary>The way to the other banks.</summary>
public interface IPaymentNetwork
{
    NetworkAnswer Send(Payment payment);

    /// <summary>What has become of it? Asking doesn't send anything.</summary>
    NetworkAnswer Ask(Payment payment);
}

/// <summary>There are three answers, not two.</summary>
public abstract record NetworkAnswer
{
    private NetworkAnswer() { }

    public sealed record Arrived : NetworkAnswer;
    public sealed record Refused(Refusal Why) : NetworkAnswer;

    /// <summary>We don't know. Perhaps it has arrived, perhaps not, perhaps it is still on its way.</summary>
    public sealed record NotKnown : NetworkAnswer;
}
