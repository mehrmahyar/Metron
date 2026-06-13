---
description: Kick off a new T-NN agent brief in agent-briefs/ via the brief-writer agent.
argument-hint: <one-line topic of the brief>
---

The user wants to create a new T-NN agent brief for: **$ARGUMENTS**

Delegate this to the `brief-writer` subagent. Pass it the topic above plus this context:

1. Read `agent-briefs/` to find the next free T-NN number.
2. Follow the format established by T-01 / T-02 / T-03 exactly — hard constraints line, Context, Objective, Files (verified to exist), What to build, Reuse rule, Acceptance criteria, Out of scope, Test plan.
3. Verify every file path in the brief against the real repo before listing it.
4. Pick the most relevant `docs/v1/NN_*.md` sections and read them before drafting.
5. End by reporting the brief path and naming which engineer agent (`analytics-engineer`, `frontend-engineer`, `backend-engineer`, `ai-engineer`, or `security-engineer`) should execute it.

Then ask me clarifying questions if scope is fuzzy — depends-on / blocks / phase / effort estimate. Don't guess.
