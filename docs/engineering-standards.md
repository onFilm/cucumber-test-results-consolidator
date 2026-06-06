# Engineering Standards

This document extends the core principles found in `skill.md` for daily contributors.

## Code Style & Formatting
- **Linting**: The project strictly utilizes `@typescript-eslint` bound to standard `eslint:recommended` configurations.
- **Formatting**: Handled implicitly by `Prettier` (with trailing commas, single quotes, and 100 column print width).

## Architectural Boundaries
- Never import a CLI interface module into `src/analytics/` or `src/core/`.
- Never utilize `console.log` inside domain parsers, analytics engines, or storage implementations. Log outputs should purely execute in `src/cli/index.ts` so the library can be consumed quietly by programmatic API users.

## Testing Standards
- **Test-First**: Unit tests must exist for any new domain feature or analytical calculation block.
- **Fixtures**: Instead of complex mock chains, place raw cucumber JSON snippets inside `test/fixtures/` and run the `CucumberJsonParser` against them to create valid mock domain chains for analytics engine tests.
- **No Console Mocks**: Keep test suites quiet and green.
- **Run Locally**: Ensure `npm run test` strictly passes before pushing a branch.

## Commit Methodology
- Use small, atomic, incremental commits.
- "Avoid speculative abstractions" - Do not build generic interfaces to handle problems the tool does not currently face (e.g. do not abstract Jenkins away if we only intend to query Jenkins right now).
