using System.Text.Json;
using Bank.Contracts;
using Bank.Kernel;

namespace Bank.Accounts.Door;

/// <summary>Turns messages into calls. In a real service, a few lines of ASP.NET Core would stand in front of it.</summary>
public sealed class AccountsDoor(AccountService accounts)
{
    /// <summary>A refusal is an ordinary answer. Only what nobody expected leaves this method as an exception.</summary>
    public string Receive(string type, string body)
    {
        try
        {
            switch (type)
            {
                case nameof(ReserveMoneyV1):
                    var r = Read<ReserveMoneyV1>(body);
                    accounts.Reserve(r.Iban, r.PaymentId, new Money(r.Amount, Currency.Parse(r.Currency)));
                    break;
                case nameof(SettleMoneyV1):
                    var s = Read<SettleMoneyV1>(body);
                    accounts.Settle(s.Iban, s.PaymentId);
                    break;
                case nameof(ReleaseMoneyV1):
                    var f = Read<ReleaseMoneyV1>(body);
                    accounts.Release(f.Iban, f.PaymentId);
                    break;
                default:
                    throw new ArgumentException($"Accounts doesn't know the request '{type}'.", nameof(type));
            }
            return JsonSerializer.Serialize(new MoneyAnswerV1(true));
        }
        catch (DomainRuleViolation refused) { return JsonSerializer.Serialize(new MoneyAnswerV1(false, refused.Message)); }
    }

    private static T Read<T>(string body) => JsonSerializer.Deserialize<T>(body) ?? throw new ArgumentException($"This is not a {typeof(T).Name}.", nameof(body));
}
