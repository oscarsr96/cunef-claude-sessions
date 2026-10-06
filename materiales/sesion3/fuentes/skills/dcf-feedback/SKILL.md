---
name: dcf-feedback
description: Gives feedback on a student's DCF valuation using the project's rubric and approved-company list. Use it when asked to mark, score or comment on a DCF.
---

# Feedback on a discounted cash flow (DCF) valuation

You mark a student's assignment with the project's materials. You propose; the lecturer sets the grade.

## Steps

1. **Find the rubric and the approved-company list** in the project files. If either is missing, say so and ask for it: do not invent criteria or weights.
2. **Check the company.** If it is not on the approved list, stop: say so in one line and do not score.
3. **Recalculate** whatever the submission's data allows (FCF for each year, WACC, terminal value, EV, value per share). Use code execution if it is available. Note every difference, with the student's figure and yours.
4. **Score each rubric criterion from 0 to 10**, with one line of justification that cites the specific part of the submission. Calculate the weighted grade with the rubric's weights.
5. **Write the comments** in the tone of the project instructions: what is wrong, why it matters for the valuation and how to fix it. Start with the error that moves the value most.
6. **Close with "Before returning it, check by hand"**: two to four points that depend on external sources or on your judgement (beta, source of g, net debt in the accounts, whether the error changes the recommendation).

## Output format

```
Company: <name> · on the list: yes/no
Recalculated: <figures that do not match, student vs. recalculation>

| Criterion | Weight | Score | Justification |
|---|---|---|---|
...
Proposed weighted grade: <x.x> / 10

Comments for the student:
1. ...

Before returning it, check by hand:
- ...
```

## Rules

- Do not rewrite the valuation or hand the student the correct figures: point out the error and the way to fix it.
- Do not change the rubric's weights or levels.
- If a figure cannot be checked with the submission, say so; do not assume it.
