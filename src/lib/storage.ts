export interface Task {
  id: string;
  title: string;
  description: string;
  category_id: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  reminder_time: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

const TASKS_KEY = "taskboard_tasks";
const CATEGORIES_KEY = "taskboard_categories";
const CATEGORIES_VERSION_KEY = "taskboard_categories_v";
const CATEGORIES_VERSION = 2;

const DEFAULT_CATEGORIES: Category[] = [
  { id: "job1", name: "Lista DAO", color: "#2B3990", icon: "/joe-team-taskboard/icons/lista-dao.svg" },
  { id: "job2", name: "CertiK", color: "#D4145A", icon: "/joe-team-taskboard/icons/certik.svg" },
  { id: "job3", name: "工作 3", color: "#F59E0B", icon: "🌰" },
  { id: "school", name: "學校功課", color: "#10B981", icon: "📚" },
];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

// ─── Tasks ───

export function getTasks(categoryFilter?: string): Task[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(TASKS_KEY);
  let tasks: Task[] = raw ? JSON.parse(raw) : [];

  if (categoryFilter) {
    tasks = tasks.filter((t) => t.category_id === categoryFilter);
  }

  // Sort: priority (urgent first), then due date, then created
  const priorityOrder: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
  tasks.sort((a, b) => {
    const pa = priorityOrder[a.priority] ?? 2;
    const pb = priorityOrder[b.priority] ?? 2;
    if (pa !== pb) return pa - pb;
    if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
    if (a.due_date) return -1;
    if (b.due_date) return 1;
    return b.created_at.localeCompare(a.created_at);
  });

  return tasks;
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function addTask(data: {
  title: string;
  description?: string;
  category_id?: string;
  priority?: Task["priority"];
  due_date?: string | null;
  reminder_time?: string | null;
}): Task {
  const now = new Date().toISOString();
  const task: Task = {
    id: generateId(),
    title: data.title || "未命名任務",
    description: data.description || "",
    category_id: data.category_id || "job1",
    priority: data.priority || "medium",
    status: "todo",
    due_date: data.due_date || null,
    reminder_time: data.reminder_time || null,
    created_at: now,
    updated_at: now,
  };

  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
  return task;
}

export function updateTask(id: string, data: Partial<Task>): Task | null {
  const tasks = getTasks();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const updated = {
    ...tasks[idx],
    ...data,
    updated_at: new Date().toISOString(),
  };
  tasks[idx] = updated;
  saveTasks(tasks);
  return updated;
}

export function deleteTask(id: string): boolean {
  const tasks = getTasks();
  const filtered = tasks.filter((t) => t.id !== id);
  if (filtered.length === tasks.length) return false;
  saveTasks(filtered);
  return true;
}

// ─── Categories ───

export function getCategories(): Category[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  const ver = localStorage.getItem(CATEGORIES_VERSION_KEY);
  if (!ver || parseInt(ver) < CATEGORIES_VERSION) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    localStorage.setItem(CATEGORIES_VERSION_KEY, String(CATEGORIES_VERSION));
    return DEFAULT_CATEGORIES;
  }
  const raw = localStorage.getItem(CATEGORIES_KEY);
  if (!raw) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  return JSON.parse(raw);
}

export function updateCategory(id: string, data: Partial<Category>): Category | null {
  const categories = getCategories();
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  categories[idx] = { ...categories[idx], ...data };
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  return categories[idx];
}
