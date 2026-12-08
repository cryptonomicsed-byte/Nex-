# R-Nex--01 core-language plan

Plan only. This pull request does not port the runtime, does not change behavior, and does not tick the checklist row. Bino still has to approve the plan. The row's acceptance line is "Plan follows the polyglot rules; Bino approves."

## What the row asks

Move the graph runtime toward Yemọja Elixir. The eco map's one-line plan is "Port the TS runtime to Elixir." The checklist records the tree as TypeScript 93%, HTML 5%, Shell 1% (GitHub's language scan, which ignores most docs).

A byte count of this checkout on 2026-12-08, docs included, is not that scan: Markdown 28%, TypeScript 26%, extensionless notes 26%, text 8%, JSON 5%, one HTML file 5%, shell under 1%. The part that executes graphs is TypeScript.

## What this repo is today

Package `nex` version 2.5.0. Scripts run on Bun. Two TypeScript interpreters exist side by side:

- `nex-runtime.ts` at the repo root. The package points `main` at `dist/nex-runtime.js`. Header says it executes JSON graphs with the seven primitives.
- `src/runtime/interpreter.ts`, class `NexInterpreter`, with the primitives split into `src/primitives/` (`node`, `link`, `guard`, `rewrite`, `merge`, `spawn`, `eval`).

`src/primitives/spawn.ts` builds an agent in TypeScript today (`SpawnPrimitive.execute` returns `type: "agent"` and a role, goal, and instructions). `src/runtime/interpreter.ts` refuses a graph that has no guard node.

There is also a presentation surface: `dashboard.html` and the many status notes at the repo root. Those are not the runtime.

## One runtime

GitHub repo `Nex` is archived. Its description is "Migrated from Bino-Elgua/Nex" and its last push was 2026-07-16. This repo, `Nex-`, is the living tree (last push 2026-09-28). The eco map still calls `Nex-` a near-duplicate of `Nex` and marks `Nex-` canonical.

This plan picks one runtime: `Nex-`. Archived `Nex` stays archived. Do not revive it, and do not publish a second package named `nex`.

## Polyglot rules this plan follows

From the eco overview on ECC main `453ee7b8`:

- Yemọja is Elixir. It supervises, spawns, and keeps a swarm alive. It must not hold economic state of record.
- The human layer is TypeScript. It may present and receive. It must not reach private memory or control the agent.

So Elixir gets the graph walk, the guard decision, and spawn. TypeScript does not keep agent control. Elixir does not become the ledger for money, settlement, or chain state.

## What moves, later, after this plan is approved

1. Freeze the graph shape that already exists: nodes, links, entry, and the seven primitive names. No behavior change in that step.
2. Choose one of the two TypeScript interpreters as the behavior to preserve. `src/runtime/interpreter.ts` is the one with a real guard rule and separate primitive files. `nex-runtime.ts` is what `package.json` still points at. The port must say which one wins before any Elixir code is written. This plan recommends `src/runtime/interpreter.ts`.
3. An Elixir supervision tree runs one graph the chosen interpreter already runs, side by side, and the results match.
4. Spawn and guard move with that tree. A spawn is a supervised process, not a TypeScript object.
5. TypeScript shrinks to a thin caller that submits a graph and shows a result. Dashboards stay presentation or get deleted. They are not ported into Elixir.
6. Only then delete the TypeScript interpreter.

## What stays out

- Economic state of record. Not Elixir's job.
- The archived `Nex` repo.
- ECC gate files, checklist ticks, and any service deploy.

## What this pull request does not do

It adds this document and nothing else. No runtime code, no dependency change, no checklist edit.
