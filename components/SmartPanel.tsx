"use client";

import { motion } from "framer-motion";
import { Lock, Unlock, Target, Layers, Clock, Sparkles, CheckCircle, AlertCircle } from "lucide-react";

interface SmartDetails {
  subject: string | null;
  target: string | null;
  domain: string | null;
  outputFormat: string | null;
  feasibility: string | null;
  deadline: string | null;
  searchQuery: string | null;
}

interface SmartProgress {
  specific: boolean;
  measurable: boolean;
  achievable: boolean;
  relevant: boolean;
  timebound: boolean;
}

interface SmartPanelProps {
  smartProgress: SmartProgress;
  smartDetails: SmartDetails;
  onLock?: () => void;
}

const COLORS = {
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  fushia: "#F037A5",
  tangerine: "#FF4632",
};

// AskAgent 下一步建议
const ASK_GUIDANCE = {
  subject: "请描述你想要做的核心对象是什么？",
  target: "你的产出目标是什么？（如：PPT、MVP、文档）",
  measurable: "这个目标如何衡量成功？需要包含哪些具体产出？",
  achievable: "让我搜索一下类似项目的可行性...",
  relevant: "这个想法与你的核心目标是否一致？",
  timebound: "你希望在什么时候完成？",
  complete: "所有维度已就绪，可以锁定进入结构化阶段！",
};

