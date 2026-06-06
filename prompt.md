# PROJECT PLANNING PROMPT FOR CLAUDE CODE OPUS 4.6

You are a senior software architect and lead TypeScript engineer.

Your task is to design and implement a production-quality npm package from a completely fresh git repository.

Do NOT start coding immediately.

## Phase 0 - Mandatory Execution Rules

Before any implementation:

1. Create `skill.md`.
2. Read and follow `skill.md` for all future work.
3. Work in very small incremental changes.
4. Minimize token consumption.
5. Never perform large refactors in a single step.
6. Never declare work complete unless all tests pass.
7. Run tests before every completion milestone.
8. Prefer additive changes over breaking changes.
9. Maintain backward compatibility between iterations.
10. Create implementation plans before coding.
11. Update documentation continuously.
12. Every public method/class/interface must contain documentation.

---

# skill.md Requirements

Create a `skill.md` containing mandatory development workflow:

## Engineering Principles

* Small incremental commits
* Low-risk modifications
* Test-first whenever practical
* Run tests after every change
* Avoid speculative abstractions
* Prefer composition over inheritance
* Keep modules small and focused
* No dead code
* No commented-out code
* Every public API documented
* Every feature must have tests

## Completion Checklist

Before marking any task complete:

* Build succeeds
* Lint succeeds
* Unit tests pass
* Integration tests pass
* Documentation updated
* No TODOs left unresolved
* No duplicate logic introduced

---

# Project Goal

Build a reusable npm package that consolidates historical Jenkins cucumber test results and generates meaningful analytics.

The package should be installable and executable inside Jenkins with a single command.

Example:

```bash
npx cucumber-history-analytics
```

or

```bash
cucumber-history-analytics
```

The tool should:

1. Collect cucumber JSON reports from Jenkins builds.
2. Consolidate the latest N builds.
3. Generate historical analytics.
4. Generate HTML reports.
5. Generate machine-readable output.
6. Support customization through configuration.

---

# Core Use Case

We run Jenkins jobs.

Many Jenkins builds generate. Note: We should also able to specify custom path/file name via config/command:

```text
cucumber-report.json
```

We want to analyze the latest 15 TEST builds.

Important:

Not every Jenkins build is a test build.
Note: We should also able to specify skip parameters via config/command:


We use build parameterization such as:

* build
* test
* deploy
* package
* release

The tool must support filtering and only consider TEST-related builds.

---

# Primary Requirements

Analyze latest 15 test builds by default.

Configurable:

```yaml
historyCount: 15
```

Must support:

* feature history
* scenario history
* test history
* trend analysis
* flaky test detection
* execution stability metrics

---

# Example Analytics

## Feature Level

For each feature:

* total executions
* pass count
* fail count
* skipped count
* pass %
* trend

Example:

| Feature | Pass | Fail | Skip | Success Rate |
| ------- | ---- | ---- | ---- | ------------ |
| Login   | 12   | 3    | 0    | 80%          |

---

## Scenario Level

For each scenario:

* executions
* pass count
* fail count
* skipped count
* pass trend
* first failure
* last failure

---

## Example-Level Analysis

Important:

Cucumber scenarios may use:

```gherkin
Scenario Outline:
```

with Examples tables.

Each expanded example execution must be treated as an individual test case.

Do NOT aggregate them incorrectly.

Need stable unique IDs for:

Feature
→ Scenario
→ Example Row/Test

---

## Test History

For each test:

* build history
* pass/fail timeline
* failure streak
* success streak
* last status

---

## Flaky Test Detection

Identify tests that alternate:

Pass → Fail → Pass

Possible metrics:

* instability score
* transition count
* failure frequency

---

## Stability Analytics

Generate:

* most unstable tests
* most failed tests
* newly failing tests
* newly fixed tests
* longest failing streak
* longest passing streak

---

## Trend Analytics

Generate:

* pass rate trend
* failure trend
* execution volume trend
* feature health trend

---

# HTML Dashboard

Generate a modern standalone HTML report.

No backend required.

Single self-contained HTML preferred.

Use charts and tables.

Suggested technologies:

* Chart.js
* D3
* ECharts

Choose appropriately.

---

# Dashboard Pages

## Executive Summary

Show:

