# Cucumber History Analytics - Implementation Plan

## Goal

Develop a production-quality, reusable npm CLI package (`cucumber-history-analytics`) that consolidates historical Jenkins cucumber test results and generates meaningful analytics, including flaky test detection, historical trend analysis, and execution stability metrics.

## User Review Required

> [!IMPORTANT]
> Please review the architecture proposal and the phased implementation roadmap below. Once approved, I will begin execution by creating `skill.md`, setting up the TypeScript project, and starting Phase 1.

## Open Questions

> [!WARNING]
> 1. **Storage Strategy**: The prompt gives three options (SQLite, Embedded JSON, In-memory). Since the tool will run within a Jenkins job, fetching the latest 15 runs via the Jenkins API and processing them in-memory is the simplest maintainable solution (no complex local DB state to manage across ephemeral Jenkins nodes). Do you approve the "In-memory with serialization" approach?
> 2. **Build Tool**: For bundling the CLI package, I recommend `tsup` (esbuild-based) for fast, zero-config TypeScript bundling instead of plain `tsc`. Is this acceptable?
> 3. **HTML Templating**: I propose using a lightweight templating engine like `Handlebars` combined with a frontend charting library like `ECharts` to produce a single, self-contained, no-backend HTML dashboard. Does this align with your expectations?

## Proposed Architecture

### Core Domain
- **Entities**: `Build`, `Feature`, `Scenario`, `TestCase`, `ExampleExecution`, `Trend`, `AnalyticsResult`
- **Models**: Strongly typed raw Cucumber JSON structures and normalized Domain/DTO structures.

### Parsers
- `CucumberJsonParser`: Translates raw cucumber JSON files into internal domain models.
- `JenkinsBuildCollector`: Communicates with Jenkins REST API to fetch historical builds, filter by parameters (e.g., `BUILD_TYPE=TEST`), and download their cucumber reports.

### Storage
- `InMemoryStorage`: Handles holding the deserialized domain entities, organizing them by feature/scenario/test for fast querying by the analytics engine.

### Analytics Engine
- `FeatureAnalytics`: Success rates, execution counts, trends.
- `ScenarioAnalytics`: Most failed, first/last failures.
- `TestAnalytics`: Failure streaks, recovery streaks.
- `FlakyAnalysis`: Alternating pass/fail states (instability scoring).
- `TrendAnalysis`: Overall volume, failure, and pass rate trends.

### Reporting & CLI
- `HtmlReportBuilder`: Generates the self-contained HTML dashboard.
- `JsonReportBuilder`: Outputs machine-readable analytics.
- `CLI`: Commands (`analyze`, `generate`, `validate-config`) implemented using `commander` or `yargs`.

---

## Implementation Roadmap (Folder Structure & Phases)

### Pre-requisites (To be created upon approval)
#### [NEW] `skill.md`
Contains engineering principles and completion checklist.
#### [NEW] Project Configs
`package.json`, `tsconfig.json`, `.eslintrc.js`, `.prettierrc`, `jest.config.js`

### Phase 1: Architecture and Models
- Create strongly typed interfaces for Raw Cucumber JSON.
- Create internal domain classes and DTOs.
- *Deliverable: `src/core/models/` and `src/core/domain/` with initial tests.*

### Phase 2: Parsers and Storage
- Implement `JenkinsBuildCollector` to fetch artifacts.
- Implement `CucumberJsonParser` to normalize data.
- Implement `InMemoryStorage`.
- *Deliverable: `src/parsers/` and `src/storage/` with unit tests and fixtures.*

### Phase 3: Analytics Engine
- Implement analyzers for Features, Scenarios, Tests, Flaky states, and Trends.
- *Deliverable: `src/analytics/` with unit tests.*

### Phase 4: HTML Reporting
- Implement Handlebars templates and `ECharts` integrations.
- Implement `HtmlReportBuilder` and `JsonReportBuilder`.
- *Deliverable: `src/reporting/` and `src/templates/`.*

### Phase 5: CLI Integration
- Set up Commander/Yargs.
- Wire together the Collector, Parser, Engine, and Reporter.
- *Deliverable: `src/cli/`.*

### Phase 6: Testing
- E2E flow tests simulating the Jenkins API.
- Integration tests combining all modules.
- *Deliverable: Comprehensive coverage in `test/e2e/` and `test/integration/`.*

### Phase 7: Documentation
- `README.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `API.md`.

## Verification Plan

### Automated Tests
- `npm run test`: Jest unit and integration tests asserting >80% coverage.
- Fixtures will include passing, failing, skipped scenarios, scenario outlines, and known flaky tests to validate the engine.

### Manual Verification
- Will ask you to run `npx tsx src/cli/index.ts analyze --config test-config.yaml` against a sample configuration/Jenkins instance or local fixture data.
- Will inspect the generated `analytics.html` output for visual correctness and interactive charts.
