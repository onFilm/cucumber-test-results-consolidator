import * as fs from 'fs';
import { JsonReportBuilder } from '../../../src/reporting/JsonReportBuilder';
import { AnalyticsResult, Trend } from '../../../src/core/domain';

jest.mock('fs');

describe('JsonReportBuilder', () => {
  let builder: JsonReportBuilder;

  beforeEach(() => {
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    builder = new JsonReportBuilder();
    jest.clearAllMocks();
  });

  it('should generate JSON report with analytics data', () => {
    const mockAnalytics: AnalyticsResult = {
      features: [],
      totalBuildsAnalyzed: 1,
      totalFeatures: 1,
      totalScenarios: 1,
      totalTests: 1,
      overallPassPercentage: 88.88,
      overallFailPercentage: 11.12,
      flakyTestsCount: 0
    };
    
    const mockTrends: Trend[] = [];

    builder.generate(mockAnalytics, mockTrends, '/fake/output.json');

    const callArgs = (fs.writeFileSync as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBe('/fake/output.json');
    const writtenData = JSON.parse(callArgs[1]);
    expect(writtenData.analytics.overallPassPercentage).toBe(88.88);
    expect(writtenData.generatedAt).toBeDefined();
  });
});
