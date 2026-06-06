# Public APIs

While this package is primarily intended to be run as a CLI tool (`npx cucumber-history-analytics`), the underlying domain, parsers, and analytic engines can be imported programmatically into other Node scripts.

## Programmatic Usage

```typescript
import { 
  CucumberJsonParser, 
  InMemoryStorage, 
  FlakyAnalysis, 
  HtmlReportBuilder 
} from 'cucumber-history-analytics';

const parser = new CucumberJsonParser();
const storage = new InMemoryStorage();

// Parse custom reports
const features = parser.parse(rawCucumberJson, { buildNumber: 1, isTestBuild: true, timestamp: Date.now(), url: '' });
storage.addFeatures(features, mockBuild);

// Run analytics programmatically
const analyzer = new FlakyAnalysis();
const flakyTests = analyzer.detectFlakyTests(storage.getFeatures());

console.log(flakyTests);

// Generate Reports programmatically
const reporter = new HtmlReportBuilder();
reporter.generate(analyticsResult, trends, 'output/report.html');
```
