import { TestStatus } from '../../../src/core/domain';

describe('Domain Models', () => {
  it('should define TestStatus correctly', () => {
    const status: TestStatus = 'passed';
    expect(status).toBe('passed');
  });
});
