# Project Inventory

This document maps out the core files and folders in the `cucumber-history-analytics` project.

## Directory Structure

| Path | Purpose |
|------|---------|
| `/src/core/models/` | Raw interface bindings mapping directly to the 3rd-party Cucumber JSON structure and internal configuration interfaces. |
| `/src/core/domain/` | Application-agnostic core domain entities: `Feature`, `Scenario`, `TestCase`, `Build`, and `Trend`. |
| `/src/parsers/` | Modules responsible for translating external state to our internal domain (`CucumberJsonParser`) and orchestrating external API networks (`JenkinsBuildCollector`). |
| `/src/storage/` | Contains the `InMemoryStorage` which aggregates and merges duplicates across multiple fetched chronological builds. |
| `/src/analytics/` | The intelligence center of the tool. Calculates pass streaks, flags flaky tests, and computes volume trends over time. |
| `/src/reporting/` | Exposes the `HtmlReportBuilder` and `JsonReportBuilder` for final output generation. |
| `/src/templates/` | Handlebars HTML template definitions injected with ECharts logic. |
| `/src/cli/` | The executable CLI wrapper built with `commander`. Handles I/O from the terminal. |
| `/test/` | Contains unit tests, integration pipelines, and mock fixtures. |
| `/reports/` | Default ignored folder for generated test artifacts. |

## Key Libraries & Tools
- **TypeScript**: Core language
- **tsup**: Ultra-fast bundler for modern Node environments
- **Jest**: Testing framework
- **Commander**: CLI scaffolding
- **Handlebars**: HTML templating
- **ECharts (via CDN)**: Interactive frontend charting 
