# Sprint 8: From alarm to compliance

Follow an incident over days and three contexts, and notice when nothing happens.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-8)

```bash
cd labs/01-nexus/sprint-8-from-flood-to-report/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** a silent investigation leads to exactly one reminder, whatever order the messages arrive in.

**Careful:** The process reminds people. It decides nothing about causes or reports.
