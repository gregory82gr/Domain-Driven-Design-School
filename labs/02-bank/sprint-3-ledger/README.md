# Bank, sprint 3: The books that always balance

Add a second context with double-entry bookkeeping, and compare the two every day.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/bank-3)

```bash
cd labs/02-bank/sprint-3-ledger/starter
dotnet test Bank.Tests   # green, keep it green
dotnet test Bank.Spec    # red, turn it green
```

**Done when:** each movement of customer money has one balanced entry.

**Careful:** Accounts and Ledger share a word and not a class.
