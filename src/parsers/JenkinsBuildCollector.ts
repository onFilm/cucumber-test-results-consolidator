import { JenkinsConfig, BuildFilterConfig } from '../core/models/config';
import { Build } from '../core/domain';
import { CucumberReport } from '../core/models/cucumber';

export interface JenkinsBuildData {
  build: Build;
  reports: CucumberReport[];
}

export class JenkinsBuildCollector {
  constructor(private config: JenkinsConfig) {}

  public async collectBuilds(
    historyCount: number,
    filter?: BuildFilterConfig,
    reportFileName: string = 'cucumber-report.json'
  ): Promise<JenkinsBuildData[]> {
    const buildsData: JenkinsBuildData[] = [];
    const buildNumbers = await this.fetchRecentBuildNumbers(historyCount * 3); // Fetch extra to account for skips

    for (const buildNum of buildNumbers) {
      if (buildsData.length >= historyCount) break;

      const buildInfo = await this.fetchBuildInfo(buildNum);
      if (!buildInfo) continue;

      const buildEntity: Build = {
        buildNumber: buildInfo.number,
        timestamp: buildInfo.timestamp,
        url: buildInfo.url,
        isTestBuild: this.matchesFilter(buildInfo, filter),
      };

      if (!buildEntity.isTestBuild && filter) {
        continue; // Skip builds that do not match the TEST filter
      }

      const reportData = await this.fetchCucumberReport(buildNum, reportFileName);
      if (reportData) {
        buildsData.push({
          build: buildEntity,
          reports: reportData,
        });
      }
    }

    return buildsData;
  }

  private async fetchRecentBuildNumbers(limit: number): Promise<number[]> {
    const url = `${this.config.url}/job/${this.config.jobName}/api/json?tree=builds[number]&depth=1`;
    try {
      const response = await this.request(url);
      const data = (await response.json()) as any;
      return (data.builds || []).slice(0, limit).map((b: any) => b.number);
    } catch (e) {
      console.error(`Error fetching build numbers:`, e);
      return [];
    }
  }

  private async fetchBuildInfo(buildNum: number): Promise<any> {
    const url = `${this.config.url}/job/${this.config.jobName}/${buildNum}/api/json?tree=number,timestamp,url,actions[parameters[name,value]]`;
    try {
      const response = await this.request(url);
      return await response.json();
    } catch (e) {
      return null;
    }
  }

  private async fetchCucumberReport(buildNum: number, fileName: string): Promise<CucumberReport[] | null> {
    const url = `${this.config.url}/job/${this.config.jobName}/${buildNum}/artifact/${fileName}`;
    try {
      const response = await this.request(url);
      if (response.status === 404) return null;
      return (await response.json()) as CucumberReport[];
    } catch (e) {
      return null;
    }
  }

  private matchesFilter(buildInfo: any, filter?: BuildFilterConfig): boolean {
    if (!filter) return true;

    // Look through actions to find parameters
    const parameters = buildInfo.actions?.find((a: any) => a._class === 'hudson.model.ParametersAction')?.parameters || [];
    const param = parameters.find((p: any) => p.name === filter.parameterName);

    if (param && filter.acceptedValues.includes(param.value)) {
      return true;
    }

    return false;
  }

  private async request(url: string): Promise<Response> {
    const headers: Record<string, string> = {};
    if (this.config.username && this.config.token) {
      const encoded = Buffer.from(`${this.config.username}:${this.config.token}`).toString('base64');
      headers['Authorization'] = `Basic ${encoded}`;
    }
    
    const response = await fetch(url, { headers });
    if (!response.ok && response.status !== 404) {
      throw new Error(`Jenkins API returned ${response.status} for ${url}`);
    }
    return response;
  }
}
