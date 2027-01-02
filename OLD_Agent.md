# Tech Mastery Hub redesign

Apply this section to redesign work only. A question, review or unrelated fix does not authorize a redesign.

When asked to start the redesign, read these specifications in order from the repository root. Read in chunks if needed.

1. docs/prompts/01-architecture.md
2. docs/prompts/02-concept-playground.md
3. docs/prompts/03-engineering-mastery.md
4. docs/prompts/04-repository-cleanup.md
5. docs/prompts/05-existing-repository-migration.md

If a path is missing, locate the matching document by title and confirm its contents. If ambiguous, report the missing input before destructive work. Never silently skip a specification.

Treat these files as one backlog. Merge overlapping requirements once. For direct conflicts within these specifications, 05 governs preservation, migration order, rollback and regression evidence. These safeguards take precedence over deletion instructions. 04 governs layout, onboarding and clean-checkout verification. For product behavior, 03 overrides 02, then 01. Always preserve Interview Preparations, all interview questions and answers, References, related routes, assets, saved progress and user work. Keep the five-section navigation from 02. Respect existing repository conventions and higher-priority instructions.

On first implementation, record the resolved paths, material conflicts, requirements, acceptance tests and current status in docs/project/IMPLEMENTATION_PROGRESS.md or the existing equivalent. Link to the sources instead of copying their contents. On resume, check the actual code, changed specs and previous test evidence. Re-read changed documents and the sections relevant to the next task. Keep the other project records requested in 01 aligned without duplicating the backlog.

For implementation requests, proceed from planning into working code and tests. Follow the reference scenarios in 03 before scaling coverage. Record verified results, gaps and next work at each checkpoint. Never equate a catalog entry with a working simulation.

Read all five before implementing the redesign. Execute the baseline and preservation checks in 05 first. Plan the layout with 04, implement 01–03 in tested slices, then finish the migration and repeat the 04 and 05 checks. Keep project records under docs/project/ and contributor documentation easy to find. Verify a clean checkout using the README. When asked only for repository cleanup, apply 04 with the preservation and regression checks from 05, preserve existing features and avoid starting the product redesign.


An audit-only request permits inspection and reporting only. For implementation, verify current paths and scripts before relying on prior reports. If a protected dependency is uncertain, retain it and continue unrelated work. Never deploy, push, erase user data or rewrite history as part of this migration.
