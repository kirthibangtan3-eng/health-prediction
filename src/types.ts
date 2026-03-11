export interface Disease {
  id: string;
  name: string;
  description: string;
  symptoms: string[];
  precautions: string[];
  treatment: string;
  whenToSeeDoctor: string;
  confidenceRange: [number, number];
}

export interface PredictionResult {
  disease: Disease;
  confidence: number;
  severity?: 'Mild' | 'Moderate' | 'Severe';
  severityReasoning?: string;
}
