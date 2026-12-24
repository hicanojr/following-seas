---
name: prove-it
description: Make Claude prove work is done and correct. Writes a Done means list, splits work into tasks with their own tests, and installs a Stop hook that runs a check each time Claude finishes. Use when starting a build or when the user says prove it, done means, or verify before finishing.
---

# Prove It

Claude can say all tests pass while the real feature is broken. This skill closes that gap with three parts: a Done means list, one test per task, and a Stop hook.

## Step 1: Write the Done means list

Use `templates/done-means.md`. Fill it with the user. Rules:

- Each line is something the user could check by hand.
- At least one line protects existing data or behavior. Example: "My file in data/my-shelf.json still opens with Shelf.load, every book in it."
- No line says "works well" or "is clean". Each line names a command, a file, or a visible result.

## Step 2: Split the work into tasks, each with its own test

- One task, one test, one expected result.
- Tests must be able to fail. Run each test once before the change to see it fail, then after to see it pass.
- When the work ends, show the actual output of each test. A summary such as "all tests pass" is not accepted.

## Step 3: Install the Stop hook

1. Copy `scripts/done-check.sh` to `.claude/hooks/done-check.sh` in the project. Run `chmod +x` on it.
2. Create `.claude/done-check.cmd` with one line: the command that proves the project is healthy (for example `npm test`, `pytest -q`, or `./scripts/check.sh`).
3. Merge `templates/settings-snippet.json` into `.claude/settings.json`. Keep any hooks already there.
4. Test it: break something on purpose, finish a turn, and confirm Claude is sent back to fix it.

## How the hook behaves

- It runs each time Claude tries to stop.
- If the check command fails, the hook exits with code 2 and sends the last lines of output to Claude. Claude keeps working.
- If `.claude/done-check.cmd` does not exist, the hook does nothing.
- To prevent endless loops, the hook allows Claude to stop on the second attempt in a row (`stop_hook_active`). A failure that remains is then reported to the user in plain words.

## Limits

- The hook checks only what the command checks. A weak command gives weak proof. Add a line to the check for each Done means item that a command can test.
- Items that need a human eye (layout, wording) stay on the Done means list for the user to confirm.
