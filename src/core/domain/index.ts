export type TestStatus = 'passed' | 'failed' | 'skipped' | 'pending' | 'undefined' | 'ambiguous';

export interface Build {
  buildNumber: number;
  timestamp: number;
  url: string;
  isTestBuild: boolean;
}

export interface ExampleExecution {
  id: string; // Unique ID for this example row execution
  rowParameters: Record<string, string>;
  status: TestStatus;
  duration: number;
  errorMessage?: string;
  buildNumber: number;
}

export interface TestCase {
  id: string;
  name: string;
  line: number;
  history: ExampleExecution[]; // or simple execution if it's not an outline
  isFlaky: boolean;
  status: TestStatus; // Latest status
  failureStreak: number;
  successStreak: number;
}

export interface Scenario {
  id: string;
  name: string;
  line: number;
  testCases: TestCase[];
  latestStatus: TestStatus;
  passCount: number;
  failCount: number;
  skipCount: number;
  totalExecutions: number;
  firstFailure?: number; // Build number of first failure
  lastFailure?: number;  // Build number of last failure
}

export interface Feature {
  id: string;
  name: string;
  uri: string;
  scenarios: Scenario[];
  totalExecutions: number;
  passCount: number;
  failCount: number;
  skippedCount: number;
  passPercentage: number;
  trend: 'improving' | 'degrading' | 'stable';
}

export interface AnalyticsResult {
  features: Feature[];
  totalBuildsAnalyzed: number;
  totalFeatures: number;
  totalScenarios: number;
  totalTests: number;
  overallPassPercentage: number;
  overallFailPercentage: number;
  flakyTestsCount: number;
}

export interface Trend {
  buildNumber: number;
  passRate: number;
  failureCount: number;
  executionVolume: number;
}
