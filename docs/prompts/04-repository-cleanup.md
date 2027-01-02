# 04 · Repository cleanup and contributor onboarding

Make Tech Mastery Hub easy to clone, run, understand and contribute to. Implement this work throughout the redesign. For a standalone cleanup request, preserve all working application behavior. This specification controls documentation placement, including older instructions to put progress records at the root.

## 1. Inventory before changing paths

- Inspect tracked files, hidden configuration, ignored and untracked paths, worktree changes, nested projects, package managers, runtime versions, CI, deployment and build entry points. Respect scoped AGENTS.md files.
- Run the baseline checks where possible. Record pre-existing failures. Protect uncommitted work and establish a recoverable checkpoint without staging unrelated or sensitive content.
- Classify each root entry as keep, move, consolidate, regenerate or remove. Record a short reason for surprising decisions. Check dynamic imports, glob patterns, public URLs, scripts and external tooling before declaring a file unused.
- Preserve Interview Preparations, question banks, answers, References, progress, bookmarks, deep links and assets. Keep all redesign specifications. Preserve licenses, notices, attribution, security policies and governance. Flag unresolved ownership or license questions. Never invent a license.

## 2. Organize by audience and purpose

Use the smallest layout that fits the actual framework. Keep framework-required names and locations. Create directories only for real content.

| Location | Responsibility |
|---|---|
| Root | README.md, CONTRIBUTING.md, AGENTS.md, existing legal files, essential manifests, lockfiles, tool configuration and safe environment example if needed |
| docs/prompts/ | All four numbered redesign specifications |
| docs/project/ | Progress, current state, coverage, verification backlog and decision records |
| docs/architecture/ | Maintained architecture, simulation model and extension guides |
| docs/setup/ | Detailed setup or troubleshooting that would crowd the README |
| scripts/ | Reusable setup, validation and maintenance commands |
| Source, public assets and tests | Follow the detected framework and existing test conventions |
| .github/ or provider equivalent | Workflows, issue and PR templates in supported discovery locations |

Move ARCHITECTURE.md into docs/architecture/ where compatible. Consolidate redundant project records into one authoritative location per topic. Update every reader, writer and link, including automation and resume instructions. Keep root pointers only for real consumers. Avoid empty placeholders, duplicate trees and generic archive folders.

Use history-friendly moves. Update path aliases, imports, relative URLs, test fixtures, package scripts, Docker contexts, CI cache keys, documentation, routing and deployment references together. Check filename case on a case-sensitive filesystem. Avoid unrelated framework migrations, package upgrades and formatting churn.

## 3. Clean generated and local files

Review .gitignore and any build-context ignore files. Exclude local credentials, private environment files, dependency installs, caches, logs, temporary exports, test output and generated builds where reproducible. Preserve required checked-in artifacts, shared editor settings, example files and correct lockfiles. Ignore rules do not untrack existing files. Verify replacements before removing tracked generated output. Never bulk-clean untracked files, erase local configuration or rewrite Git history.

Remove obsolete tracked boilerplate, duplicate documentation, dead scripts and unused assets only after checking consumers. Verify dependency removals against runtime, tooling and CI. Use the existing package manager. If credentials appear tracked, report affected paths privately without values and recommend rotation.

## 4. Rewrite README.md for a first-time visitor

Put a short purpose statement and shortest working quick start first. Use actual project commands, supported versions and verified paths. Include:

1. What works today, one concrete learning journey and optional current screenshot with alt text.
2. Required tools and versions, package manager, clone and directory commands, dependency installation, environment setup, start command, local URL, expected first screen and how to stop.
3. Which features work locally without accounts. Prefer a safe synthetic-data demo when external services are optional. Document real prerequisites for restricted integrations. Never commit secrets or make production credentials the default.
4. Supported Windows PowerShell and macOS/Linux differences, ports, common installation errors and fixes. Label untested platforms.
5. Commands for tests, lint, type checks, production build and preview as applicable. Explain outputs.
6. A concise directory map and links to contribution, architecture, support, security and license information where available.

Use the actual public clone URL only when verified safe. Otherwise mark the URL placeholder clearly. Remove stale badges, outdated screenshots, inaccessible internal links and future features described as shipped.

## 5. Rewrite CONTRIBUTING.md for a first contribution

Document local setup by linking to README. Explain branch and PR conventions actually used, formatting, testing, accessibility, security reporting, and review expectations. Provide a worked example using real paths for adding a technology, relationship or simulation, including schema validation, evidence, a test and expected outcome. Include how to update documentation and avoid breaking saved data. Distinguish proposed practices from enforced checks.

## 6. Fresh-clone acceptance test

- Test the exact candidate revision in a new temporary checkout with no inherited project dependencies, private environment files, global project CLI or running development services. If changes are uncommitted, use an isolated snapshot of intended deliverables without changing the user's index. Report it as a snapshot and repeat on a real clone when available.
- Follow only README instructions. Use the lockfile-compatible reproducible install. Start the application and verify the documented URL, initial screen, a working interaction, Interview Preparations and References. Refresh deep links. Check missing assets and browser errors.
- Run documented checks and production build. Validate Markdown links, tracked path casing, CI references and setup on each available supported platform. Verify install and build leave tracked files unchanged. Stop only processes started by the test.
- Fix failures at the source and repeat. Reuse existing CI to automate appropriate checks where feasible. Avoid duplicate workflows and external publication.
- Report moves and removals with reasons, retained root exceptions, exact tested revision or snapshot, environment, commands, outcomes and any unverified steps. Distinguish local clone success from public remote availability. Never claim that anyone can clone a private repository without access.
