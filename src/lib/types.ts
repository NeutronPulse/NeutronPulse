export interface Memory {
  id: string;
  title: string;
  event_date: string;
  content: Record<string, unknown>;
  author_name: string;
  created_at: string;
}

export interface MemoryFormData {
  title: string;
  event_date: string;
  content: Record<string, unknown>;
  author_name: string;
}
