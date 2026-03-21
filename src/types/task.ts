export interface Task {
  id: string;
  title: string;
  description: string;
  category: string; // e.g. "job1", "job2", "job3", "school"
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "done";
  due_date: string | null; // ISO string
  reminder_time: string | null; // ISO string
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "job1", name: "工作 1", color: "#3B82F6", icon: "💼" },
  { id: "job2", name: "工作 2", color: "#8B5CF6", icon: "🏢" },
  { id: "job3", name: "工作 3", color: "#F59E0B", icon: "🛠" },
  { id: "school", name: "學校功課", color: "#10B981", icon: "📚" },
];
