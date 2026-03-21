"use client";

import { useEffect, useState, useCallback } from "react";
import TaskCard from "@/components/TaskCard";
import AddTaskForm from "@/components/AddTaskForm";
import NotificationBanner from "@/components/NotificationBanner";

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

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [showDone, setShowDone] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState("");

  const fetchTasks = useCallback(async () => {
    const params = new URLSearchParams();
    if (activeFilter !== "all") params.set("category", activeFilter);
    const res = await fetch(`/api/tasks?${params}`);
    const data = await res.json();
    setTasks(data);
  }, [activeFilter]);

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
  };

  const fetchApiKey = async () => {
    const res = await fetch("/api/settings");
    const data = await res.json();
    setApiKey(data.apiKey);
  };

  useEffect(() => {
    fetchCategories();
    fetchApiKey();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Check reminders every minute
  useEffect(() => {
    const checkReminders = () => {
      if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") return;
      const now = new Date();
      tasks.forEach((task) => {
        if (task.reminder_time && task.status !== "done") {
          const diff = new Date(task.reminder_time).getTime() - now.getTime();
          if (diff >= 0 && diff < 60000) {
            new Notification(`📋 ${task.title}`, {
              body: task.description || "該處理這個任務了！",
              icon: "/icon-192.png",
              tag: task.id,
            });
          }
        }
      });
    };
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [tasks]);

  const addTask = async (taskData: {
    title: string;
    description: string;
    category_id: string;
    priority: string;
    due_date: string | null;
    reminder_time: string | null;
  }) => {
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData),
    });
    fetchTasks();
  };

  const updateTask = async (id: string, data: Partial<Task>) => {
    await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    fetchTasks();
  };

  const deleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
  };

  const filteredTasks = tasks.filter((t) => showDone || t.status !== "done");
  const todoCount = tasks.filter((t) => t.status !== "done").length;
  const overdueCount = tasks.filter(
    (t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "done"
  ).length;

  // Group tasks by category for summary cards
  const categoryStats = categories.map((cat) => ({
    ...cat,
    count: tasks.filter((t) => t.category_id === cat.id && t.status !== "done").length,
    total: tasks.filter((t) => t.category_id === cat.id).length,
  }));

  return (
    <div className="mx-auto max-w-lg px-4 pb-24 pt-4 sm:pt-8">
      {/* Large title - Apple style */}
      <div className="mb-1 flex items-end justify-between">
        <h1 className="text-[34px] font-bold tracking-tight text-black">TaskBoard</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="mb-1 h-8 w-8 rounded-full bg-apple-gray5 flex items-center justify-center apple-press"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      {/* Subtitle */}
      <p className="text-[15px] text-apple-gray mb-5">
        {todoCount} 個待辦
        {overdueCount > 0 && (
          <span className="text-apple-red"> · {overdueCount} 個逾期</span>
        )}
      </p>

      {/* Settings panel */}
      {showSettings && (
        <div className="mb-5 rounded-2xl bg-apple-card overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-apple-separator">
            <h2 className="text-[17px] font-semibold">設定</h2>
          </div>

          {/* API Key */}
          <div className="px-4 py-3 border-b border-apple-separator">
            <p className="text-[13px] text-apple-gray mb-1">iPhone 捷徑 API Key</p>
            <div className="flex gap-2">
              <code className="flex-1 rounded-lg bg-apple-gray6 px-3 py-2 text-[13px] font-mono text-apple-gray break-all">
                {apiKey}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(apiKey)}
                className="shrink-0 rounded-lg bg-apple-blue px-3 py-2 text-[13px] text-white font-medium apple-press"
              >
                複製
              </button>
            </div>
          </div>

          {/* Shortcut guide */}
          <div className="px-4 py-3 border-b border-apple-separator">
            <p className="text-[15px] font-medium mb-2">📱 iPhone 捷徑設定</p>
            <div className="space-y-2 text-[13px] text-apple-gray">
              <p>1. 開啟「捷徑」App → 新增捷徑</p>
              <p>2. 加入「取得 URL 內容」動作</p>
              <p>3. URL 填入你的伺服器網址 + /api/shortcuts?key=你的KEY</p>
              <p>4. 方法選 POST，Body 選 JSON</p>
              <p>5. 加入欄位：title（任務名稱）</p>
              <p>6. 可選：category (job1/job2/job3/school)、priority (urgent/high/medium/low)</p>
            </div>
          </div>

          {/* Category names */}
          <div className="px-4 py-3">
            <p className="text-[15px] font-medium mb-3">自訂分類名稱</p>
            {categories.map((cat, i) => (
              <div key={cat.id}>
                <div className="flex items-center gap-3 py-2.5">
                  <span className="text-lg">{cat.icon}</span>
                  <input
                    className="flex-1 text-[15px] bg-transparent border-none p-0"
                    defaultValue={cat.name}
                    onBlur={(e) => {
                      if (e.target.value !== cat.name) {
                        fetch("/api/categories", {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ ...cat, name: e.target.value }),
                        }).then(() => fetchCategories());
                      }
                    }}
                  />
                </div>
                {i < categories.length - 1 && (
                  <div className="h-[0.5px] bg-apple-separator ml-10" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notification banner */}
      <div className="mb-5">
        <NotificationBanner />
      </div>

      {/* Category summary cards - Apple widget grid style */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {categoryStats.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveFilter(activeFilter === cat.id ? "all" : cat.id)}
            className={`rounded-2xl p-4 text-left apple-press apple-transition shadow-sm ${
              activeFilter === cat.id ? "ring-2 ring-offset-2" : ""
            }`}
            style={{
              backgroundColor: activeFilter === cat.id ? cat.color : "#FFFFFF",
              "--tw-ring-color": cat.color,
            } as React.CSSProperties}
          >
            <div className={`text-2xl mb-1 ${activeFilter === cat.id ? "opacity-90" : ""}`}>{cat.icon}</div>
            <p className={`text-[13px] font-medium ${activeFilter === cat.id ? "text-white/80" : "text-apple-gray"}`}>
              {cat.name}
            </p>
            <p className={`text-[28px] font-bold tracking-tight ${activeFilter === cat.id ? "text-white" : "text-black"}`}>
              {cat.count}
            </p>
          </button>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setActiveFilter("all")}
          className={`rounded-full px-4 py-1.5 text-[13px] font-medium apple-press apple-transition ${
            activeFilter === "all"
              ? "bg-apple-blue text-white"
              : "bg-apple-gray5 text-apple-gray"
          }`}
        >
          全部
        </button>

        <div className="flex-1" />

        <button
          onClick={() => setShowDone(!showDone)}
          className={`text-[13px] apple-press ${showDone ? "text-apple-blue" : "text-apple-gray"}`}
        >
          {showDone ? "隱藏已完成" : "顯示已完成"}
        </button>
      </div>

      {/* Task list - Apple grouped list style */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl bg-apple-card p-12 text-center shadow-sm">
          <p className="text-4xl mb-3">🎉</p>
          <p className="text-[17px] font-medium text-black">沒有任務</p>
          <p className="text-[13px] text-apple-gray mt-1">
            {activeFilter === "all" ? "點擊下方按鈕新增" : "這個分類沒有待辦事項"}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden shadow-sm">
          {filteredTasks.map((task, i) => (
            <TaskCard
              key={task.id}
              task={task}
              categories={categories}
              onUpdate={updateTask}
              onDelete={deleteTask}
              isFirst={i === 0}
              isLast={i === filteredTasks.length - 1}
            />
          ))}
        </div>
      )}

      {/* Floating add button - Apple style */}
      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-auto sm:left-1/2 sm:translate-x-[calc(min(256px,25vw))]">
        <button
          onClick={() => setShowAddForm(true)}
          className="h-14 w-14 rounded-full bg-apple-blue text-white shadow-lg shadow-apple-blue/30 flex items-center justify-center apple-press hover:bg-blue-600 apple-transition"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      {/* Add task modal */}
      {showAddForm && (
        <AddTaskForm
          categories={categories}
          onAdd={addTask}
          onClose={() => setShowAddForm(false)}
        />
      )}
    </div>
  );
}
