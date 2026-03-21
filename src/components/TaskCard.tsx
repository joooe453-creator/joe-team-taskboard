"use client";

import { useState } from "react";

interface Task {
  id: string;
  title: string;
  description: string;
  category_id: string;
  priority: string;
  status: string;
  due_date: string | null;
  reminder_time: string | null;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  urgent: { label: "緊急", color: "#FF3B30" },
  high: { label: "高", color: "#FF9500" },
  medium: { label: "中", color: "#FFCC00" },
  low: { label: "低", color: "#8E8E93" },
};

export default function TaskCard({
  task,
  categories,
  onUpdate,
  onDelete,
  isFirst,
  isLast,
}: {
  task: Task;
  categories: Category[];
  onUpdate: (id: string, data: Partial<Task>) => void;
  onDelete: (id: string) => void;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [swiped, setSwiped] = useState(false);

  const cat = categories.find((c) => c.id === task.category_id);
  const isDone = task.status === "done";
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !isDone;
  const priorityConfig = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  const handleSave = () => {
    onUpdate(task.id, { title, description });
    setEditing(false);
  };

  const cycleStatus = () => {
    const next = task.status === "todo" ? "in_progress" : task.status === "in_progress" ? "done" : "todo";
    onUpdate(task.id, { status: next });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Delete button behind */}
      {swiped && (
        <div className="absolute inset-y-0 right-0 flex items-center">
          <button
            onClick={() => { onDelete(task.id); setSwiped(false); }}
            className="h-full px-5 bg-apple-red text-white text-sm font-medium"
          >
            刪除
          </button>
        </div>
      )}

      <div
        className={`relative bg-apple-card px-4 py-3 apple-transition ${
          isDone ? "opacity-50" : ""
        } ${isFirst ? "rounded-t-[10px]" : ""} ${isLast ? "rounded-b-[10px]" : ""}`}
        onClick={() => swiped && setSwiped(false)}
      >
        {/* Separator line (Apple style - indented) */}
        {!isLast && (
          <div className="absolute bottom-0 left-14 right-0 h-[0.5px] bg-apple-separator" />
        )}

        <div className="flex items-start gap-3">
          {/* Checkbox - Apple Reminders style */}
          <button
            onClick={cycleStatus}
            className="mt-0.5 apple-press apple-transition"
          >
            <div
              className={`h-[22px] w-[22px] rounded-full border-[1.5px] flex items-center justify-center ${
                isDone
                  ? "border-apple-green bg-apple-green"
                  : task.status === "in_progress"
                  ? "border-apple-blue bg-apple-blue/10"
                  : "border-apple-gray3"
              }`}
            >
              {isDone && (
                <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                  <path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
              {task.status === "in_progress" && (
                <div className="h-2 w-2 rounded-full bg-apple-blue" />
              )}
            </div>
          </button>

          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2">
                <input
                  className="w-full rounded-lg bg-apple-gray6 px-3 py-2 text-[15px] border-none"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
                <textarea
                  className="w-full rounded-lg bg-apple-gray6 px-3 py-2 text-[13px] border-none resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="備註"
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="rounded-lg bg-apple-blue px-4 py-1.5 text-[13px] font-medium text-white apple-press">完成</button>
                  <button onClick={() => { setEditing(false); setTitle(task.title); setDescription(task.description); }} className="rounded-lg px-4 py-1.5 text-[13px] text-apple-blue apple-press">取消</button>
                </div>
              </div>
            ) : (
              <div onClick={() => setEditing(true)} className="cursor-pointer">
                <p className={`text-[15px] leading-tight ${isDone ? "line-through text-apple-gray" : "text-black"}`}>
                  {task.title}
                </p>
                {task.description && (
                  <p className="mt-0.5 text-[13px] leading-tight text-apple-gray line-clamp-1">{task.description}</p>
                )}

                {/* Meta tags */}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {cat && (
                    <span
                      className="inline-flex items-center gap-0.5 rounded-full px-2 py-[1px] text-[11px] font-medium"
                      style={{ backgroundColor: cat.color + "18", color: cat.color }}
                    >
                      {cat.icon} {cat.name}
                    </span>
                  )}
                  {task.priority !== "medium" && (
                    <span
                      className="inline-flex items-center rounded-full px-2 py-[1px] text-[11px] font-medium"
                      style={{ backgroundColor: priorityConfig.color + "18", color: priorityConfig.color }}
                    >
                      {priorityConfig.label}
                    </span>
                  )}
                  {task.due_date && (
                    <span className={`text-[11px] ${isOverdue ? "text-apple-red font-medium" : "text-apple-gray"}`}>
                      {isOverdue ? "⚠ " : ""}
                      {new Date(task.due_date).toLocaleDateString("zh-TW", { month: "short", day: "numeric" })}
                    </span>
                  )}
                  {task.reminder_time && (
                    <span className="text-[11px] text-apple-gray">
                      🔔 {new Date(task.reminder_time).toLocaleString("zh-TW", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Detail indicator / Delete */}
          <button
            onClick={() => setSwiped(!swiped)}
            className="mt-1 shrink-0 text-apple-gray3 apple-press"
          >
            <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
              <path d="M1 1L6 6L1 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
