import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { AnalyticsResult, Trend } from '../core/domain';

export class HtmlReportBuilder {
  constructor(private templatePath: string = path.join(__dirname, '../templates/dashboard.hbs')) {
    this.registerHelpers();
  }

  public generate(analytics: AnalyticsResult, trends: Trend[], outputPath: string): void {
    const templateContent = fs.readFileSync(this.templatePath, 'utf8');
    const template = Handlebars.compile(templateContent);

    const html = template({
      ...analytics,
      overallPassPercentage: analytics.overallPassPercentage.toFixed(1),
      trends,
    });

    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, html, 'utf8');
  }

  private registerHelpers() {
    Handlebars.registerHelper('json', (context) => JSON.stringify(context));
    Handlebars.registerHelper('toFixed', (value: number, decimals: number) => value.toFixed(decimals));
    Handlebars.registerHelper('isHigh', (value: number) => value >= 80);
  }
}
