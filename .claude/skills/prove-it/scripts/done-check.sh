#!/usr/bin/env bash
# Stop hook: run the project check each time Claude finishes.
# Exit 0 lets Claude stop. Exit 2 sends stderr back to Claude and keeps it working.

input="$(cat)"

# Second attempt in a row: let Claude stop so the hook cannot loop forever.
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

project_dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cmd_file="$project_dir/.claude/done-check.cmd"

# No check configured: do nothing.
[ -f "$cmd_file" ] || exit 0

check_cmd="$(head -n 1 "$cmd_file")"
[ -n "$check_cmd" ] || exit 0

cd "$project_dir" || exit 0

if command -v timeout >/dev/null 2>&1; then
  output="$(timeout 300 bash -c "$check_cmd" 2>&1)"
else
  output="$(bash -c "$check_cmd" 2>&1)"
fi
status=$?

if [ "$status" -eq 0 ]; then
  exit 0
fi

{
  echo "DONE CHECK FAILED (exit $status) for: $check_cmd"
  echo "Last lines of output:"
  printf '%s\n' "$output" | tail -n 40
  echo "Fix the problem, run the check again, and show the actual output before you say the work is done."
} >&2
exit 2
