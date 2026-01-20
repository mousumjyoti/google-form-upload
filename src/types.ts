export interface MCQ {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  points: number;
}

export interface GoogleFormConfig {
  title: string;
  description: string;
}
