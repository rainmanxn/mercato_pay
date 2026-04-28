# Prompt — High-Risk Change Verification

```txt
Read:
- AGENTS.md
- PROJECT_STATE.md
- .ai/shared/REVIEW_CHECKLIST.md

Verify the requested high-risk change or milestone.

Steps:
1. Identify the exact requirement being claimed as complete.
2. Inspect the implementation.
3. Identify the naive failure mode.
4. Verify the code actually prevents it.
5. Check whether tests prove the behavior.
6. If tests are missing, write the exact test cases to add.
7. Grade the result:
   WEAK / ACCEPTABLE / STRONG / SENIOR-LEVEL

Output:
- Requirement
- Implementation status
- Failure mode coverage
- Tests present or missing
- Must-fix issues
- Residual risks
```
