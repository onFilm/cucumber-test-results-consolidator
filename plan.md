# Cucumber History Analytics - Implementation Plan

## Goal

Develop a production-quality, reusable npm CLI package (`cucumber-history-analytics`) that consolidates historical Jenkins cucumber test results and generates meaningful analytics, including flaky test detection, historical trend analysis, and execution stability metrics.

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
- `HtmlReportBuilder`: Generates the self-contained HTML dashboard using Handlebars and ECharts.
- `JsonReportBuilder`: Outputs machine-readable analytics.
- `CLI`: Commands (`analyze`, `generate`, `validate-config`) implemented using `commander` or `yargs`.

---

## Implementation Roadmap (Folder Structure & Phases)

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
