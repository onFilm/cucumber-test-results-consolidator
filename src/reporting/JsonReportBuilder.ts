import * as fs from 'fs';
import * as path from 'path';
import { AnalyticsResult, Trend } from '../core/domain';

export class JsonReportBuilder {
  public generate(analytics: AnalyticsResult, trends: Trend[], outputPath: string): void {
    const data = {
      analytics,
      trends,
      generatedAt: new Date().toISOString()
    };

    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
  }
}
