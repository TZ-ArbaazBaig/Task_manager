export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: Date;
  isCompleted: boolean;
  category: string;
}

export type Category = 'Other' | 'Work' | 'Personal' | 'Shopping';
export type FilterStatus = 'All' | 'Pending' | 'Completed';
