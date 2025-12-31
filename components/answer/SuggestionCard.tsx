"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Edit3, Check } from "lucide-react";

interface SuggestionCardProps {
  title: string;
  description: string;
  index: number;
  onSelect?: (index: number, editedTitle?: string, editedDesc?: string) => void;
}

const COLORS = {
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  fushia: "#F037A5",
  tangerine: "#FF4632",
  black: "#191414",
};

export function SuggestionCard({
  title,
  description,
  index,
  onSelect,
}: SuggestionCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [editDesc, setEditDesc] = useState(description);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isEditing]);

  const handleCardClick = () => {
    if (!isEditing) {
      onSelect?.(index, title, description);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleConfirm = () => {
    setIsEditing(false);
    onSelect?.(index, editTitle, editDesc);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditTitle(title);
    setEditDesc(description);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleConfirm();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleCardClick}
      className="relative p-4 rounded-xl cursor-pointer transition-all"
      style={{
        backgroundColor: "#ffffff10",
        border: `1px solid ${COLORS.aquamarine}40`,
        minWidth: 160,
        flex: 1,
      }}
    >
      {/* 头部：序号 + 编辑按钮 */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{ backgroundColor: COLORS.kleinBlue, color: "white" }}
        >
          {index + 1}
        </span>

        {isEditing ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleConfirm();
            }}
            className="p-1.5 rounded-full transition-colors"
            style={{ backgroundColor: COLORS.fushia }}
          >
            <Check className="w-3 h-3 text-white" />
          </button>
        ) : (
          <button
            onClick={handleEditClick}
            className="p-1 rounded-full transition-colors opacity-50 hover:opacity-100"
            style={{ backgroundColor: "rgba(155, 240, 225, 0.2)" }}
          >
            <Edit3 className="w-3 h-3" style={{ color: COLORS.aquamarine }} />
          </button>
        )}
      </div>

      {/* 标题 */}
      {isEditing ? (
        <input
          ref={titleInputRef}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent border-b border-dashed border-white/30 outline-none text-sm font-semibold pb-1 mb-2"
          style={{ color: "white" }}
        />
      ) : (
        <p className="text-sm font-semibold mb-2" style={{ color: "white" }}>
          {title}
        </p>
      )}

      {/* 描述 */}
      {isEditing ? (
        <textarea
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent border border-dashed border-white/30 outline-none text-xs resize-none p-2 rounded"
          style={{ color: "white" }}
          rows={3}
        />
      ) : (
        <p
          className="text-xs leading-relaxed line-clamp-3"
          style={{ color: COLORS.aquamarine }}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

interface AnswerCardsProps {
  suggestions: {
    title: string;
    description: string;
  }[];
  onSelect?: (index: number, editedTitle?: string, editedDesc?: string) => void;
}

export function AnswerCards({ suggestions, onSelect }: AnswerCardsProps) {
  return (
    <div className="space-y-3">
      <div
        className="flex items-center gap-2 text-xs uppercase tracking-wider"
        style={{ color: COLORS.citric }}
      >
        <span>AnswerAgent 建议</span>
      </div>

      {/* 三个卡片横排 */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {suggestions.map((suggestion, i) => (
          <SuggestionCard
            key={i}
            index={i}
            title={suggestion.title}
            description={suggestion.description}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

// Mock 数据
export const MOCK_SUGGESTIONS = [
  {
    title: "MVP 快速原型",
    description: "React + Vite for rapid prototyping. Validate core features first, iterate quickly.",
  },
  {
    title: "企业级方案",
    description: "Next.js + TypeScript + Supabase. Enterprise-grade scalability and type safety.",
  },
  {
    title: "无服务器架构",
    description: "Fully serverless architecture with cloud functions, reducing infrastructure costs.",
  },
];
