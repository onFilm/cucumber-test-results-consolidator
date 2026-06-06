import { Feature, Build } from '../core/domain';

export class InMemoryStorage {
  private features: Map<string, Feature> = new Map();
  private builds: Map<number, Build> = new Map();

  /**
   * Merges a parsed Feature from a single build into the historical storage
   */
  public addFeatures(features: Feature[], build: Build): void {
    this.builds.set(build.buildNumber, build);

    for (const newFeature of features) {
      if (this.features.has(newFeature.id)) {
        this.mergeFeature(this.features.get(newFeature.id)!, newFeature);
      } else {
        this.features.set(newFeature.id, newFeature);
      }
    }
  }

  public getFeatures(): Feature[] {
    return Array.from(this.features.values());
  }

  public getBuilds(): Build[] {
    return Array.from(this.builds.values()).sort((a, b) => a.buildNumber - b.buildNumber);
  }

  private mergeFeature(existing: Feature, newFeature: Feature): void {
    existing.totalExecutions += newFeature.totalExecutions;
    existing.passCount += newFeature.passCount;
    existing.failCount += newFeature.failCount;
    existing.skippedCount += newFeature.skippedCount;
    
    existing.passPercentage = existing.totalExecutions > 0 
        ? (existing.passCount / existing.totalExecutions) * 100 
        : 0;

    for (const newScenario of newFeature.scenarios) {
      const existingScenario = existing.scenarios.find(s => s.id === newScenario.id);
      
      if (existingScenario) {
        existingScenario.totalExecutions += newScenario.totalExecutions;
        existingScenario.passCount += newScenario.passCount;
        existingScenario.failCount += newScenario.failCount;
        existingScenario.skipCount += newScenario.skipCount;
        existingScenario.latestStatus = newScenario.latestStatus;

        // Merge test cases (historical executions)
        for (const newTest of newScenario.testCases) {
          const existingTest = existingScenario.testCases.find(t => t.id === newTest.id);
          if (existingTest) {
            existingTest.history.push(...newTest.history);
            existingTest.status = newTest.status;
          } else {
            existingScenario.testCases.push(newTest);
          }
        }
      } else {
        existing.scenarios.push(newScenario);
      }
    }
  }
}
