import { Feature } from '../core/domain';

export class FeatureAnalytics {
  /**
   * Updates feature trends based on historical pass percentage
   */
  public analyzeTrends(features: Feature[]): Feature[] {
    for (const feature of features) {
      if (feature.passPercentage >= 95) {
        feature.trend = 'improving'; // Or stable if already high
      } else if (feature.passPercentage < 80) {
        feature.trend = 'degrading';
      } else {
        feature.trend = 'stable';
      }
    }
    return features;
  }

  /**
   * Ranks features from lowest pass percentage to highest
   */
  public rankFeatureHealth(features: Feature[]): Feature[] {
    return [...features].sort((a, b) => a.passPercentage - b.passPercentage);
  }

  /**
   * Gets the top N failing features
   */
  public getTopFailingFeatures(features: Feature[], limit: number = 5): Feature[] {
    return [...features]
      .sort((a, b) => b.failCount - a.failCount)
      .slice(0, limit);
  }
}
