---
name: record-decision
description: Record a design decision in The Glint's docs. Use when the user makes, changes or drops a design decision, answers an open question, or asks to log or write down a decision.
argument-hint: "[the decision]"
effort: medium
---

Apply this decision to the docs: $ARGUMENTS

(If that's empty, use the decision just made in the conversation.) Docs only; don't change game code.

1. **Check first.** Read `docs/decisions.md` and search `docs/` for the topic. If it's already recorded, say so and stop. If it conflicts with a recorded decision and the user clearly means to change it, the new one wins. If it's unclear whether they mean to, ask instead of guessing.
2. **Design doc.** Update the affected doc (docs map in `CLAUDE.md`) to describe the current state only. No history, no "previously". Mark anything unconfirmed *(idea)*. If the code doesn't do it yet, say so in the doc. Update `docs/glossary.md` if a term changed.
3. **Decisions.** Add it to `docs/decisions.md`, in one or two lines with the next number, using the user's reason if they gave one. Remove the lines it replaces (git keeps them). Ideas get no line.
4. **Open questions.** In `docs/open-questions.md`, remove what this answers, add what it raises, and update "Where things stand" and "Next topics" if they changed. Some design docs have their own Open questions section; keep it in step.
5. **Sweep.** Search `CLAUDE.md`, `README.md` and `docs/` for text that now contradicts the decision.

Finish with a short plain-language summary: what's now decided, what it replaced, any new open question. Don't commit unless asked.
