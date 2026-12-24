using System.Text.Json;
using Bank.Contracts;

namespace Bank.Payments.Remote;

/// <summary>Carries text to another program and brings back its answer. Only text gets through, no objects.</summary>
public interface IWire
{
    /// <exception cref="TimeoutException">No answer came. The other side has done the work, or it hasn't.</exception>
    string Ask(string type, string body);
}

/// <summary>The same port as before, and another adapter. PaymentDesk doesn't notice where Accounts lives.</summary>
public sealed class MoneyOverTheWire(IWire wire) : ICustomerMoney
{
    public string? Reserve(Payment p)
    {
        var answer = Ask(new ReserveMoneyV1(p.Id, p.From.Value, p.Amount.Amount, p.Amount.Currency.Code));
        return answer.Done ? null : answer.Why ?? "Accounts gave no reason.";
    }

    public void Settle(Payment p) => MustBeDone(Ask(new SettleMoneyV1(p.Id, p.From.Value)));
    public void Release(Payment p) => MustBeDone(Ask(new ReleaseMoneyV1(p.Id, p.From.Value)));

    private MoneyAnswerV1 Ask<T>(T request)
    {
        try
        {
            var answer = wire.Ask(typeof(T).Name, JsonSerializer.Serialize(request));
            return JsonSerializer.Deserialize<MoneyAnswerV1>(answer) ?? throw new MoneyNotReachable();
        }
        catch (TimeoutException) { throw new MoneyNotReachable(); }
    }

    private static void MustBeDone(MoneyAnswerV1 answer)
    {
        if (!answer.Done) throw new InvalidOperationException($"Accounts refuses what it has promised: {answer.Why}");
    }
}
