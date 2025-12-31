"use client";

import Workspace from "@/components/Workspace";
import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const COLORS = {
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  black: "#191414",
};

export default function WorkspacePage() {
  const [showNav, setShowNav] = useState(false);

  return (
    <div className="relative h-screen w-full overflow-hidden" style={{ backgroundColor: COLORS.black }}>
      {/* 浮动导航按钮 - 显示/隐藏导航 */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => setShowNav(!showNav)}
        className="fixed top-4 left-4 z-30 p-2 rounded-lg hover:bg-white/10 transition-colors"
        style={{ color: COLORS.aquamarine, backgroundColor: showNav ? `${COLORS.kleinBlue}40` : "#19141490" }}
      >
        {showNav ? <ArrowLeft className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
      </motion.button>

      {/* 浮动导航面板 */}
      {showNav && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="fixed top-14 left-4 z-30 w-48 rounded-xl overflow-hidden"
          style={{
            backgroundColor: "#0a0a0aee",
            border: `1px solid ${COLORS.kleinBlue}30`,
          }}
        >
          <div className="p-2 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-colors text-sm"
              style={{ color: COLORS.aquamarine }}
            >
              <ArrowLeft className="w-4 h-4" />
              返回对话
            </Link>
          </div>
        </motion.div>
      )}

      {/* 工作区 - 全屏沉浸式 */}
      <Workspace
        subject="项目"
        target="完成目标"
        onBack={() => window.history.back()}
      />
    </div>
  );
}
