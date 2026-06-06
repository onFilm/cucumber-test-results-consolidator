import {
  CucumberReport,
  CucumberElement,
  CucumberStep,
  CucumberResult,
} from '../core/models/cucumber';
import {
  Build,
  Feature,
  Scenario,
  TestCase,
  ExampleExecution,
  TestStatus,
} from '../core/domain';

export class CucumberJsonParser {
  /**
   * Parses an array of raw Cucumber JSON reports and maps them to internal Feature entities
   */
  public parse(reports: CucumberReport[], build: Build): Feature[] {
    return reports.map((report) => this.parseFeature(report, build));
  }

  private parseFeature(report: CucumberReport, build: Build): Feature {
    const scenarios: Scenario[] = [];

    if (report.elements) {
      for (const element of report.elements) {
        if (element.type === 'scenario') {
          // In raw cucumber, scenario outlines get expanded into multiple elements of type 'scenario'
          scenarios.push(this.parseScenario(element, build));
        }
      }
    }

    const featureStatusCount = this.aggregateStatuses(scenarios.map((s) => s.latestStatus));
    const totalExecutions = scenarios.reduce((sum, s) => sum + s.totalExecutions, 0);

    return {
      id: report.id || report.name,
      name: report.name,
      uri: report.uri,
      scenarios,
      totalExecutions,
      passCount: featureStatusCount.passCount,
      failCount: featureStatusCount.failCount,
      skippedCount: featureStatusCount.skippedCount,
      passPercentage:
        scenarios.length > 0 ? (featureStatusCount.passCount / scenarios.length) * 100 : 0,
      trend: 'stable', // Default, will be updated by Analytics Engine
    };
  }

  private parseScenario(element: CucumberElement, build: Build): Scenario {
    const status = this.determineElementStatus(element);

    // Each expanded scenario from an outline is essentially a TestCase execution
    const execution: ExampleExecution = {
      id: `${element.id}-${build.buildNumber}`,
      rowParameters: {}, // Simplified for now
      status,
      duration: this.calculateTotalDuration(element.steps),
      errorMessage: this.extractErrorMessage(element.steps),
      buildNumber: build.buildNumber,
    };

    const testCase: TestCase = {
      id: element.id || element.name,
      name: element.name,
      line: element.line,
      history: [execution],
      isFlaky: false,
      status,
      failureStreak: status === 'failed' ? 1 : 0,
      successStreak: status === 'passed' ? 1 : 0,
    };

    return {
      id: element.id || element.name,
      name: element.name,
      line: element.line,
      testCases: [testCase],
      latestStatus: status,
      passCount: status === 'passed' ? 1 : 0,
      failCount: status === 'failed' ? 1 : 0,
      skipCount: status === 'skipped' ? 1 : 0,
      totalExecutions: 1,
    };
  }

  private determineElementStatus(element: CucumberElement): TestStatus {
    let finalStatus: TestStatus = 'passed';
    if (!element.steps) return 'passed';

    for (const step of element.steps) {
      if (!step.result) continue;
      if (step.result.status === 'failed') return 'failed';
      if (step.result.status === 'skipped' || step.result.status === 'pending') {
        finalStatus = step.result.status;
      }
    }
    return finalStatus;
  }

  private calculateTotalDuration(steps?: CucumberStep[]): number {
    if (!steps) return 0;
    return steps.reduce((total, step) => total + (step.result?.duration || 0), 0);
  }

  private extractErrorMessage(steps?: CucumberStep[]): string | undefined {
    if (!steps) return undefined;
    for (const step of steps) {
      if (step.result?.error_message) {
        return step.result.error_message;
      }
    }
    return undefined;
  }

  private aggregateStatuses(statuses: TestStatus[]) {
    let passCount = 0;
    let failCount = 0;
    let skippedCount = 0;

    for (const status of statuses) {
      if (status === 'passed') passCount++;
      else if (status === 'failed') failCount++;
      else if (status === 'skipped' || status === 'pending') skippedCount++;
    }

    return { passCount, failCount, skippedCount };
  }
}
