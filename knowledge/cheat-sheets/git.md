# Git — Cheat Sheet

> **In one line:** Git saves snapshots of your code so you can go back, work on branches, and merge work from a team.

## Working tree, staging area and commits

**Working folder** → `git add` → **Staging area** → `git commit` → **Local repo** → `git push` → **Remote** (GitHub).

> **Example** After editing two files, stage only the bug fix. The next commit can exclude the unfinished UI changes.

## Reviewing and committing a change

```bash
git status                       # what changed?
git diff                         # see the changes
git add file                     # stage a file
git commit -m "Add login"        # save a snapshot
git log --oneline --graph        # history
git switch -c feature/login      # create and move to a new branch
git pull                         # get and merge others' changes
git push -u origin feature/login # upload your branch
git stash / git stash pop        # park work and bring it back
```

> **Example** `git diff --staged` shows what the next commit will contain. Review it before recording the change.

## Merge and rebase

- **Merge** — joins two branches with a merge commit. Keeps the real history. Safe on shared branches.
- **Rebase** — replays your commits on top of another branch. Clean straight history. **Never rebase commits others already have.**
- **Squash** — combine many commits into one.

> **Example** Rebase an unshared feature branch to replay its commits on an updated base. Merge when preserving a shared branch's history matters.

## Restore, reset and revert

- `git restore file` — throw away unstaged changes.
- `git restore --staged file` — unstage.
- `git reset --soft HEAD~1` — undo the last commit, keep changes staged.
- `git reset HEAD~1` — undo the last commit, keep changes unstaged.
- `git revert <id>` — add a new commit that undoes an old one. **Safe for shared branches.**
- `git reflog` — list of everywhere you've been; recovers "lost" commits.

> **Example** A released commit broke checkout. A revert creates a reviewable correction and keeps the history other developers already have.

## Fetch, pull, stash and cherry-pick

- **fetch** — download changes only. **pull** — fetch and integrate, often by merging or rebasing.
- **cherry-pick** — copy one commit onto your branch (hotfixes).
- **bisect** — binary search for the commit that broke something.
- **HEAD** — where you are now. **Detached HEAD** — you checked out a commit, not a branch.
- **.gitignore** — files Git should never track.
- **Tags** — mark releases: `git tag v1.0.0`.

> **Example** To bring a single fix into a maintenance release, cherry-pick its commit and run the release branch's tests.

## Resolving merge conflicts

1. Git marks the conflict in the file: `<<<<<<<` … `=======` … `>>>>>>>`.
2. Edit the file to the correct version; remove the markers.
3. `git add file`, then `git commit` (or `git rebase --continue`).

> **Example** Two branches edit the same validation rule. Agree on the intended behavior, keep both test cases and verify the result before completing the merge.

## Branching strategies

- **GitHub flow** — `main` + short feature branches + pull requests.
- **Git Flow** — `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`.
- **Trunk-based** — tiny branches merged daily, feature flags hide unfinished work.

> **Example** A team keeps the main branch releasable and integrates small changes behind feature flags.
