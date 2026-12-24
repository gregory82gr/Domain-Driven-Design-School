using Bank.Accounts;
using Bank.Kernel;
using Bank.Payments;

namespace Bank.Host;

/// <summary>Payments needs the money of a customer, and Accounts has it. The id of the payment becomes the id of the hold.</summary>
public sealed class MoneyAtAccounts(AccountService accounts) : ICustomerMoney
{
    public string? Reserve(Payment payment)
    {
        try
        {
            accounts.Reserve(payment.From.Value, payment.Id, payment.Amount);
            return null;
        }
        catch (DomainRuleViolation refused) { return refused.Message; }
    }

    public void Settle(Payment payment) => accounts.Settle(payment.From.Value, payment.Id);
    public void Release(Payment payment) => accounts.Release(payment.From.Value, payment.Id);
}
