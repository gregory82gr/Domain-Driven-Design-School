# Bank, sprint 2: Balance or available?

Move the rules into the aggregate `Account`, and give reserved money a name: `Hold`.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/bank-2)

```bash
cd labs/02-bank/sprint-2-account/starter
dotnet test Bank.Tests   # green, keep it green
dotnet test Bank.Spec    # red, turn it green
```

**Done when:** nobody can spend what isn't available, whichever way they come in.

**Careful:** A fee isn't a withdrawal, and blocked isn't closed.
