import { JenkinsBuildCollector } from '../../../src/parsers/JenkinsBuildCollector';

// Polyfill fetch for Node.js < 18 if necessary, but Jest environment may provide it or we can mock it
global.fetch = jest.fn();

describe('JenkinsBuildCollector', () => {
  let collector: JenkinsBuildCollector;

  beforeEach(() => {
    collector = new JenkinsBuildCollector({
      url: 'http://jenkins',
      jobName: 'my-job',
      username: 'user',
      token: 'token'
    });
    jest.clearAllMocks();
  });

  it('should collect builds correctly', async () => {
    // Mock the fetch calls
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ json: async () => ({ builds: [{ number: 2 }, { number: 1 }] }), ok: true }) // fetch build numbers
      .mockResolvedValueOnce({ json: async () => ({ number: 2, timestamp: 123, url: 'http://...', actions: [] }), ok: true }) // fetch build 2
      .mockResolvedValueOnce({ json: async () => ([{ id: 'feat1' }]), ok: true }); // fetch cucumber report

    const data = await collector.collectBuilds(1);
    expect(data).toHaveLength(1);
    expect(data[0].build.buildNumber).toBe(2);
    expect(data[0].reports[0].id).toBe('feat1');
  });
});
