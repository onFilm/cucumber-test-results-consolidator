import { Feature, TestCase } from '../core/domain';

export class TestAnalytics {
  /**
   * Updates streaks for all test cases
   */
  public updateStreaks(features: Feature[]): void {
    const allTests = features.flatMap(f => f.scenarios.flatMap(s => s.testCases));
    
    for (const test of allTests) {
      let currentStreak = 0;
      let streakType: 'passed' | 'failed' | null = null;
      
      // Sort history ascending to compute current streak backwards
      const sortedHistory = [...test.history].sort((a, b) => b.buildNumber - a.buildNumber);
      
      for (const exec of sortedHistory) {
        if (!streakType && (exec.status === 'passed' || exec.status === 'failed')) {
          streakType = exec.status;
          currentStreak++;
        } else if (exec.status === streakType) {
          currentStreak++;
        } else {
          break; // streak broken
        }
      }

      if (streakType === 'failed') {
        test.failureStreak = currentStreak;
        test.successStreak = 0;
      } else if (streakType === 'passed') {
        test.successStreak = currentStreak;
        test.failureStreak = 0;
      }
    }
  }

  public getTestsWithLongestFailureStreaks(features: Feature[], limit: number = 10): TestCase[] {
    const allTests = features.flatMap(f => f.scenarios.flatMap(s => s.testCases));
    return allTests
      .filter(t => t.failureStreak > 0)
      .sort((a, b) => b.failureStreak - a.failureStreak)
      .slice(0, limit);
  }
}
