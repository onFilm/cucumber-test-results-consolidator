import { Feature, TestCase } from '../core/domain';

export class FlakyAnalysis {
  /**
   * Analyzes test history for transitions (Pass -> Fail or Fail -> Pass)
   * Marks tests as flaky if they flip-flop frequently.
   */
  public detectFlakyTests(features: Feature[]): TestCase[] {
    const flakyTests: TestCase[] = [];
    const allTests = features.flatMap(f => f.scenarios.flatMap(s => s.testCases));

    for (const test of allTests) {
      if (test.history.length < 2) continue;

      const sortedHistory = [...test.history].sort((a, b) => a.buildNumber - b.buildNumber);
      let transitions = 0;
      let lastStatus = sortedHistory[0].status;

      for (let i = 1; i < sortedHistory.length; i++) {
        const currentStatus = sortedHistory[i].status;
        if (
          (lastStatus === 'passed' && currentStatus === 'failed') ||
          (lastStatus === 'failed' && currentStatus === 'passed')
        ) {
          transitions++;
        }
        lastStatus = currentStatus;
      }

      // If it flipped more than once, it's flaky
      if (transitions >= 2) {
        test.isFlaky = true;
        flakyTests.push(test);
      }
    }

    return flakyTests;
  }
}
