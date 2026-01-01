
export enum SyncState {
  IDLE = 'IDLE',
  QUIZ = 'QUIZ',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT'
}

export interface QuizQuestion {
  id: number;
  text: string;
  category: 'Cognitive' | 'Emotional' | 'Physical' | 'Spiritual';
  options: {
    label: string;
    value: number;
  }[];
}

export interface QuizResponse {
  [key: number]: number;
}

export interface SyncAnalysis {
  syncPercentage: number;
  status: string;
  relationshipExplanation: string;
  cognitiveProfile: string;
  recoveryStrategies: {
    title: string;
    description: string;
    action: string;
  }[];
  scientificContext: string;
  brainRegionFocus: string; // The area of the brain most affected
}
