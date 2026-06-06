import { InMemoryStorage } from '../../../src/storage/InMemoryStorage';
import { Feature, Build } from '../../../src/core/domain';

describe('InMemoryStorage', () => {
  let storage: InMemoryStorage;

  beforeEach(() => {
    storage = new InMemoryStorage();
  });

  it('should merge features correctly', () => {
    const build1: Build = { buildNumber: 1, timestamp: 100, url: 'u', isTestBuild: true };
    const feature1: Feature = {
      id: 'f1', name: 'Feature 1', uri: 'f1.feature',
      scenarios: [],
      totalExecutions: 1,
      passCount: 1,
      failCount: 0,
      skippedCount: 0,
      passPercentage: 100,
      trend: 'stable'
    };

    storage.addFeatures([feature1], build1);
    expect(storage.getFeatures()).toHaveLength(1);

    const feature1Run2: Feature = {
      ...feature1,
      totalExecutions: 1,
      passCount: 0,
      failCount: 1
    };
    const build2: Build = { buildNumber: 2, timestamp: 200, url: 'u2', isTestBuild: true };
    
    storage.addFeatures([feature1Run2], build2);
    
    const features = storage.getFeatures();
    expect(features).toHaveLength(1);
    expect(features[0].totalExecutions).toBe(2);
    expect(features[0].passCount).toBe(1);
    expect(features[0].failCount).toBe(1);
    expect(features[0].passPercentage).toBe(50);
  });
});
