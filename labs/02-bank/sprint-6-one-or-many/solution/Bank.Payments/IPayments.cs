namespace Bank.Payments;

/// <summary>The payments for one use case.</summary>
public interface IPayments : IDisposable
{
    Payment? Find(string id);
    IReadOnlyList<Payment> Open();
    void Add(Payment payment);

    /// <exception cref="PaymentChangedMeanwhile">Somebody else is working on the same payment.</exception>
    void Save();
}

public sealed class PaymentChangedMeanwhile() : Exception("Somebody else has changed the payment in the meantime.");

/// <summary>For tests and for trying things out. It forgets everything when the program ends.</summary>
public sealed class PaymentsInMemory : IPayments
{
    private readonly Dictionary<string, Payment> _payments = [];

    public Payment? Find(string id) => _payments.GetValueOrDefault(id);
    public IReadOnlyList<Payment> Open() => [.. _payments.Values.Where(p => !p.IsOver)];
    public void Add(Payment payment) => _payments.Add(payment.Id, payment);
    public void Save() { }
    public void Dispose() { }
}
