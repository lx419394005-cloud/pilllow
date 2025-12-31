"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  useReactFlow,
  getOutgoers,
  NodeChange,
  EdgeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import WBSNode, { registerNodeCallbacks } from "./nodes/WBSNode";
import { exportToPptx } from "@/lib/export/pptxExport";
import { layoutMindmap, TreeNode } from "@/lib/layout/mindmapLayout";
import {
  Download,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Wand2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// 配色方案 - 与 HomeChat 保持一致
const COLORS = {
  black: "#191414",
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  fushia: "#F037A5",
  tangerine: "#FF4632",
};

// WBSNode 包装组件
const nodeTypes = {
  wbs: WBSNode,
};

interface WorkspaceProps {
  subject: string;
  target: string;
  onBack?: () => void;
}

function WorkspaceContent({ subject, target, onBack }: WorkspaceProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const {
    fitView,
    getNodes,
    getNode,
    flowToScreenPosition,
    screenToFlowPosition,
    deleteElements,
  } = useReactFlow();
  const editingNodeRef = useRef<HTMLInputElement>(null!);

  // 使用 React Flow API 获取节点层级
  const getNodeLevel = useCallback((nodeId: string): number => {
    const node = getNodes().find((n) => n.id === nodeId);
    return (node?.data as any)?.level || 0;
  }, [getNodes]);

  // 查找父节点（使用 edges 状态）
  const findParentNode = useCallback((nodeId: string): Node | null => {
    const currentEdges = edges;
    const currentNodes = getNodes();
    const incomingEdge = currentEdges.find((e) => e.target === nodeId);
    if (!incomingEdge) return null;
    return currentNodes.find((n) => n.id === incomingEdge.source) || null;
  }, [edges, getNodes]);

  // 查找兄弟节点
  const getSiblingNodes = useCallback((nodeId: string): Node[] => {
    const parent = findParentNode(nodeId);
    if (!parent) return [];

    const childrenIds = edges
      .filter((e) => e.source === parent.id)
      .map((e) => e.target);
    return getNodes().filter((n) => childrenIds.includes(n.id));
  }, [edges, getNodes, findParentNode]);

  // 查找最后一个兄弟节点
  const getLastSibling = useCallback((nodeId: string): Node | null => {
    const siblings = getSiblingNodes(nodeId);
    return siblings.length > 0 ? siblings[siblings.length - 1] : null;
  }, [getSiblingNodes]);

  // 编辑节点
  const handleEditNode = useCallback((nodeId: string, newLabel: string, newDescription?: string) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, label: newLabel, description: newDescription || n.data.description } }
          : n
      )
    );
  }, [setNodes]);

  // 使用 React Flow API 添加子节点
  const handleAddChild = useCallback((parentId: string) => {
    const parentNode = getNode(parentId);
    if (!parentNode) return;

    const level = getNodeLevel(parentId) + 1;
    const newNodeId = `${parentId}-child-${Date.now()}`;

    // 使用 screenToFlowPosition 计算新节点位置
    const currentNodes = getNodes();
    const siblingCount = currentNodes.filter(n => n.id.startsWith(parentId) && n.id !== parentId).length;
    const position = screenToFlowPosition({
      x: parentNode.position.x + 280,
      y: parentNode.position.y + 60 + siblingCount * 80,
    });

    const newNode: Node = {
      id: newNodeId,
      position,
      data: {
        label: "新节点",
        level: level,
        isRoot: false,
      },
      type: "wbs",
      origin: [0.5, 0.5],
    };

    const newEdge: Edge = {
      id: `${parentId}-${newNodeId}`,
      source: parentId,
      target: newNodeId,
      type: "bezier",
      style: { stroke: "#9BF0E1", strokeWidth: 2 },
    };

    // 使用 React Flow API 添加节点和边
    setNodes((nds) => [...nds, newNode]);
    setEdges((eds) => [...eds, newEdge]);

    // 自动选中新节点并进入编辑
    setEditingNodeId(newNodeId);
    setEditLabel("新节点");
    setEditDescription("");
  }, [getNode, getNodeLevel, getNodes, screenToFlowPosition, setNodes, setEdges]);

  // 使用 React Flow API 添加同级节点
  const handleAddSibling = useCallback((nodeId: string) => {
    const parent = findParentNode(nodeId);
    if (!parent) return;

    const lastSibling = getLastSibling(nodeId);
    const level = getNodeLevel(nodeId);

    const newNodeId = `${parent.id}-sibling-${Date.now()}`;
    const position = screenToFlowPosition({
      x: lastSibling
        ? lastSibling.position.x + 200
        : parent.position.x + 280,
      y: lastSibling
        ? lastSibling.position.y + 80
        : parent.position.y + 60,
    });

    const newNode: Node = {
      id: newNodeId,
      position,
      data: {
        label: "同级节点",
        level: level,
        isRoot: false,
      },
      type: "wbs",
      origin: [0.5, 0.5],
    };

    const newEdge: Edge = {
      id: `${parent.id}-${newNodeId}`,
      source: parent.id,
      target: newNodeId,
      type: "bezier",
      style: { stroke: "#9BF0E1", strokeWidth: 2 },
    };

    setNodes((nds) => [...nds, newNode]);
    setEdges((eds) => [...eds, newEdge]);

    setEditingNodeId(newNodeId);
    setEditLabel("同级节点");
    setEditDescription("");
  }, [findParentNode, getLastSibling, getNodeLevel, screenToFlowPosition, setNodes, setEdges]);

  // 使用 React Flow deleteElements API 删除节点
  const handleDeleteNode = useCallback((nodeId: string) => {
    const node = getNode(nodeId);
    if (!node) return;

    // 使用 React Flow API 删除节点及其关联的边
    const elementsToDelete: { nodes: Node[]; edges: Edge[] } = {
      nodes: [node],
      edges: edges.filter(e => e.source === nodeId || e.target === nodeId),
    };

    // 递归删除子节点
    const childNodes: Node[] = [];
    const collectChildren = (parentId: string) => {
      const childEdges = edges.filter(e => e.source === parentId);
      childEdges.forEach(e => {
        const childNode = getNodes().find(n => n.id === e.target);
        if (childNode && !childNodes.includes(childNode)) {
          childNodes.push(childNode);
          collectChildren(e.target);
        }
      });
    };
    collectChildren(nodeId);

    elementsToDelete.nodes = [node, ...childNodes];
    elementsToDelete.edges = edges.filter(e =>
      elementsToDelete.nodes.some(n => n.id === e.source || n.id === e.target)
    );

    deleteElements(elementsToDelete);
    setEditingNodeId(null);
  }, [getNode, getNodes, edges, setNodes, setEdges]);

  // AI 分解任务
  const handleCarveNode = useCallback(async (nodeId: string) => {
    const node = getNode(nodeId);
    if (!node) return;

    const nodeLabel = String(node.data.label);
    const nodeDescription = String(node.data.description || "");
    const parentNode = findParentNode(nodeId);
    const parentLabel = parentNode ? String(parentNode.data.label) : subject;

    setIsGenerating(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-wbs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            subject: nodeLabel,
            target: nodeDescription || `完善 ${parentLabel} 的子任务`,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to carve node");
      }

      const data = await response.json();

      // 删除该节点现有的子节点
      const existingChildNodes = getOutgoers(node, getNodes(), edges as Edge[]);
      if (existingChildNodes.length > 0) {
        deleteElements({
          nodes: existingChildNodes,
          edges: edges.filter(e => e.source === nodeId),
        });
      }

      // 添加 AI 生成的子节点
      const childNodes: Node[] = [];
      const childEdges: Edge[] = [];
      const level = (node.data as any).level || 0;
      const baseY = node.position.y;

      const generatedNodes = data.nodes?.filter?.((n: any) => n.id !== "root" && n.id !== nodeId) || [];

      if (generatedNodes.length > 0) {
        const totalHeight = generatedNodes.length * 100;
        let currentYOffset = baseY - totalHeight / 2;

        generatedNodes.forEach((child: any, index: number) => {
          const childId = child.id || `${nodeId}-carve-${Date.now()}-${index}`;
          const position = screenToFlowPosition({
            x: node.position.x + 260,
            y: currentYOffset + 50,
          });

          const childNode: Node = {
            id: childId,
            position,
            data: {
              label: child.label,
              description: child.description || "",
              level: level + 1,
              isRoot: false,
              childrenCount: 0,
            },
            type: "wbs",
            origin: [0.5, 0.5],
          };
          childNodes.push(childNode);

          const childEdge: Edge = {
            id: `${nodeId}-${childId}`,
            source: nodeId,
            target: childId,
            type: "bezier",
            style: { stroke: "#9BF0E1", strokeWidth: 2 },
          };
          childEdges.push(childEdge);

          currentYOffset += 100;
        });

        setNodes((nds) => [...nds, ...childNodes]);
        setEdges((eds) => [...eds, ...childEdges]);
      } else {
        // 默认子节点
        const defaultChildren = [
          { label: "子任务 1", description: "第一个子任务" },
          { label: "子任务 2", description: "第二个子任务" },
        ];

        let currentYOffset = baseY - defaultChildren.length * 50;

        defaultChildren.forEach((child, index) => {
          const childId = `${nodeId}-carve-${Date.now()}-${index}`;
          const position = screenToFlowPosition({
            x: node.position.x + 260,
            y: currentYOffset + 50,
          });

          const childNode: Node = {
            id: childId,
            position,
            data: {
              label: child.label,
              description: child.description,
              level: level + 1,
              isRoot: false,
              childrenCount: 0,
            },
            type: "wbs",
            origin: [0.5, 0.5],
          };
          childNodes.push(childNode);

          const childEdge: Edge = {
            id: `${nodeId}-${childId}`,
            source: nodeId,
            target: childId,
            type: "bezier",
            style: { stroke: "#9BF0E1", strokeWidth: 2 },
          };
          childEdges.push(childEdge);

          currentYOffset += 100;
        });

        setNodes((nds) => [...nds, ...childNodes]);
        setEdges((eds) => [...eds, ...childEdges]);
      }
    } catch (error) {
      console.error("Error carving node:", error);
      // 添加默认子节点作为 fallback
      const defaultChildren = [
        { label: "子任务 1", description: "第一个子任务" },
        { label: "子任务 2", description: "第二个子任务" },
      ];

      const childNodes: Node[] = [];
      const childEdges: Edge[] = [];
      const level = (node.data as any).level || 0;
      const baseY = node.position.y;
      let currentYOffset = baseY - defaultChildren.length * 50;

      defaultChildren.forEach((child, index) => {
        const childId = `${nodeId}-carve-${Date.now()}-${index}`;
        const position = screenToFlowPosition({
          x: node.position.x + 260,
          y: currentYOffset + 50,
        });

        const childNode: Node = {
          id: childId,
          position,
          data: {
            label: child.label,
            description: child.description,
            level: level + 1,
            isRoot: false,
            childrenCount: 0,
          },
          type: "wbs",
          origin: [0.5, 0.5],
        };
        childNodes.push(childNode);

        const childEdge: Edge = {
          id: `${nodeId}-${childId}`,
          source: nodeId,
          target: childId,
          type: "bezier",
          style: { stroke: "#9BF0E1", strokeWidth: 2 },
        };
        childEdges.push(childEdge);

        currentYOffset += 100;
      });

      setNodes((nds) => [...nds, ...childNodes]);
      setEdges((eds) => [...eds, ...childEdges]);
    } finally {
      setIsGenerating(false);
    }
  }, [getNode, getNodes, edges, findParentNode, subject, target, screenToFlowPosition, setNodes, setEdges]);

  // 调用 AI 生成 WBS
  const generateWBS = useCallback(async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-wbs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ subject, target }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate WBS");
      }

      const data = await response.json();

      const tree: TreeNode = {
        id: "root",
        label: subject,
        description: `产出目标: ${target}`,
        children: [],
      };

      const nodeMap = new Map<string, TreeNode>();
      nodeMap.set("root", tree);

      data.nodes?.forEach?.((node: { id: string; label: string; description?: string }) => {
        if (node.id !== "root") {
          nodeMap.set(node.id, {
            id: node.id,
            label: node.label,
            description: node.description,
            children: [],
          });
        }
      });

      data.edges?.forEach?.((edge: { source: string; target: string }) => {
        const parent = nodeMap.get(edge.source);
        const child = nodeMap.get(edge.target);
        if (parent && child) {
          parent.children = parent.children || [];
          parent.children.push(child);
        }
      });

      const { nodes: layoutedNodes, edges: layoutedEdges } = layoutMindmap(tree);
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);

      setTimeout(() => fitView({ duration: 500 }), 100);
    } catch (error) {
      console.error("Error generating WBS:", error);
      initializeDefaultWBS();
    } finally {
      setIsGenerating(false);
    }
  }, [subject, target, setNodes, setEdges, fitView]);

  // 初始化默认 WBS
  const initializeDefaultWBS = useCallback(() => {
    const defaultTree: TreeNode = {
      id: "root",
      label: subject,
      description: `产出目标: ${target}`,
      children: [
        {
          id: "1",
          label: "需求分析",
          description: "明确用户需求和功能规格",
          children: [
            { id: "1-1", label: "用户调研", description: "访谈和数据分析" },
            { id: "1-2", label: "功能定义", description: "核心功能和边界" },
          ],
        },
        {
          id: "2",
          label: "系统设计",
          description: "架构和模块划分",
          children: [
            { id: "2-1", label: "架构设计", description: "技术选型" },
            { id: "2-2", label: "详细设计", description: "接口和流程" },
          ],
        },
        {
          id: "3",
          label: "执行实施",
          description: "开发和具体实施",
          children: [],
        },
        {
          id: "4",
          label: "验收交付",
          description: "测试和交付验收",
          children: [],
        },
      ],
    };

    const { nodes: layoutedNodes, edges: layoutedEdges } = layoutMindmap(defaultTree);
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);

    setTimeout(() => fitView({ duration: 500 }), 100);
  }, [subject, target, setNodes, setEdges, fitView]);

  // 注册节点回调（用于 WBSNode 中的按钮点击）- 放在所有回调定义之后
  useEffect(() => {
    registerNodeCallbacks({
      onCarve: handleCarveNode,
      onAddChild: handleAddChild,
      onAddSibling: handleAddSibling,
      onDelete: handleDeleteNode,
      onEdit: handleEditNode,
    });
  }, [handleCarveNode, handleAddChild, handleAddSibling, handleDeleteNode, handleEditNode]);

  // 初始化
  useEffect(() => {
    if (subject && target) {
      generateWBS();
    }
  }, [subject, target, generateWBS]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      // 如果正在编辑，不处理快捷键
      if (editingNodeId) return;

      const selectedNode = nodes.find((n) => n.selected);
      if (!selectedNode) return;

      // Space: 编辑当前节点
      if (e.code === "Space") {
        e.preventDefault();
        setEditingNodeId(selectedNode.id);
        setEditLabel(String(selectedNode.data.label));
        setEditDescription(String(selectedNode.data.description || ""));
        return;
      }

      // Tab: 添加子节点
      if (e.code === "Tab") {
        e.preventDefault();
        handleAddChild(selectedNode.id);
        return;
      }

      // Enter: 添加同级节点
      if (e.code === "Enter") {
        e.preventDefault();
        handleAddSibling(selectedNode.id);
        return;
      }

      // Delete: 删除节点
      if (e.code === "Delete" || e.code === "Backspace") {
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement.tagName !== "INPUT" && activeElement.tagName !== "TEXTAREA") {
          handleDeleteNode(selectedNode.id);
        }
        return;
      }

      // 方向键导航
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
        navigateWithArrowKey(e.code, selectedNode.id);
      }
    };

    // 导航到相邻节点
    const navigateWithArrowKey = (direction: string, currentId: string) => {
      const currentNode = nodes.find((n) => n.id === currentId);
      if (!currentNode) return;

      const outgoingEdges = edges.filter((e) => e.source === currentId);
      const incomingEdge = edges.find((e) => e.target === currentId);
      const parentNode = incomingEdge
        ? nodes.find((n) => n.id === incomingEdge.source)
        : null;

      const siblingNodes = getSiblingNodes(currentId);
      const currentIndex = siblingNodes.findIndex((n) => n.id === currentId);

      switch (direction) {
        case "ArrowRight":
          if (outgoingEdges.length > 0) {
            const targetNode = nodes.find((n) => n.id === outgoingEdges[0].target);
            if (targetNode) {
              setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === targetNode.id })));
            }
          }
          break;
        case "ArrowLeft":
          if (parentNode) {
            setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === parentNode!.id })));
          }
          break;
        case "ArrowUp":
          if (currentIndex > 0) {
            const targetNode = siblingNodes[currentIndex - 1];
            setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === targetNode.id })));
          }
          break;
        case "ArrowDown":
          if (currentIndex < siblingNodes.length - 1) {
            const targetNode = siblingNodes[currentIndex + 1];
            setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === targetNode.id })));
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [editingNodeId, nodes, edges, handleAddChild, handleAddSibling, handleDeleteNode, getSiblingNodes, setNodes]);

  // 节点变化处理
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
  }, [onNodesChange]);

  // 边变化处理
  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    onEdgesChange(changes);
  }, [onEdgesChange]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="flex h-screen w-full flex-col" style={{ backgroundColor: COLORS.black }}>
      {/* 悬浮返回按钮 */}
      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-4 left-4 z-50 flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
          style={{
            backgroundColor: "#0a0a0aee",
            color: COLORS.aquamarine,
            border: `1px solid ${COLORS.kleinBlue}30`,
          }}
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </button>
      )}

      {/* 悬浮工具栏 */}
      <div className="absolute bottom-6 right-6 z-50 flex gap-2">
        {/* AI 生成 WBS 大按钮 */}
        <button
          onClick={generateWBS}
          disabled={isGenerating}
          className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium transition-all"
          style={{
            backgroundColor: COLORS.tangerine,
            color: "white",
            opacity: isGenerating ? 0.5 : 1,
          }}
        >
          <Wand2 className="h-5 w-5" />
          {isGenerating ? "生成中..." : "AI 生成 WBS"}
        </button>

        <button
          onClick={initializeDefaultWBS}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all"
          style={{
            backgroundColor: "#2a2a2a",
            color: COLORS.aquamarine,
            border: `1px solid ${COLORS.kleinBlue}30`,
          }}
        >
          <RefreshCw className="h-4 w-4" />
          重置
        </button>

        <button
          onClick={() => exportToPptx(subject, nodes, edges)}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all"
          style={{
            backgroundColor: "#2a2a2a",
            color: COLORS.aquamarine,
            border: `1px solid ${COLORS.kleinBlue}30`,
          }}
        >
          <Download className="h-4 w-4" />
          导出
        </button>
      </div>

      {/* Loading 状态 */}
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-20 left-1/2 -translate-x-1/2 z-50 rounded-full flex items-center gap-2"
          style={{
            backgroundColor: "#0a0a0aee",
            padding: "10px 20px",
            border: `1px solid ${COLORS.kleinBlue}30`,
          }}
        >
          <Sparkles className="h-4 w-4 animate-pulse" style={{ color: COLORS.tangerine }} />
          <span className="text-sm font-medium" style={{ color: COLORS.aquamarine }}>AI 正在生成 WBS 结构...</span>
        </motion.div>
      )}

      {/* 编辑弹窗 - 修复点击问题 */}
      <AnimatePresence>
        {editingNodeId && (
          <EditModal
            nodeId={editingNodeId}
            initialLabel={editLabel}
            initialDescription={editDescription}
            onSave={(label, description) => {
              handleEditNode(editingNodeId, label, description);
              setEditingNodeId(null);
            }}
            onCancel={() => setEditingNodeId(null)}
            getNode={getNode}
            flowToScreenPosition={flowToScreenPosition}
            ref={editingNodeRef}
          />
        )}
      </AnimatePresence>

      {/* 快捷键提示 */}
      <div
        className="absolute top-4 right-4 z-50 rounded-lg px-3 py-2 text-xs"
        style={{
          backgroundColor: "#0a0a0aee",
          color: COLORS.aquamarine,
          border: `1px solid ${COLORS.kleinBlue}30`,
        }}
      >
        <span className="font-medium">快捷键:</span>{" "}
        <kbd className="px-1.5 py-0.5 rounded mx-0.5" style={{ backgroundColor: "#2a2a2a" }}>Space</kbd>编辑{" "}
        <kbd className="px-1.5 py-0.5 rounded mx-0.5" style={{ backgroundColor: "#2a2a2a" }}>Tab</kbd>子节点{" "}
        <kbd className="px-1.5 py-0.5 rounded mx-0.5" style={{ backgroundColor: "#2a2a2a" }}>Enter</kbd>同级
      </div>

      <div className="flex-1 overflow-hidden relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#333" gap={24} size={1} />
          <Controls
            className="!rounded-lg !shadow-lg"
            style={{
              backgroundColor: "#2a2a2a",
              border: `1px solid ${COLORS.kleinBlue}30`,
            }}
          />

          <MiniMap
            className="!rounded-lg !shadow-lg"
            style={{
              backgroundColor: "#2a2a2a",
              border: `1px solid ${COLORS.kleinBlue}30`,
            }}
            nodeColor={(node) => {
              const level = (node.data as any).level || 0;
              const colors = [
                COLORS.kleinBlue,
                "#5B15F6",
                "#7B35F7",
                "#9B55F8",
                "#BB75F9",
              ];
              return colors[Math.min(level, colors.length - 1)];
            }}
            maskColor="rgba(0, 0, 0, 0.3)"
          />
        </ReactFlow>
      </div>
    </div>
  );
}

