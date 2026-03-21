"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ShortcutsGuide() {
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setApiKey(d.apiKey));
    setBaseUrl(window.location.origin);
  }, []);

  const fullUrl = `${baseUrl}/api/shortcuts?key=${apiKey}`;

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:py-10">
      {/* Back button */}
      <Link href="/" className="inline-flex items-center gap-1 text-apple-blue text-[17px] mb-4 apple-press">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
          <path d="M9 1L2 8L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        返回
      </Link>

      <h1 className="text-[34px] font-bold tracking-tight text-black mb-2">iPhone 捷徑</h1>
      <p className="text-[15px] text-apple-gray mb-6">設定 iPhone 捷徑，用 Siri 或一鍵快速新增任務</p>

      {/* API Info */}
      <div className="rounded-2xl bg-apple-card overflow-hidden shadow-sm mb-6">
        <div className="px-4 py-3 border-b border-apple-separator">
          <p className="text-[13px] text-apple-gray">你的 API 網址</p>
          <p className="text-[13px] font-mono text-black mt-1 break-all">{fullUrl}</p>
        </div>
        <button
          onClick={() => navigator.clipboard.writeText(fullUrl)}
          className="w-full px-4 py-3 text-apple-blue text-[15px] font-medium text-center apple-press"
        >
          複製網址
        </button>
      </div>

      {/* Steps */}
      <h2 className="text-[22px] font-bold text-black mb-4">設定步驟</h2>

      <div className="space-y-4">
        {[
          {
            step: 1,
            title: "開啟「捷徑」App",
            desc: "在 iPhone 上打開 Apple 內建的「捷徑」應用程式",
          },
          {
            step: 2,
            title: "新增捷徑",
            desc: "點右上角的「+」建立新捷徑",
          },
          {
            step: 3,
            title: "加入「要求輸入」動作",
            desc: "搜尋「要求輸入」，加入這個動作讓你每次可以輸入任務名稱",
          },
          {
            step: 4,
            title: "加入「取得 URL 內容」動作",
            desc: "搜尋「取得 URL 內容」(Get Contents of URL) 並加入",
          },
          {
            step: 5,
            title: "設定 URL",
            desc: `貼上你的 API 網址（上方已提供）`,
          },
          {
            step: 6,
            title: "設定 HTTP 方法",
            desc: "方法選擇 POST",
          },
          {
            step: 7,
            title: "設定 Request Body",
            desc: 'Body 類型選 JSON，新增欄位 "title"，值設為「要求輸入」的結果',
          },
          {
            step: 8,
            title: "（選用）加入更多欄位",
            desc: "category: job1, job2, job3, school\npriority: low, medium, high, urgent\ndue: 日期格式 YYYY-MM-DD",
          },
          {
            step: 9,
            title: "命名並儲存",
            desc: '將捷徑命名為「新增任務」，之後可以對 Siri 說「嘿 Siri，新增任務」',
          },
        ].map((item) => (
          <div key={item.step} className="rounded-2xl bg-apple-card p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="h-7 w-7 rounded-full bg-apple-blue text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <p className="text-[15px] font-medium text-black">{item.title}</p>
                <p className="text-[13px] text-apple-gray mt-1 whitespace-pre-line">{item.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick add shortcut example */}
      <div className="mt-8 rounded-2xl bg-apple-blue/5 border border-apple-blue/20 p-4">
        <p className="text-[15px] font-medium text-apple-blue">💡 進階：自動化提醒</p>
        <p className="text-[13px] text-apple-gray mt-2">
          你可以在「捷徑」App 的「自動化」分頁中，設定每天早上 9 點自動執行 GET 請求查看待辦任務，
          並透過「顯示通知」動作提醒你今天有哪些任務要做。這樣就不用擔心忘記登記任務了！
        </p>
      </div>

      {/* JSON example */}
      <div className="mt-6 rounded-2xl bg-apple-card overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-apple-separator">
          <p className="text-[15px] font-medium">POST Body 範例 (JSON)</p>
        </div>
        <pre className="px-4 py-3 text-[13px] font-mono text-apple-gray overflow-x-auto">
{`{
  "title": "完成報告",
  "category": "school",
  "priority": "high",
  "due": "2026-04-01"
}`}
        </pre>
      </div>
    </div>
  );
}
