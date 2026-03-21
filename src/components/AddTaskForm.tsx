"use client";

import { useState } from "react";
import type { Category } from "@/lib/storage";
import CategoryIcon from "@/components/CategoryIcon";

export default function AddTaskForm({
  categories,
  onAdd,
  onClose,
}: {
  categories: Category[];
  onAdd: (task: {
    title: string;
    description: string;
    category_id: string;
    priority: string;
    due_date: string | null;
    reminder_time: string | null;
  }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "job1");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [reminderTime, setReminderTime] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      description: description.trim(),
      category_id: categoryId,
      priority,
      due_date: dueDate || null,
      reminder_time: reminderTime || null,
    });

    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setReminderTime("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Modal - Apple style sheet */}
      <div className="relative w-full max-w-lg bg-apple-card rounded-t-2xl sm:rounded-2xl sm:mx-4 sm:mb-0 animate-slide-up">
        {/* Handle bar */}
        <div className="flex justify-center pt-2 pb-1 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-apple-gray4" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-apple-separator">
          <button
            onClick={onClose}
            className="text-apple-blue text-[17px] apple-press"
          >
            取消
          </button>
          <h2 className="text-[17px] font-semibold text-black">新增任務</h2>
          <button
            onClick={handleSubmit}
            className={`text-[17px] font-semibold apple-press ${title.trim() ? "text-apple-blue" : "text-apple-gray3"}`}
            disabled={!title.trim()}
          >
            加入
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title & Description - Apple grouped style */}
          <div className="rounded-[10px] bg-apple-gray6 overflow-hidden">
            <input
              className="w-full px-4 py-3 text-[17px] bg-transparent border-none placeholder:text-apple-gray3"
              placeholder="標題"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            <div className="h-[0.5px] bg-apple-separator ml-4" />
            <textarea
              className="w-full px-4 py-3 text-[15px] bg-transparent border-none placeholder:text-apple-gray3 resize-none"
              placeholder="備註"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          {/* Category selection - Apple segmented style */}
          <div>
            <label className="block text-[13px] font-medium text-apple-gray mb-2 px-1">分類</label>
            <div className="flex gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryId(c.id)}
                  className={`flex-1 rounded-[10px] py-2.5 px-1 text-center apple-press apple-transition ${
                    categoryId === c.id
                      ? "text-white shadow-sm"
                      : "bg-apple-gray6 text-apple-gray"
                  }`}
                  style={categoryId === c.id ? { backgroundColor: c.color } : {}}
                >
                  <div><CategoryIcon icon={c.icon} size={24} /></div>
                  <div className="text-[11px] font-medium mt-0.5 truncate">{c.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Priority - Apple segmented control */}
          <div>
            <label className="block text-[13px] font-medium text-apple-gray mb-2 px-1">優先度</label>
            <div className="flex rounded-[9px] bg-apple-gray6 p-[2px]">
              {[
                { value: "low", label: "低" },
                { value: "medium", label: "中" },
                { value: "high", label: "高" },
                { value: "urgent", label: "緊急" },
              ].map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`flex-1 rounded-[7px] py-1.5 text-[13px] font-medium apple-transition ${
                    priority === p.value
                      ? "bg-white text-black shadow-sm"
                      : "text-apple-gray"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Reminder - Apple list style */}
          <div className="rounded-[10px] bg-apple-gray6 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[15px] text-black">截止日期</span>
              <input
                type="date"
                className="text-[15px] text-apple-blue bg-transparent border-none text-right"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="h-[0.5px] bg-apple-separator ml-4" />
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[15px] text-black">提醒</span>
              <input
                type="datetime-local"
                className="text-[15px] text-apple-blue bg-transparent border-none text-right"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
              />
            </div>
          </div>
        </form>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s cubic-bezier(0.25, 0.1, 0.25, 1);
        }
      `}</style>
    </div>
  );
}
