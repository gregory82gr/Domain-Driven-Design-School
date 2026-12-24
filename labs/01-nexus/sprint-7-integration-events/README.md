# Sprint 7: Messages that don't get lost

Send news from Diagnostics to Compliance across two databases, with an outbox and an inbox.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-7)

```bash
cd labs/01-nexus/sprint-7-integration-events/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** a power cut at any moment neither loses a message nor lets it have an effect twice.

**Careful:** The contract in `Nexus.Contracts` is agreed and stays as it is. The models don't know that messages exist.
