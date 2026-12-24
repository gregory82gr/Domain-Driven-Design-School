# Bank, sprint 5: Two taps, one payment

Store everything in three databases, and make each step repeatable.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/bank-5)

```bash
cd labs/02-bank/sprint-5-exactly-once/starter
dotnet test Bank.Tests   # green, keep it green
dotnet test Bank.Spec    # red, turn it green
```

**Done when:** a power cut at any moment neither loses money nor pays twice.

**Careful:** One old test changes its meaning on purpose. The tests write small SQLite files to the temporary folder and delete them.
