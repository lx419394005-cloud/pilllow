"use client";

import { Handle, Position, NodeProps, useReactFlow, getOutgoers } from "@xyflow/react";
import { Edit2, MessageSquare, Plus, ChevronDown, ChevronRight, Wand2, Trash2 } from "lucide-react";
import { useState, useCallback, useEffect, useRef } from "react";
import { getNodeColor } from "@/config/xmindTheme";

// HomeChat 配色 - 深色主题
const COLORS = {
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  fushia: "#F037A5",
  tangerine: "#FF4632",
  black: "#191414",
  darkBg: "#2a2a2a",
  cardBg: "#2a2a2a",
  cardBorder: "#4100F530",
};

export interface WBSNodeData {
  label: string;
  description?: string;
  level?: number;
  status?: "pending" | "completed" | "in_progress";
  childrenCount?: number;
  isRoot?: boolean;
  [key: string]: unknown;
}

interface WBSNodeProps extends NodeProps {
  data: WBSNodeData;
}

// 全局回调注册表 - 用于在节点中调用 Workspace 的回调函数
const nodeCallbacks = {
  onCarve: ((nodeId: string) => {}) as (nodeId: string) => void,
  onAddChild: ((parentId: string) => {}) as (parentId: string) => void,
  onAddSibling: ((nodeId: string) => {}) as (nodeId: string) => void,
  onDelete: ((nodeId: string) => {}) as (nodeId: string) => void,
  onEdit: ((id: string, label: string) => {}) as (id: string, label: string) => void,
};

// 导出注册函数
export function registerNodeCallbacks(callbacks: {
  onCarve: (nodeId: string) => void;
  onAddChild: (parentId: string) => void;
  onAddSibling: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
  onEdit: (id: string, label: string) => void;
}) {
  Object.assign(nodeCallbacks, callbacks);
}

