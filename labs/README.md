# The C# project: NEXUS-1 diagnostics

One small .NET 10 project that you improve in sprints. The instructions, with diagrams, hints and questions, are in the app: [The C# project](https://gregory82gr.github.io/Domain-Driven-Design-School/#/labs). Everything you need to compile and test is here.

| Sprint | You start with | You end with |
| --- | --- | --- |
| [1: A net before the trapeze](01-nexus/sprint-1-safety-net) | a static class with public data | a testable class with the same behavior, bugs included |
| [2: Values that mean something](01-nexus/sprint-2-value-objects) | strings, decimals, pairs of dates | `SignalTag`, `ConfidenceScore`, `TimeWindow`, `Evidence` |
| [3: A case that guards itself](01-nexus/sprint-3-aggregate) | rules that live in the callers | the aggregate `RootCauseCase` |
| [4: Alarm floods and domain events](01-nexus/sprint-4-domain-events) | a desk that writes all the news itself | the aggregate `AlarmFlood`, domain events and listeners |
| [5: A database that doesn't bend the model](01-nexus/sprint-5-database) | cases that die with the program | EF Core in a project of its own, and a version that notices collisions |
| [6: Separate contexts](01-nexus/sprint-6-separate-contexts) | one project for everything | three contexts, a small kernel, and a test that guards the map |
| [7: Messages that don't get lost](01-nexus/sprint-7-integration-events) | a call in memory that a restart forgets | an outbox, a relay and an inbox between two databases |
| [8: From alarm to compliance](01-nexus/sprint-8-from-flood-to-report) | nobody notices when nothing happens | a process with deadlines that reminds once |

## How a sprint works

```bash
cd labs/01-nexus/sprint-1-safety-net/starter
dotnet test Nexus.Tests   # green now, and it must stay green
dotnet test Nexus.Spec    # red now (at first it doesn't even compile), green when you are done
```

- `starter/` is where you work. It is the solution of the sprint before it, so you can begin at any sprint.
- `solution/` is one good answer. Look at it after your own attempt.
- Some tests are called `Known_bug_...`. They record what the code does today, not what it should do. The sprint tells you when to change them.

`tools/check-labs.sh` checks these promises: every starter is green in `Nexus.Tests` and red in `Nexus.Spec`, and every solution is green in both.

NEXUS-1 is a demonstrator for teaching. It doesn't control or protect a real plant, and all its data is invented.
