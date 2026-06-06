import { Feature, Trend, Build } from '../core/domain';

export class TrendAnalysis {
  /**
   * Generates overall trend metrics over the analyzed builds
   */
  public generateTrends(features: Feature[], builds: Build[]): Trend[] {
    const trendsMap = new Map<number, Trend>();

    // Initialize trends map from builds
    for (const build of builds) {
      if (build.isTestBuild) {
        trendsMap.set(build.buildNumber, {
          buildNumber: build.buildNumber,
          passRate: 0,
          failureCount: 0,
          executionVolume: 0
        });
      }
    }

    // Traverse all executions to populate trend metrics
    for (const feature of features) {
      for (const scenario of feature.scenarios) {
        for (const testCase of scenario.testCases) {
          for (const execution of testCase.history) {
            const trend = trendsMap.get(execution.buildNumber);
            if (trend) {
              trend.executionVolume++;
              if (execution.status === 'failed') {
                trend.failureCount++;
              } else if (execution.status === 'passed') {
                trend.passRate++; // Using as pass count temporarily
              }
            }
          }
        }
      }
    }

    const trends = Array.from(trendsMap.values()).sort((a, b) => a.buildNumber - b.buildNumber);

    // Calculate final pass rates
    for (const trend of trends) {
      if (trend.executionVolume > 0) {
        trend.passRate = (trend.passRate / trend.executionVolume) * 100;
      } else {
        trend.passRate = 0;
      }
    }

    return trends;
  }
}
