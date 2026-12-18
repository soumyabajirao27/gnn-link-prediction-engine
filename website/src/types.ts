export interface Node {
  id: string;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
}

export interface Edge {
  source: string;
  target: string;
  predicted?: boolean;
  probability?: number;
}

export interface DatasetStats {
  nodes: number;
  edges: number;
  density: number;
  avgDegree: number;
}

export interface MetricData {
  name: string;
  value: number;
  description: string;
}

export interface PredictedLink {
  source: string;
  target: string;
  probability: number;
  confidence: 'high' | 'medium' | 'low';
}
