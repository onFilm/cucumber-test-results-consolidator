#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';
import { ApplicationConfig } from '../core/models/config';
import { JenkinsBuildCollector, CucumberJsonParser } from '../parsers';
import { InMemoryStorage } from '../storage';
import { FeatureAnalytics, ScenarioAnalytics, TestAnalytics, FlakyAnalysis, TrendAnalysis } from '../analytics';
import { HtmlReportBuilder, JsonReportBuilder } from '../reporting';
import { AnalyticsResult } from '../core/domain';

const program = new Command();

program
  .name('cucumber-history-analytics')
  .description('Consolidate historical Jenkins cucumber test results and generate analytics')
  .version('1.0.0');

function loadConfig(configPath: string): ApplicationConfig {
  if (!fs.existsSync(configPath)) {
    console.error(`Config file not found at ${configPath}`);
    process.exit(1);
  }
  const fileContent = fs.readFileSync(configPath, 'utf8');
  return yaml.parse(fileContent) as ApplicationConfig;
}

program
  .command('analyze')
  .description('Run analysis against Jenkins using provided config')
  .requiredOption('-c, --config <path>', 'Path to YAML config file')
  .action(async (options) => {
    try {
      const config = loadConfig(options.config);
      if (!config.jenkins) {
         console.error('Jenkins configuration is missing in the provided config file.');
         process.exit(1);
      }

      console.log(`Starting analysis using config: ${options.config}`);

      // 1. Initialize
      const collector = new JenkinsBuildCollector(config.jenkins);
      const parser = new CucumberJsonParser();
      const storage = new InMemoryStorage();

      // 2. Collect & Parse
      console.log(`Fetching latest ${config.historyCount} builds from Jenkins...`);
      const buildsData = await collector.collectBuilds(config.historyCount, config.buildFilter, config.input?.reportFileName);
      
      console.log(`Successfully fetched data for ${buildsData.length} builds.`);

      for (const buildData of buildsData) {
        const parsedFeatures = parser.parse(buildData.reports, buildData.build);
        storage.addFeatures(parsedFeatures, buildData.build);
      }

      // 3. Analyze
      console.log('Running analytics engine...');
      const features = storage.getFeatures();
      const builds = storage.getBuilds();

      const featureAnalytics = new FeatureAnalytics();
      const scenarioAnalytics = new ScenarioAnalytics();
      const testAnalytics = new TestAnalytics();
      const flakyAnalysis = new FlakyAnalysis();
      const trendAnalysis = new TrendAnalysis();

      testAnalytics.updateStreaks(features);
      const flakyTests = flakyAnalysis.detectFlakyTests(features);
      featureAnalytics.analyzeTrends(features);
      const trends = trendAnalysis.generateTrends(features, builds);

      const allScenarios = features.flatMap(f => f.scenarios);
      const allTests = allScenarios.flatMap(s => s.testCases);

      const passPercentage = features.length > 0 
        ? (features.reduce((sum, f) => sum + f.passPercentage, 0) / features.length) 
        : 0;

      const analyticsResult: AnalyticsResult = {
        features: featureAnalytics.rankFeatureHealth(features),
        totalBuildsAnalyzed: builds.length,
        totalFeatures: features.length,
        totalScenarios: allScenarios.length,
        totalTests: allTests.length,
        overallPassPercentage: passPercentage,
        overallFailPercentage: 100 - passPercentage,
        flakyTestsCount: flakyTests.length
      };

      // 4. Report
      console.log('Generating reports...');
      const htmlBuilder = new HtmlReportBuilder();
      const jsonBuilder = new JsonReportBuilder();

      const outputDir = config.output?.directory || 'reports';
      const htmlOutput = path.join(process.cwd(), outputDir, config.output?.htmlFile || 'analytics.html');
      const jsonOutput = path.join(process.cwd(), outputDir, config.output?.jsonFile || 'analytics.json');

      htmlBuilder.generate(analyticsResult, trends, htmlOutput);
      jsonBuilder.generate(analyticsResult, trends, jsonOutput);

      console.log(`Reports successfully generated at:\n- ${htmlOutput}\n- ${jsonOutput}`);
      
    } catch (e) {
      console.error('Analysis failed:', e);
      process.exit(1);
    }
  });

program
  .command('validate-config')
  .description('Validate the provided configuration format')
  .requiredOption('-c, --config <path>', 'Path to YAML config file')
  .action((options) => {
    try {
      const config = loadConfig(options.config);
      if (!config.jenkins || !config.historyCount) {
        throw new Error('Config missing mandatory fields (jenkins, historyCount)');
      }
      console.log('Configuration is valid.');
    } catch (e: any) {
      console.error('Invalid configuration:', e.message);
      process.exit(1);
    }
  });

program.parse(process.argv);
