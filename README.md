# DDD School

An offline-ready web app that teaches **Domain-Driven Design in C#** with one example that grows: NEXUS-1, a demonstrator of a power plant console whose two screens name two different root causes for the same incident.

**Open it:** https://gregory82gr.github.io/Domain-Driven-Design-School/

**Why it exists:** DDD is a way of thinking and not a catalog of patterns. The school aims to train the judgment behind it: to tell similar ideas apart, to know where each one comes from, to notice where a reasonable thought goes wrong, and to look for the cause behind a symptom. That is the aim. Whether the school achieves it is not known yet.

56 lessons in five parts and two C# projects: NEXUS-1 in eight sprints and Alcyone Bank in six.

| Part | What you get |
| --- | --- |
| **Overviews** | How object-oriented design and DDD differ and what each is for (a lesson goes deeper), when not to use DDD, and what is known about DDD in critical systems, with sources and limits |
| **Lessons** | Five parts: why DDD, strategic design, tactical design, technical design, and seeing the whole. The chapters of the menu are the established concepts of DDD, checked against Eric Evans's [DDD Reference](https://www.domainlanguage.com/ddd/reference/). Patterns that come from elsewhere, such as outbox, inbox, sagas, CQRS and event sourcing, are marked as companions. Every idea three times: picture it, see it, name it. Then practice and a quiz. A box in every lesson says what the idea offers in critical systems, and where its limits are. Each lesson ends with its sources |
| **Practice** | A ladder of five levels in every lesson: recognize, complete, write, find the flaw in code that compiles, and judge a case without one right answer. One page shows all exercises by level |
| **Open questions** | Thirteen design questions with two positions that can both be defended, each with its sources |
| **Fine distinctions** | Pairs of concepts that are easy to confuse, each with the question that tells them apart and examples to try |
| **C# projects** | Real .NET 10 code in [`labs/`](labs) with tests that are red until you finish. Every solution is the start of the next sprint. Aggregates, domain events, EF Core, separate contexts, outbox and inbox, a process manager |

NEXUS-1 is an example for teaching. It doesn't control or protect a real plant, and all its data is invented. Alcyone Bank is invented too. It shows how to model money, not how to fulfill the rules for a real bank.

## Run locally

Nothing to install or build:

```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

## Checks (CI)

```bash
node tools/check-static.mjs      # every file is saved for offline use, generated files are up to date, the C# in the app is the C# in labs/
node tools/check-exercises.mjs   # every exercise can be solved; --emit <dir> writes its C# and the C# of the lessons as a project to build
node tools/check-site.mjs        # every page on a phone screen (needs Playwright and the server above)
tools/check-labs.sh              # starters: Tests green, Spec red; solutions: all green (needs the .NET 10 SDK)
```

## Structure

- `js/catalog.js`: every section, chapter and page. The name of a page is the established DDD term, its story is the example it tells. Old addresses of sections are in `DDD.movedSections`, companion patterns in `DDD.companions`. After adding a page, run `node tools/build-pages.mjs`.
- `js/theory.js`: the overviews. `js/distinctions.js`: the fine distinctions. `js/glossary.js`, `js/help.js`.
- `js/lessons/`, `js/practice/`: one file for each lesson. `js/labs/nexus*.js`, `js/labs/bank*.js`: the texts of the sprints.
- `js/labs/code-*.js`: generated from `labs/` by `node tools/build-labs.mjs`.
- `sw.js`: offline support. Add new files to `ASSETS` and raise `VERSION` with every change.

The engine grew out of [Design Patterns School](https://github.com/gregory82gr/design-patterns).
