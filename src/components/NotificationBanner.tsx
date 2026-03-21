"use client";

import { useEffect, useState } from "react";

export default function NotificationBanner() {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      new Notification("TaskBoard", {
        body: "通知已開啟，你會收到任務提醒",
        icon: "/icon-192.png",
      });
    }
  };

  if (dismissed || permission === "granted" || permission === "unsupported") return null;

  return (
    <div className="rounded-2xl bg-apple-card p-4 flex items-center gap-3 shadow-sm">
      <div className="h-10 w-10 rounded-full bg-apple-orange/10 flex items-center justify-center shrink-0">
        <span className="text-lg">🔔</span>
      </div>
      <div className="flex-1">
        <p className="text-[15px] font-medium text-black">開啟通知</p>
        <p className="text-[13px] text-apple-gray mt-0.5">接收任務提醒和截止日期通知</p>
      </div>
      <div className="flex gap-2 shrink-0">
        <button
          onClick={requestPermission}
          className="rounded-full bg-apple-blue px-4 py-1.5 text-[13px] font-medium text-white apple-press"
        >
          開啟
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="rounded-full px-3 py-1.5 text-[13px] text-apple-gray apple-press"
        >
          略過
        </button>
      </div>
    </div>
  );
}
