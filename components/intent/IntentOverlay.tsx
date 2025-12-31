"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Target, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface IntentOverlayProps {
  onComplete: (subject: string, target: string) => void;
}

export default function IntentOverlay({ onComplete }: IntentOverlayProps) {
  const [subject, setSubject] = useState("");
  const [target, setTarget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !target) return;
    setIsSubmitting(true);
    // 模拟提交过程
    setTimeout(() => {
      onComplete(subject, target);
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-2xl"
      >
        <div className="bg-primary p-6 text-primary-foreground">
          <h2 className="text-2xl font-bold tracking-tight">意图锁定</h2>
          <p className="mt-1 text-sm opacity-90">
            请输入您的核心对象与产出目标，开启思维雕刻之旅。
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="subject"
              className="flex items-center gap-2 text-sm font-medium leading-none"
            >
              <BookOpen className="w-4 h-4" />
              核心对象 (Subject)
            </label>
            <input
              id="subject"
              type="text"
              placeholder="例如：Next.js 全栈开发教程"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="target"
              className="flex items-center gap-2 text-sm font-medium leading-none"
            >
              <Target className="w-4 h-4" />
              产出目标 (Target)
            </label>
            <input
              id="target"
              type="text"
              placeholder="例如：一份 10 页的 PPT 大纲"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={!subject || !target || isSubmitting}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 w-full",
              isSubmitting && "animate-pulse"
            )}
          >
            {isSubmitting ? "正在分析意图..." : "锁定意图"}
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
