import * as fs from 'fs';
import * as path from 'path';
import { HtmlReportBuilder } from '../../../src/reporting/HtmlReportBuilder';
import { AnalyticsResult, Trend } from '../../../src/core/domain';

jest.mock('fs');

describe('HtmlReportBuilder', () => {
  let builder: HtmlReportBuilder;

  beforeEach(() => {
    (fs.readFileSync as jest.Mock).mockReturnValue('<h1>{{overallPassPercentage}}</h1>');
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    builder = new HtmlReportBuilder('/fake/template.hbs');
    jest.clearAllMocks();
  });

  it('should generate HTML report from template and analytics', () => {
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

    builder.generate(mockAnalytics, mockTrends, '/fake/output.html');

    expect(fs.writeFileSync).toHaveBeenCalledWith('/fake/output.html', '<h1>88.9</h1>', 'utf8');
  });
});
