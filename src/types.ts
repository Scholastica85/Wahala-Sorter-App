export type ColumnStatus = 'Now' | 'Soon' | 'Later';

// Single source of truth for column ordering, shared by App, Column, and TaskCard
export const COLUMNS: ColumnStatus[] = ['Now', 'Soon', 'Later'];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: ColumnStatus;
}
