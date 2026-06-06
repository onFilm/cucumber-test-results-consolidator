# Developer Onboarding

Welcome to the `cucumber-history-analytics` development team!

This guide will get you up and running locally to build and extend the package.

## 1. Local Environment Setup

Ensure you have **Node.js (v18 or higher)** installed. We rely on native `fetch` capabilities that are exposed in Node 18+.

```bash
git clone <repo-url>
cd cucumber-history-analytics
npm install
```

## 2. Running the Code

We use `tsup` to bundle TypeScript into Node executables extremely fast. 

To compile the latest build and test it locally on your machine without publishing:
```bash
npm run build
node dist/cli/index.mjs --help
```

For rapid testing against sample data without requiring a live Jenkins instance, we have a mock local generation script:
```bash
npx ts-node generate-sample-report.ts
```
This bypasses the Jenkins HTTP collector entirely, pushing mock fixture data into the storage engine and rendering an HTML file directly to `/reports/`.

## 3. Project Configuration (YAML)

To test the actual CLI against a live Jenkins environment, you'll need to create a `test-config.yaml` locally (do NOT commit this file, it contains credentials!).

```yaml
jenkins:
  url: "https://jenkins.your-company.com"
  jobName: "your-job-name"
  username: "your.name"
  token: "11abcdef12345" # Get this from User -> Configure -> API Token
historyCount: 5
buildFilter:
  parameterName: "BUILD_TYPE"
  acceptedValues: ["TEST"]
output:
  directory: "reports"
  htmlFile: "analytics.html"
```

Then run:
```bash
node dist/cli/index.mjs analyze --config test-config.yaml
```

## 4. Reading Guide

To understand the codebase quickly, read in this exact order:
1. `src/core/domain/index.ts` (The definitions)
2. `src/parsers/CucumberJsonParser.ts` (How we convert external data to domain data)
3. `src/storage/InMemoryStorage.ts` (How we merge data across builds)
4. `src/analytics/FlakyAnalysis.ts` (A great example of an analytics engine traversing domain history)
