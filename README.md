# Cucumber History Analytics

A production-quality npm package and CLI tool for consolidating historical Jenkins cucumber test results to generate meaningful, long-term analytics including flaky test detection, historical trend analysis, and execution stability metrics.

## Installation

You can install this package globally to use the CLI, or locally within your project:

```bash
npm install -g cucumber-history-analytics
```

Alternatively, use `npx` to run it directly without installation:

```bash
npx cucumber-history-analytics analyze --config my-config.yaml
```

## Configuration

The tool uses a YAML configuration file to define Jenkins connection details and analytics rules.

```yaml
# my-config.yaml
jenkins:
  url: "http://my-jenkins.local"
  jobName: "e2e-tests"
  username: "jenkins-user"
  token: "jenkins-api-token"

historyCount: 15

buildFilter:
  parameterName: "BUILD_TYPE"
  acceptedValues:
    - "TEST"

input:
  reportFileName: "cucumber-report.json"

output:
  directory: "reports"
  htmlFile: "analytics.html"
  jsonFile: "analytics.json"
```

## Jenkins Integration

You can easily integrate this tool directly into your Jenkins pipelines to generate historical test analytics after your standard test steps.

### Jenkins Freestyle
In a Freestyle job, add an "Execute shell" build step after your tests run:
```bash
npx cucumber-history-analytics analyze --config analytics-config.yaml
```

### Jenkins Pipeline
```groovy
pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh 'npm run test:e2e'
            }
            post {
                always {
                    // Generate historical analytics from the past 15 test runs
                    sh 'npx cucumber-history-analytics analyze --config analytics-config.yaml'
                    archiveArtifacts artifacts: 'reports/analytics.html,reports/analytics.json'
                }
            }
        }
    }
}
```

### Jenkins Shared Library
If you are using a shared library, you can invoke it in your custom step:
```groovy
stage('Analytics') {
    sh 'npx cucumber-history-analytics analyze --config analytics-config.yaml'
}
```

## Examples

*Screenshots Placeholders:*
- ![Dashboard Summary](https://via.placeholder.com/800x400.png?text=Dashboard+Summary)
- ![Feature Health](https://via.placeholder.com/800x400.png?text=Feature+Health+Table)

## Troubleshooting

- **Authentication Errors**: Ensure the Jenkins user has API access and the token is valid.
- **No Builds Found**: Ensure the `buildFilter` matches the actual parameters passed to your test runs (e.g., `BUILD_TYPE=TEST`).
