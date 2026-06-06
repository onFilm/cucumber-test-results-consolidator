import { TrendAnalysis } from '../../../src/analytics/TrendAnalysis';
import { Feature, Build, TestCase } from '../../../src/core/domain';

describe('TrendAnalysis', () => {
  it('should generate trends accurately from execution history', () => {
    const analysis = new TrendAnalysis();
    
    const mockBuilds: Build[] = [
      { buildNumber: 1, timestamp: 100, url: 'u', isTestBuild: true },
      { buildNumber: 2, timestamp: 200, url: 'u', isTestBuild: true }
    ];

    const mockTest: TestCase = {
      id: 't1', name: 'Test 1', line: 1, isFlaky: false, status: 'passed', failureStreak: 0, successStreak: 2,
      history: [
        { id: '1', buildNumber: 1, duration: 10, status: 'passed', rowParameters: {} },
        { id: '2', buildNumber: 2, duration: 10, status: 'failed', rowParameters: {} }
      ]
    };

    const mockFeature: Feature = {
      id: 'f1', name: 'F1', uri: 'f1.feature', passCount: 0, failCount: 0, skippedCount: 0, totalExecutions: 0, passPercentage: 0, trend: 'stable',
      scenarios: [{
        id: 's1', name: 'S1', line: 1, testCases: [mockTest], latestStatus: 'passed', passCount: 0, failCount: 0, skipCount: 0, totalExecutions: 0
      }]
    };

    const trends = analysis.generateTrends([mockFeature], mockBuilds);
    expect(trends).toHaveLength(2);
    
    expect(trends[0].buildNumber).toBe(1);
    expect(trends[0].executionVolume).toBe(1);
    expect(trends[0].passRate).toBe(100);
    expect(trends[0].failureCount).toBe(0);

    expect(trends[1].buildNumber).toBe(2);
    expect(trends[1].executionVolume).toBe(1);
    expect(trends[1].passRate).toBe(0);
    expect(trends[1].failureCount).toBe(1);
  });
});
