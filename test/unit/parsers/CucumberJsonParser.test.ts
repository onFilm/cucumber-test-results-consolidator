import { CucumberJsonParser } from '../../../src/parsers/CucumberJsonParser';
import { CucumberReport } from '../../../src/core/models/cucumber';
import { Build } from '../../../src/core/domain';

describe('CucumberJsonParser', () => {
  let parser: CucumberJsonParser;
  const mockBuild: Build = { buildNumber: 1, timestamp: 1000, url: 'http://jenkins/1', isTestBuild: true };

  beforeEach(() => {
    parser = new CucumberJsonParser();
  });

  it('should parse a simple passing feature', () => {
    const report: CucumberReport[] = [{
      id: 'login-feature',
      name: 'Login',
      description: '',
      line: 1,
      keyword: 'Feature',
      uri: 'login.feature',
      elements: [{
        id: 'login-scenario',
        name: 'Successful Login',
        description: '',
        line: 3,
        keyword: 'Scenario',
        type: 'scenario',
        steps: [{
          name: 'I login',
          line: 4,
          keyword: 'Given',
          result: { status: 'passed', duration: 100 }
        }]
      }]
    }];

    const features = parser.parse(report, mockBuild);
    expect(features).toHaveLength(1);
    expect(features[0].name).toBe('Login');
    expect(features[0].passCount).toBe(1);
    expect(features[0].scenarios[0].latestStatus).toBe('passed');
  });
});
