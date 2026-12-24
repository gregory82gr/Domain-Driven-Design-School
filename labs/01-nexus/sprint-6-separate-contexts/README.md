# Sprint 6: Separate contexts

Turn one project into contexts with borders that a test guards, and add a context for the reports to the authority.

Ticket, diagrams, hints and questions: [open the sprint in the app](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs/nexus-6)

```bash
cd labs/01-nexus/sprint-6-separate-contexts/starter
dotnet test Nexus.Tests   # green, keep it green
dotnet test Nexus.Spec    # red, turn it green
```

**Done when:** Alarms, Diagnostics and Compliance don't know each other, the shared kernel is small, and a test compares the projects with the context map.

**Careful:** The rules don't change, they only move. In the old tests you need one new file with usings and one changed test.