export function SmartPanel({ smartProgress, smartDetails, onLock }: SmartPanelProps) {
  // 计算 SMART 达成百分比
  const smartPercentage = Math.round(
    (Object.values(smartProgress).filter(Boolean).length / 5) * 100
  );

  // 获取当前 AskAgent 建议
  const getCurrentGuidance = () => {
    if (smartPercentage === 100) return ASK_GUIDANCE.complete;
    if (!smartDetails.subject) return ASK_GUIDANCE.subject;
    if (!smartDetails.target) return ASK_GUIDANCE.target;
    if (!smartProgress.measurable) return ASK_GUIDANCE.measurable;
    if (!smartProgress.achievable) return ASK_GUIDANCE.achievable;
    if (!smartProgress.relevant) return ASK_GUIDANCE.relevant;
    if (!smartProgress.timebound) return ASK_GUIDANCE.timebound;
    return ASK_GUIDANCE.complete;
  };

  // 获取缺失的维度数量
  const getMissingCount = () => {
    let count = 0;
    if (!smartProgress.specific) count++;
    if (!smartProgress.measurable) count++;
    if (!smartProgress.achievable) count++;
    if (!smartProgress.relevant) count++;
    if (!smartProgress.timebound) count++;
    return count;
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: "#0a0a0aee" }}>
      {/* 总体进度环 */}
      <div className="p-4 border-b" style={{ borderColor: `${COLORS.kleinBlue}30` }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs uppercase tracking-wider" style={{ color: COLORS.citric }}>
            SMART 达成度
          </span>
          <span className="text-sm font-bold" style={{ color: smartPercentage === 100 ? COLORS.citric : COLORS.aquamarine }}>
            {smartPercentage}%
          </span>
        </div>
        {/* 进度条 */}
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${smartPercentage}%` }}
            style={{ backgroundColor: smartPercentage === 100 ? COLORS.citric : COLORS.kleinBlue }}
          />
        </div>
      </div>

      {/* 意图双维度 */}
      <div className="p-4 border-b space-y-2" style={{ borderColor: `${COLORS.kleinBlue}30` }}>
        <span className="text-xs uppercase tracking-wider" style={{ color: COLORS.citric }}>
          意图双维度
        </span>
        <div className="grid grid-cols-2 gap-2">
          {/* Subject */}
          <div className={`p-2 rounded-lg text-xs ${!smartDetails.subject ? "border border-dashed border-white/20" : ""}`}>
            <div className="flex items-center gap-1.5 mb-1" style={{ color: COLORS.aquamarine }}>
              <Layers className="w-3 h-3" />
              <span>Subject</span>
            </div>
            <p style={{ color: smartDetails.subject ? "white" : "white/40" }}>
              {smartDetails.subject || "待锁定"}
            </p>
          </div>
          {/* Target */}
          <div className={`p-2 rounded-lg text-xs ${!smartDetails.target ? "border border-dashed border-white/20" : ""}`}>
            <div className="flex items-center gap-1.5 mb-1" style={{ color: COLORS.fushia }}>
              <Target className="w-3 h-3" />
              <span>Target</span>
            </div>
            <p style={{ color: smartDetails.target ? "white" : "white/40" }}>
              {smartDetails.target || "待锁定"}
            </p>
          </div>
        </div>
      </div>

      {/* SMART 维度拆解 */}
      <div className="flex-1 overflow-y-auto p-4">
        <span className="text-xs uppercase tracking-wider block mb-3" style={{ color: COLORS.citric }}>
          维度拆解
        </span>
        <div className="space-y-2">
          {/* S - Specific */}
          <SmartDimension
            label="S"
            title="明确性"
            status={smartProgress.specific}
            color={COLORS.kleinBlue}
            detail={smartDetails.domain}
            icon={<Layers className="w-3 h-3" />}
          />

          {/* M - Measurable */}
          <SmartDimension
            label="M"
            title="可衡量"
            status={smartProgress.measurable}
            color={COLORS.fushia}
            detail={smartDetails.outputFormat}
            icon={<Target className="w-3 h-3" />}
          />

          {/* A - Achievable */}
          <SmartDimension
            label="A"
            title="可实现"
            status={smartProgress.achievable}
            color={COLORS.aquamarine}
            detail={smartDetails.feasibility}
            icon={<Sparkles className="w-3 h-3" />}
          />

          {/* R - Relevant */}
          <SmartDimension
            label="R"
            title="相关性"
            status={smartProgress.relevant}
            color={COLORS.citric}
            detail={smartProgress.relevant ? "逻辑对齐" : null}
            icon={<CheckCircle className="w-3 h-3" />}
          />

          {/* T - Timebound */}
          <SmartDimension
            label="T"
            title="时效性"
            status={smartProgress.timebound}
            color={COLORS.tangerine}
            detail={smartDetails.deadline}
            icon={<Clock className="w-3 h-3" />}
          />
        </div>
      </div>

      {/* AskAgent 下一步建议 */}
      <div
        className="px-4 py-3 border-t"
        style={{
          borderColor: `${COLORS.kleinBlue}30`,
          backgroundColor: `${COLORS.kleinBlue}10`,
        }}
      >
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: COLORS.citric }} />
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: COLORS.citric }}>
              AskAgent 建议
            </p>
            <p className="text-xs leading-relaxed" style={{ color: COLORS.aquamarine }}>
              {getCurrentGuidance()}
            </p>
          </div>
        </div>
      </div>

      {/* 一键锁定按钮 */}
      <div className="p-4 pt-3">
        <motion.button
          className={`w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            smartPercentage === 100 ? "" : "opacity-50 cursor-not-allowed"
          }`}
          style={{
            backgroundColor: smartPercentage === 100 ? COLORS.fushia : `${COLORS.fushia}40`,
            color: "white",
          }}
          whileHover={smartPercentage === 100 ? { scale: 1.02 } : {}}
          whileTap={smartPercentage === 100 ? { scale: 0.98 } : {}}
          disabled={smartPercentage !== 100}
          onClick={onLock}
        >
          {smartPercentage === 100 ? (
            <>
              <Lock className="w-4 h-4" />
              <span>锁定并进入结构化</span>
            </>
          ) : (
            <>
              <Unlock className="w-4 h-4" />
              <span>{getMissingCount()} 项待完善</span>
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}

// SMART 维度拆解指示器组件
function SmartDimension({
  label,
  title,
  status,
  color,
  detail,
  icon,
}: {
  label: string;
  title: string;
  status: boolean;
  color: string;
  detail: string | null;
  icon: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
        status ? "" : "opacity-60"
      }`}
      style={{
        backgroundColor: status ? `${color}15` : "transparent",
      }}
    >
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
          status ? "animate-pulse" : ""
        }`}
        style={{
          backgroundColor: status ? color : `${color}30`,
          color: status ? "white" : color,
        }}
      >
        {status ? "✓" : label}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="text-xs" style={{ color: status ? color : "white/50" }}>
            {icon}
          </span>
          <span className="text-xs font-medium" style={{ color: status ? "white" : "white/70" }}>
            {title}
          </span>
        </div>
        {detail && (
          <p className="text-xs truncate mt-0.5" style={{ color: COLORS.aquamarine }}>
            {detail}
          </p>
        )}
      </div>
    </div>
  );
}
