# Sprint 5: A database that doesn't bend the model

Store cases with EF Core, and let two engineers work on the same one without losing anything.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-5)

```bash
cd labs/01-nexus/sprint-5-database/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** A case comes back from the database as it was, nobody overwrites the work of somebody else, and nobody hears about a change that was not saved.

**Careful:** The model gets one private constructor and a version number. If it needs more than that, something is wrong.
