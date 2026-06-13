export interface EmotionRecord {
  id: string;
  dateKey: string;
  score: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyEmotionPoint {
  dateKey: string;
  score: number;
}

export interface WeeklyEmotionPoint {
  weekKey: string;
  startDate: string;
  endDate: string;
  averageScore: number;
}

