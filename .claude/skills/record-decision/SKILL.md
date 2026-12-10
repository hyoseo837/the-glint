---
name: record-decision
description: Record a design decision in The Glint's docs. Use when the user makes, changes or drops a design decision, answers an open question, or asks to log or write down a decision.
argument-hint: "[the decision]"
effort: medium
---

Apply this decision to the docs: $ARGUMENTS

(If that's empty, use the decision just made in the conversation.) Docs only; don't change game code.

1. **Check first.** Search `docs/` for the topic and find the entries it touches in the index `docs/decisions.md` (or grep `docs/decisions/`) and read only those entries, never a whole decision file. If it's already recorded, say so and stop. If it conflicts with a recorded decision and the user clearly means to change it, the new one wins. If it's unclear whether they mean to, ask instead of guessing.
2. **Design doc.** Update the affected doc (docs map in `CLAUDE.md`) to describe the current state only. No history, no "previously". Mark anything unconfirmed *(idea)*. If the code doesn't do it yet, say so in the doc. Update `docs/glossary.md` if a term changed.
3. **Decision log.** Add an entry at the bottom of the latest file in `docs/decisions/` (after D-x50, start the next file of 50, e.g. `151-200.md`, with the same header line), and add its line at the bottom of the **Active** section of the index `docs/decisions.md` (`- D-0xx · date · title · status`; no link, the file follows from the number). Use the next number and today's date, in the format of the existing entries (Decision, Why, and Rejected/Replaces when they apply). Use the user's reason; don't invent one. On each replaced entry, change only the Status line to `Superseded by D-0xx` (or `Active (<part> superseded by D-0xx)`), and the same status on its index line; a wholly superseded or dropped entry's line moves to its place, by number, in the index's **Superseded and dropped** section. Never drop a line from the index. Never delete or rewrite old entries. Ideas get no entry.
4. **Open questions.** In `docs/open-questions.md`, remove what this answers, add what it raises, and update "Where things stand" and "Next topics" if they changed. Some design docs have their own Open questions section; keep it in step.
5. **Sweep.** Search `CLAUDE.md`, `README.md` and `docs/` for text that now contradicts the decision (old log entries excepted).

Finish with a short plain-language summary: what's now decided, what it replaced, any new open question. Don't commit unless asked.
