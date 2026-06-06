import * as fs from 'fs';
import * as path from 'path';
import { CucumberJsonParser } from '../../src/parsers';
import { InMemoryStorage } from '../../src/storage';
import { FeatureAnalytics, ScenarioAnalytics, TestAnalytics, FlakyAnalysis, TrendAnalysis } from '../../src/analytics';
import { HtmlReportBuilder, JsonReportBuilder } from '../../src/reporting';
import { Build, AnalyticsResult } from '../../src/core/domain';

jest.mock('fs', () => {
  const original = jest.requireActual('fs');
  return {
    ...original,
    writeFileSync: jest.fn(),
    mkdirSync: jest.fn(),
  };
});

describe('Integration Flow: E2E Pipeline', () => {
  it('should process JSON through to analytics and reports', () => {
    // 1. Setup
    const fixturePath = path.join(__dirname, '../fixtures/sample-report.json');
    const rawReport = JSON.parse(jest.requireActual('fs').readFileSync(fixturePath, 'utf8'));

    const parser = new CucumberJsonParser();
    const storage = new InMemoryStorage();

    const build1: Build = { buildNumber: 1, timestamp: 1000, url: 'http://', isTestBuild: true };
    const build2: Build = { buildNumber: 2, timestamp: 2000, url: 'http://', isTestBuild: true };
    const build3: Build = { buildNumber: 3, timestamp: 3000, url: 'http://', isTestBuild: true };

    // 2. Parse & Store multiple builds
    storage.addFeatures(parser.parse(rawReport, build1), build1);
    
    // Simulate flaky behavior by flipping pass/fail in subsequent builds
    const rawReport2 = JSON.parse(JSON.stringify(rawReport));
    rawReport2[0].elements[0].steps[0].result.status = 'failed'; // was passed -> flip to fail
    storage.addFeatures(parser.parse(rawReport2, build2), build2);

    const rawReport3 = JSON.parse(JSON.stringify(rawReport));
    rawReport3[0].elements[0].steps[0].result.status = 'passed'; // was failed -> flip back to pass (flaky!)
    storage.addFeatures(parser.parse(rawReport3, build3), build3);

    // 3. Analytics
    const features = storage.getFeatures();
    const builds = storage.getBuilds();

    const testAnalytics = new TestAnalytics();
    const flakyAnalysis = new FlakyAnalysis();
    const featureAnalytics = new FeatureAnalytics();
    const trendAnalysis = new TrendAnalysis();

    testAnalytics.updateStreaks(features);
    const flakyTests = flakyAnalysis.detectFlakyTests(features);
    featureAnalytics.analyzeTrends(features);
    const trends = trendAnalysis.generateTrends(features, builds);

    expect(flakyTests).toHaveLength(1); // The first scenario flipped twice
    expect(trends).toHaveLength(3); // 3 builds analyzed

    const allScenarios = features.flatMap(f => f.scenarios);
    const allTests = allScenarios.flatMap(s => s.testCases);
    const passPercentage = (features.reduce((sum, f) => sum + f.passPercentage, 0) / features.length);

    const analyticsResult: AnalyticsResult = {
      features: featureAnalytics.rankFeatureHealth(features),
      totalBuildsAnalyzed: builds.length,
      totalFeatures: features.length,
      totalScenarios: allScenarios.length,
      totalTests: allTests.length,
      overallPassPercentage: passPercentage,
      overallFailPercentage: 100 - passPercentage,
      flakyTestsCount: flakyTests.length
    };

    // 4. Reporting
    const jsonBuilder = new JsonReportBuilder();
    jsonBuilder.generate(analyticsResult, trends, '/reports/output.json');

    expect(fs.writeFileSync).toHaveBeenCalled();
    const callArgs = (fs.writeFileSync as jest.Mock).mock.calls.find(call => call[0] === '/reports/output.json');
    expect(callArgs).toBeDefined();

    const outputData = JSON.parse(callArgs[1]);
    expect(outputData.analytics.totalBuildsAnalyzed).toBe(3);
    expect(outputData.analytics.flakyTestsCount).toBe(1);
    expect(outputData.trends[0].executionVolume).toBe(3); // 3 scenarios per build
  });
});
