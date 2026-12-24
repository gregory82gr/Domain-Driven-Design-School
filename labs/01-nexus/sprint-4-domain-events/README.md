# Sprint 4: Alarm floods and domain events

Give the model a voice: cases and alarm floods announce what happened, and others react.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-4)

```bash
cd labs/01-nexus/sprint-4-domain-events/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** 47 alarms open one case without a cause, the audit trail is a listener, and a new listener needs no change in the model.

**Careful:** No old test has to change in this sprint. The audit trail must look exactly as before.
