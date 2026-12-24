# Bank, sprint 4: The answer that doesn't come

Send payments to other banks through a translator, and handle three answers: yes, no and not known.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/bank-4)

```bash
cd labs/02-bank/sprint-4-payments/starter
dotnet test Bank.Tests   # green, keep it green
dotnet test Bank.Spec    # red, turn it green
```

**Done when:** silence neither settles nor releases the money.

**Careful:** The codes of the network stay in `Bank.Network`.
