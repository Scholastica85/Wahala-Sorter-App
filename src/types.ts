export type ColumnStatus = 'Now' | 'Soon' | 'Later';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: ColumnStatus;
}
