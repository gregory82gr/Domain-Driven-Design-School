# Sprint 3: A case that guards itself

Move the rules of an investigation from the callers into the aggregate `RootCauseCase`.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-3)

```bash
cd labs/01-nexus/sprint-3-aggregate/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** A case can't close without evidence and a signature, a closed case doesn't change, and what was ruled out stays on record.

**Careful:** Three old tests have to change: the last two `Known_bug_...` tests, and one that closed a case without evidence.
