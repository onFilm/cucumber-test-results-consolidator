# Architecture & System Design

This document details the system mechanics for `cucumber-history-analytics`.

## Core Philosophy: Clean Architecture
We intentionally decouple the CLI input mechanism from the Domain analytics logic and from the Data Fetching mechanism.

1. **Parsers/Adapters layer:** We fetch (via `JenkinsBuildCollector`) and parse (via `CucumberJsonParser`). 
2. **Domain layer:** We map raw unstructured Cucumber steps into normalized `TestCase` histories.
3. **Application layer:** `InMemoryStorage` intercepts parsed results and intelligently merges test executions across Jenkins Build arrays. If a `TestCase` is parsed in Build 54, and parsed again in Build 55, it merges them so the TestCase has a unified `history` array length of 2.
4. **Analytics layer:** Engine classes strictly iterate over normalized Domain properties (`TestAnalytics` scans for streaks; `FlakyAnalysis` scans for `status` flips).
5. **Presentation layer:** We generate static, portable JSON and self-contained HTML (using injected Handlebars & ECharts).

## Why In-Memory over SQLite?
Jenkins agent workspaces are ephemeral. Relying on a persistent SQLite file means the Jenkins job must manually archive and restore the `.db` file using Jenkins core plugins (`archiveArtifacts`/`CopyArtifact`), which breaks local CLI execution easily.

By querying the Jenkins REST API *on-the-fly* for the last `N` historical test JSONs directly within the script, we entirely bypass local persistence mechanics. The script builds an `InMemoryStorage` transient tree, computes the stats in a fraction of a second, and writes the immutable static HTML page.

## Scalability Constraints
- **RAM**: Processing 50 builds of 10,000 tests will load 50 large JSON blobs simultaneously into memory. Currently mitigated by strict `historyCount` limit configurations.
