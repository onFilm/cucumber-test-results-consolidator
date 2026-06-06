import { FlakyAnalysis } from '../../../src/analytics/FlakyAnalysis';
import { Feature, TestCase } from '../../../src/core/domain';

describe('FlakyAnalysis', () => {
  it('should detect flaky tests that flip-flop status', () => {
    const analysis = new FlakyAnalysis();
    const mockTest: TestCase = {
      id: 't1', name: 'Flaky test', line: 1, isFlaky: false, status: 'passed', failureStreak: 0, successStreak: 1,
      history: [
        { id: '1', buildNumber: 1, duration: 10, status: 'passed', rowParameters: {} },
        { id: '2', buildNumber: 2, duration: 10, status: 'failed', rowParameters: {} },
        { id: '3', buildNumber: 3, duration: 10, status: 'passed', rowParameters: {} },
      ]
    };
    
    const mockFeature: Feature = {
      id: 'f1', name: 'F1', uri: 'f1.feature', passCount: 0, failCount: 0, skippedCount: 0, totalExecutions: 0, passPercentage: 0, trend: 'stable',
      scenarios: [{
        id: 's1', name: 'S1', line: 1, testCases: [mockTest], latestStatus: 'passed', passCount: 0, failCount: 0, skipCount: 0, totalExecutions: 0
      }]
    };

    const flakyTests = analysis.detectFlakyTests([mockFeature]);
    expect(flakyTests).toHaveLength(1);
    expect(flakyTests[0].isFlaky).toBe(true);
  });
});
