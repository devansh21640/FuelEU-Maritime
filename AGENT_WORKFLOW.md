# AI Agent Workflow Log

## Agents Used

- **GitHub Copilot** — inline completions, boilerplate acceleration, repetitive pattern generation
- **Claude** — high-level planning, architecture decisions, structured reasoning across the full assignment

---

## Prompts & Outputs

### Example 1 — Initial Planning Pass

Before writing a single line of code, I asked Claude to read the full assignment brief and break down what actually needed to be built:

> *"Do a deep dive on this FuelEU Maritime assignment and propose a concrete step-by-step implementation plan."*

The response was genuinely useful here. It came back with a phased breakdown that matched how I'd intuitively want to approach this — backend-first, then validate the APIs before touching the frontend. The rough shape it proposed:

```
Phase 1: Requirements + architecture review
Phase 2: Backend + DB implementation
Phase 3: API validation with real test requests
Phase 4: Frontend integration
Phase 5: Documentation and delivery
```

I didn't follow this blindly. Phase 3 (API validation) ended up being woven into Phase 2 rather than a separate step — I was running Supertest integration tests as I built each endpoint, not in a separate pass afterward. But having this skeleton early stopped me from going down frontend rabbit holes before the backend was solid.

---

### Example 2 — Folder Structure for Hexagonal Architecture

Once the plan was set, I asked for a concrete folder structure:

> *"Give me the initial project structure for both backend and frontend, following hexagonal architecture as specified in the assignment."*

Claude suggested a clean split between `core/` (domain + application + ports) and `adapters/` (inbound HTTP + outbound Postgres), which matched the assignment spec closely. The frontend mirrored this — `core/` with no React dependencies, and `adapters/ui/` and `adapters/infrastructure/` for components and the API client respectively.

I did have to make adjustments. The initial suggestion used slightly different naming conventions than what made sense given the existing repo layout, so I renamed a few folders and reorganised where shared types lived. The generated structure was a strong starting point, not a finished answer.

---

### Example 3 — Copilot for Repetitive Patterns

Once the core domain types and port interfaces were defined, Copilot handled a lot of the mechanical work well. Writing the fifth Prisma repository method after the first four, completing `switch` cases, and filling in `try/catch` blocks with consistent error shapes — Copilot's inline completions were faster than typing and rarely wrong for these kinds of patterns.

Where I leaned on it less: anything involving the CB formula or pooling logic. Those needed to be precise, and I wrote them manually then cross-checked against the assignment spec.

---

## Validation / Corrections

The backend and database work came together in roughly 2–3 hours. The integration test suite (`api.integration.test.ts`) was the main validation mechanism — I ran it continuously as I built out endpoints rather than at the end.

A few things needed manual correction after agent suggestions:

- **Environment assumptions**: Claude assumed a local Postgres instance in one suggestion, but the actual setup uses a cloud-hosted DB with SSL. The connection string handling needed adjusting.
- **Pool allocation edge cases**: The greedy allocation algorithm Claude sketched worked for the basic surplus-to-deficit case but didn't correctly handle the constraint that surplus ships must not exit negative. I rewrote that section manually and added specific unit tests to cover it.
- **Frontend state management**: Some of the suggested component structures were slightly over-engineered for what the tabs actually needed. I simplified the Banking and Pooling tabs to manage state locally rather than through a shared context.

---

## Observations

**Where the agent genuinely saved time:**
Getting from zero to a working project structure took maybe 20 minutes instead of an hour. The planning conversation at the start also helped me avoid a mistake I've made before — building a nice frontend before the backend is actually solid. Having an explicit phased plan kept me honest about sequencing.

**Where it fell short:**
The CB formula and pooling rules required me to go back to the assignment spec directly. Agent outputs in this area were plausible-sounding but imprecise — the exact target value (89.3368 gCO₂e/MJ), the energy factor (41,000 MJ/t), and the pool validation constraints needed to come from the document, not from inference. Trusting generated code here without checking would have produced subtly wrong compliance calculations.

**What worked best:**
Using the agent for direction and scaffolding, then doing a proper validation pass — either through tests or by manually reading the generated code against the spec. The most dangerous thing would have been accepting agent output as ground truth and moving on. The most productive pattern was: agent drafts the shape, I verify the substance.

---

## Best Practices Followed

- Started with a full planning conversation before opening an editor. No code until the architecture was clear.
- Backend and DB came first — frontend didn't start until all 28 backend tests were passing.
- Treated agent output as a draft, not a final answer. Every generated snippet was read and understood before being committed.
- Used Copilot for mechanical/repetitive code, manual writing for anything involving business logic or formulas.
- Ran the integration test suite continuously throughout backend development rather than saving testing for the end.
- Reserved the final stretch for documentation — AGENT_WORKFLOW, README, and REFLECTION written after the code was stable, not alongside it.