// 编辑弹窗组件 - 修复点击问题
function EditModal({
  nodeId,
  initialLabel,
  initialDescription,
  onSave,
  onCancel,
  getNode,
  flowToScreenPosition,
  ref,
}: {
  nodeId: string;
  initialLabel: string;
  initialDescription: string;
  onSave: (label: string, description: string) => void;
  onCancel: () => void;
  getNode: (id: string) => Node | undefined;
  flowToScreenPosition: (position: { x: number; y: number }) => { x: number; y: number };
  ref: React.RefObject<HTMLInputElement>;
}) {
  const [label, setLabel] = useState(initialLabel);
  const [description, setDescription] = useState(initialDescription);

  const node = getNode(nodeId);
  if (!node) return null;

  const screenPos = flowToScreenPosition(node.position);
  const modalWidth = 384;
  const modalHeight = 280;

  const left = Math.max(20, screenPos.x - modalWidth / 2);
  const top = Math.max(20, screenPos.y - modalHeight - 16);

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={onCancel}
      style={{ pointerEvents: "auto" }}
    >
      {/* 遮罩层 - 透明背景，仅用于捕获点击关闭 */}
      <div className="absolute inset-0" />

      {/* 弹窗内容 */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="absolute rounded-2xl w-96 shadow-2xl"
        style={{
          left,
          top,
          backgroundColor: "#1a1a1a",
          border: `1px solid ${COLORS.kleinBlue}30`,
          pointerEvents: "auto", // 确保弹窗可点击
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h3 className="text-lg font-bold mb-4" style={{ color: COLORS.citric }}>编辑节点</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm mb-1.5 block" style={{ color: COLORS.aquamarine }}>标题</label>
              <input
                ref={ref}
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl outline-none"
                style={{
                  backgroundColor: "#2a2a2a",
                  color: "white",
                  border: "none",
                }}
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm mb-1.5 block" style={{ color: COLORS.aquamarine }}>描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl outline-none min-h-[100px] resize-none"
                style={{
                  backgroundColor: "#2a2a2a",
                  color: "white",
                  border: "none",
                }}
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={onCancel}
                className="px-5 py-2 text-sm rounded-full transition-colors"
                style={{ color: COLORS.aquamarine }}
              >
                取消
              </button>
              <button
                onClick={() => onSave(label, description)}
                className="px-5 py-2 text-sm rounded-full transition-all"
                style={{
                  backgroundColor: COLORS.tangerine,
                  color: "white",
                }}
              >
                保存
              </button>
            </div>
          </div>
        </div>

        {/* 指向节点的箭头 */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            top: '100%',
            width: 0,
            height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderTop: `8px solid #1a1a1a`,
          }}
        />
      </motion.div>
    </div>
  );
}

export default function Workspace(props: WorkspaceProps) {
  return (
    <ReactFlowProvider>
      <WorkspaceContent {...props} />
    </ReactFlowProvider>
  );
}
