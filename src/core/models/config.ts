export interface ApplicationConfig {
  jenkins?: JenkinsConfig;
  historyCount: number;
  buildFilter?: BuildFilterConfig;
  input: InputConfig;
  output: OutputConfig;
}

export interface JenkinsConfig {
  url: string;
  jobName: string;
  username: string;
  token: string;
}

export interface BuildFilterConfig {
  parameterName: string;
  acceptedValues: string[];
}

export interface InputConfig {
  reportFileName: string;
}

export interface OutputConfig {
  directory: string;
  htmlFile: string;
  jsonFile: string;
}
