import { Feature, Scenario } from '../core/domain';

export class ScenarioAnalytics {
  public getMostFailedScenarios(features: Feature[], limit: number = 10): Scenario[] {
    const allScenarios = features.flatMap(f => f.scenarios);
    return allScenarios
      .filter(s => s.failCount > 0)
      .sort((a, b) => b.failCount - a.failCount)
      .slice(0, limit);
  }

  public getRecentlyBrokenScenarios(features: Feature[]): Scenario[] {
    const allScenarios = features.flatMap(f => f.scenarios);
    return allScenarios.filter(s => s.latestStatus === 'failed');
  }
}
