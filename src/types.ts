// src/types.ts
export type Question = {
  id?: string;
  category: string;
  question: string;
  options: string[];
  correct: string;
};

export type LeaderboardItem = {
  id?: string;
  username: string;
  score: number;
  selfieUrl?: string;
  category?: string;
  timestamp?: any;
};
