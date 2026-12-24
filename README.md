# DDD School

An offline-ready web app that teaches **Domain-Driven Design in C#** with one example that grows: NEXUS-1, a demonstrator of a power plant console whose two screens name two different root causes for the same incident.

**Open it:** https://gregory82gr.github.io/Domain-Driven-Design-School/

This is the first edition, a pilot with 3 lessons and 3 project sprints. Pages marked "Coming soon" show the road ahead.

| Part | What you get |
| --- | --- |
| **Overviews** | How object-oriented design and DDD differ and what each is for, when not to use DDD, and what is known about DDD in critical systems, with sources and limits |
| **Lessons** | *One incident, two truths* (bounded contexts), *Value objects*, *The aggregate*. Every idea three times: picture it, see it, name it. Then practice and a quiz |
| **Fine distinctions** | Pairs of concepts that are easy to confuse, each with the question that tells them apart and examples to try |
| **C# project** | Real .NET 10 code in [`labs/`](labs) with tests that are red until you finish. Every solution is the start of the next sprint |

NEXUS-1 is an example for teaching. It doesn't control or protect a real plant, and all its data is invented.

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

- `js/catalog.js`: every section and page, also the planned ones. After adding a page, run `node tools/build-pages.mjs`.
- `js/theory.js`: the overviews. `js/distinctions.js`: the fine distinctions. `js/glossary.js`, `js/help.js`.
- `js/lessons/`, `js/practice/`: one file for each lesson. `js/labs/nexus.js`: the texts of the sprints.
- `js/labs/code-nexus.js`: generated from `labs/` by `node tools/build-labs.mjs`.
- `sw.js`: offline support. Add new files to `ASSETS` and raise `VERSION` with every change.

The engine grew out of [Design Patterns School](https://github.com/gregory82gr/design-patterns).
