---
name: cloud-handoff
description: Hand a long Claude Code task to a cloud session, then pull it back to the terminal. Use when the user says cloud handoff, run this in the cloud, shut the lid, or teleport back.
---

# Cloud Handoff

Run a long task in a Claude Code cloud session so it keeps going after the laptop lid closes. Pull the session back with teleport when the user returns.

## Launch mode (user wants to send a task to the cloud)

1. Confirm the folder is a git repository with a GitHub remote. If not, stop and say so.
2. Run `git status`. If there are uncommitted changes, ask the user: commit or stash. Do not decide alone.
3. Run `/handoff` if the skill exists, so HANDOFF.md holds the current state. Commit that file.
4. Push the current branch: `git push -u origin <branch>`. The cloud session clones from GitHub, so unpushed work is not included.
5. Confirm the remote branch exists: `git ls-remote --heads origin <branch>`.
6. Check the plan and sign-in:
   - Cloud sessions need claude.ai subscription sign-in (Pro, Max, Ultra, or Team), not an API key.
   - If `claude --cloud` fails on sign-in, tell the user to run `claude auth login`.
7. Start the session: `claude --cloud "<task description>"`.
   - Older versions use `claude --remote` (deprecated alias).
   - Write the task so it can run alone: goal, files in scope, how to test, when to stop.
8. Tell the user the session is running and that it is safe to close the lid. Give the resume steps below.

## Return mode (user is back at the desk)

1. Run `git status`. Commit or stash first, because teleport needs a clean state.
2. Confirm the checkout is the same repository as the session, not a fork.
3. Run `claude --teleport` for a session picker, or `claude --teleport <session-id>` for one session.
   - Inside an open session, `/teleport` or `/tp` opens the same picker.
4. If teleport prints `was not checked out`, stop running commands in the checkout and run the git commands it prints.
5. Run `/project-status` if the skill exists, to confirm where the task landed.

## Limits to state every time

- Local only files, local models, and tools installed only on the user's machine are not in the cloud.
- Secrets in untracked files are not in the cloud. Never commit them to make them available.
- After teleport, the terminal holds its own copy. New local work does not appear in the cloud session.
- A long cloud session compacts older messages. Earlier messages do not copy over; the session continues from a summary.
- Teleport needs the same claude.ai account and the session branch pushed to the remote.

## Source

Claude Code docs: code.claude.com/docs/en/claude-code-on-the-web and code.claude.com/docs/en/cli-reference. Flags checked on 2026-12-19.