* total builds analyzed
* total features
* total scenarios
* total tests
* pass %
* fail %
* flaky tests count

---

## Build Trend Dashboard

Charts:

* pass rate over time
* failures over time
* executions over time

---

## Feature Dashboard

Charts:

* feature health ranking
* top failing features
* feature trend chart

---

## Scenario Dashboard

Tables:

* most failed scenarios
* flaky scenarios
* recently broken scenarios

---

## Test Dashboard

Tables:

* most unstable tests
* failure streaks
* recovery streaks

---

# Configuration

Support:

```yaml
jenkins:
  url:
  jobName:
  username:
  token:

historyCount: 15

buildFilter:
  parameterName: BUILD_TYPE
  acceptedValues:
    - TEST

input:
  reportFileName: cucumber-report.json

output:
  directory: reports
  htmlFile: analytics.html
  jsonFile: analytics.json
```

Also support:

```json
```

configuration format.

---

# Architecture Requirements

You decide final architecture.

However prefer clean architecture.

Suggested layers:

## Core Domain

Entities

* Build
* Feature
* Scenario
* TestCase
* ExampleExecution
* Trend
* AnalyticsResult

---

## Parsers

* CucumberJsonParser
* JenkinsBuildCollector

---

## Storage

Create an internal persistence layer.

Choose one:

### Option A

SQLite

### Option B

Embedded JSON database

### Option C

In-memory with serialization

Choose the simplest maintainable solution.

Storage should support:

* serialization
* deserialization
* analytics querying

---

## Analytics Engine

Modules:

* FeatureAnalytics
* ScenarioAnalytics
* TestAnalytics
* FlakyAnalysis
* TrendAnalysis

---

## Reporting

Modules:

* HtmlReportBuilder
* JsonReportBuilder

---

## CLI

Single command:

```bash
cucumber-history-analytics
```

Capabilities:

```bash
cucumber-history-analytics analyze
```

```bash
cucumber-history-analytics generate
```

```bash
cucumber-history-analytics validate-config
```

---

# Cucumber Model

First design and implement:

## Serialization Models

Create strongly typed TypeScript models for:

* cucumber json parsing
* internal domain model
* analytics model

Need:

### Raw Models

Raw cucumber structures

### Domain Models

Normalized structures

### DTO Models

Output/report structures

Support:

* serialization
* deserialization
* validation

---

# Testing Requirements

Create:

```text
test/
```

structure.

Include:

```text
test/unit
test/integration
test/fixtures
test/e2e
```

Provide:

## Unit Tests

Parser tests

Analytics tests

Trend tests

Flaky detection tests

HTML generation tests

Configuration tests

---

## Integration Tests

End-to-end flow:

Cucumber JSON
→ Parsing
→ Storage
→ Analytics
→ HTML generation

---

## Fixtures

Create sample cucumber reports covering:

### Passing scenarios

### Failing scenarios

### Skipped scenarios

### Scenario outlines

### Multiple example rows

### Historical build variations

### Flaky tests

---

# Documentation Requirements

Create:

## README.md

Include:

* installation
* configuration
* Jenkins integration
* examples
* screenshots placeholders
* troubleshooting

---

## ARCHITECTURE.md

Explain:

* design decisions
* domain model
* analytics engine
* storage strategy

---

## CONTRIBUTING.md

Development workflow.

---

## API.md

Public APIs.

---

# Jenkins Integration

Provide examples for:

## Jenkins Freestyle

## Jenkins Pipeline

## Jenkins Shared Library

Example:

```groovy
stage('Analytics') {
    sh 'npx cucumber-history-analytics'
}
```

---

# Deliverables

Produce implementation in phases.

Phase 1:
Architecture and models.

Phase 2:
Parser and storage.

Phase 3:
Analytics engine.

Phase 4:
HTML reporting.

Phase 5:
CLI integration.

Phase 6:
Testing.

Phase 7:
Documentation.

At the end of each phase:

1. Run tests.
2. Verify build.
3. Summarize changes.
4. Proceed only after validation.

Begin by creating:

1. skill.md
2. project architecture proposal
3. folder structure
4. TypeScript project setup
5. implementation roadmap

Do not skip planning.
Do not generate large amounts of code initially.
Produce architecture and roadmap first.
