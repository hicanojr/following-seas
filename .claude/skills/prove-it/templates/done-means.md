# Done means template

Paste this at the end of any build prompt. Replace the brackets.

---

Done means:

1. [The new feature does X. Name the command or screen that shows it.]
2. [Existing data still works. Example: my file in data/my-shelf.json still opens with Shelf.load, every item in it.]
3. [Existing behavior still works. Example: login still works.]
4. [The check command passes: the command in .claude/done-check.cmd.]

How to work:

- Split this into tasks. Give each task its own test.
- Run each test once before the change, so I can see it fail, and once after.
- When you finish, show me the actual output of each test. Do not summarize it.
- If any Done means line is not proven by a test or output, say so plainly. Do not mark it done.

---

Before you press Enter, ask: could I check each line of Done means by hand? If a line says "works" and names no command, file, or visible result, rewrite it.
