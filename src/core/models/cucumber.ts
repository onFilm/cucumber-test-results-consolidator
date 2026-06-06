export interface CucumberReport {
  id: string;
  name: string;
  description: string;
  line: number;
  keyword: string;
  uri: string;
  elements: CucumberElement[];
  tags?: CucumberTag[];
}

export interface CucumberElement {
  id: string;
  name: string;
  description: string;
  line: number;
  keyword: string;
  type: string;
  steps: CucumberStep[];
  tags?: CucumberTag[];
  before?: CucumberHook[];
  after?: CucumberHook[];
}

export interface CucumberStep {
  name: string;
  line: number;
  keyword: string;
  result: CucumberResult;
  match?: CucumberMatch;
  embeddings?: CucumberEmbedding[];
  rows?: CucumberRow[];
}

export interface CucumberResult {
  status: 'passed' | 'failed' | 'skipped' | 'pending' | 'undefined' | 'ambiguous';
  duration?: number;
  error_message?: string;
}

export interface CucumberMatch {
  location: string;
}

export interface CucumberEmbedding {
  mime_type: string;
  data: string;
}

export interface CucumberRow {
  cells: string[];
}

export interface CucumberTag {
  name: string;
  line: number;
}

export interface CucumberHook {
  result: CucumberResult;
  match?: CucumberMatch;
}