export default function WBSNode({
  data,
  selected,
  id,
}: WBSNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(data.label);
  const [showActions, setShowActions] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setNodes, getNodes, getEdges } = useReactFlow();

  const level = data.level || 0;
  const bgColor = getNodeColor(level);
  const isRoot = data.isRoot || level === 0;

  // 使用 React Flow API 检查是否有子节点
  const hasChildren = (data.childrenCount || 0) > 0 || getOutgoers({ id, data } as any, getNodes(), getEdges() as any).length > 0;

  // 双击进入编辑
  const handleDoubleClick = useCallback(() => {
    setIsEditing(true);
    setEditLabel(data.label);
  }, [data.label]);

  // 保存编辑
  const handleSave = useCallback(() => {
    if (editLabel.trim() && editLabel !== data.label) {
      // 直接更新节点数据
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id
            ? { ...n, data: { ...n.data, label: editLabel.trim() } }
            : n
        )
      );
      // 通知父组件
      nodeCallbacks.onEdit(id, editLabel.trim());
    }
    setIsEditing(false);
  }, [editLabel, data.label, id, setNodes]);

  // 聚焦时自动展开
  useEffect(() => {
    if (selected && !isExpanded) {
      setIsExpanded(true);
    }
  }, [selected, isExpanded]);

  // 编辑模式下自动聚焦
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  return (
    <div
      className={`relative transition-all duration-200 ${
        selected ? "scale-105 z-10" : "hover:scale-102"
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* 卡片主体 */}
      <div
        className={`
          relative min-w-[160px] max-w-[240px]
          ${selected ? "ring-2 shadow-lg" : "shadow-md"}
          rounded-lg overflow-hidden
        `}
        style={{
          backgroundColor: isRoot ? COLORS.kleinBlue : COLORS.cardBg,
          color: "#ffffff",
          border: `1px solid ${selected ? COLORS.aquamarine : COLORS.cardBorder}`,
        }}
        onDoubleClick={handleDoubleClick}
      >
        {/* 左侧分支线指示器 */}
        {level > 0 && (
          <div
            className="absolute left-0 top-0 bottom-0 w-1"
            style={{ backgroundColor: bgColor }}
          />
        )}

        {/* Handle: 左侧连接点（子节点连入） */}
        <Handle
          type="target"
          position={Position.Left}
          className="!rounded-full"
          style={{
            width: 10,
            height: 10,
            backgroundColor: COLORS.aquamarine,
            border: "none",
          }}
        />

        {/* 卡片内容 */}
        <div className="p-3">
          {/* 层级徽章 */}
          {level > 0 && (
            <div
              className="absolute -left-8 top-1/2 -translate-y-1/2 flex items-center"
              style={{ color: bgColor }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                style={{
                  backgroundColor: COLORS.cardBg,
                  border: `2px solid ${bgColor}`,
                  color: "#ffffff",
                }}
              >
                {level}
              </div>
            </div>
          )}

          {/* 编辑模式 */}
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") {
                  setIsEditing(false);
                  setEditLabel(data.label);
                }
              }}
              className="w-full px-2 py-1 text-sm font-medium bg-white/10 rounded border-none outline-none"
              style={{ color: "#ffffff" }}
            />
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium truncate flex-1">
                {data.label}
              </span>
              {/* 展开/折叠按钮 */}
              {hasChildren && (
                <button
                  className="p-0.5 rounded hover:bg-white/10 transition-colors flex-shrink-0"
                  style={{ color: COLORS.aquamarine }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(!isExpanded);
                  }}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          )}

          {/* 描述 */}
          {data.description && !isEditing && (
            <p
              className="text-xs mt-1 opacity-70 line-clamp-2"
              style={{ color: COLORS.aquamarine }}
            >
              {data.description}
            </p>
          )}
        </div>

        {/* Handle: 右侧连接点（父节点连出） */}
        <Handle
          type="source"
          position={Position.Right}
          className="!rounded-full"
          style={{
            width: 10,
            height: 10,
            backgroundColor: COLORS.aquamarine,
            border: "none",
          }}
        />

        {/* 状态指示器 */}
        {data.status && !isRoot && (
          <div
            className="absolute bottom-1 right-1 w-2 h-2 rounded-full"
            style={{
              backgroundColor:
                data.status === "completed" ? COLORS.citric :
                data.status === "in_progress" ? COLORS.tangerine : "#666666",
            }}
          />
        )}
      </div>

      {/* 选中时的操作按钮 - HomeChat 风格 */}
      {selected && (
        <div className="absolute -top-3 -right-3 flex gap-1 z-20">
          <div
            className="rounded-lg shadow-md border p-1 flex gap-0.5 animate-in fade-in zoom-in duration-150"
            style={{
              backgroundColor: COLORS.cardBg,
              borderColor: COLORS.cardBorder,
            }}
          >
            {/* AI 分解任务 */}
            <button
              className="p-1.5 rounded transition-colors"
              style={{ color: COLORS.tangerine }}
              title="AI 分解任务"
              onClick={(e) => {
                e.stopPropagation();
                nodeCallbacks.onCarve(id);
              }}
            >
              <Wand2 className="w-3.5 h-3.5" />
            </button>
            {/* 添加子节点 */}
            <button
              className="p-1.5 rounded transition-colors"
              style={{ color: COLORS.citric }}
              title="添加子节点"
              onClick={(e) => {
                e.stopPropagation();
                nodeCallbacks.onAddChild(id);
              }}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            {/* 删除 */}
            <button
              className="p-1.5 rounded transition-colors"
              style={{ color: COLORS.fushia }}
              title="删除"
              onClick={(e) => {
                e.stopPropagation();
                nodeCallbacks.onDelete(id);
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 子节点容器（内联显示） */}
      {hasChildren && isExpanded && (
        <div className="flex items-center gap-2 mt-3 ml-4">
          {/* 水平连接线 */}
          <div className="w-6 h-0.5" style={{ backgroundColor: COLORS.aquamarine }} />

          {/* 垂直线 */}
          <div className="absolute left-0" style={{ top: `calc(100% + 12px)` }}>
            <div
              className="w-0.5"
              style={{
                height: "20px",
                backgroundColor: COLORS.aquamarine,
                marginLeft: "50%",
              }}
            />
          </div>

          {/* 子节点容器 */}
          <div className="flex flex-col gap-3">
            {data.childrenCount !== undefined && (
              <div className="flex gap-2">
                {/* 递归渲染子节点需要通过父组件传递 */}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
