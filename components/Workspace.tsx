"use client";

import { useCallback } from "react";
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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import WBSNode from "./nodes/WBSNode";
import { exportToPptx } from "@/lib/export/pptxExport";
import { Download, Sparkles } from "lucide-react";

const nodeTypes = {
  wbs: WBSNode,
};

const initialNodes: Node[] = [
  {
    id: "1",
    position: { x: 250, y: 100 },
    data: { label: "核心对象", description: "点击“雕刻”开始拆解" },
    type: "wbs",
  },
];

const initialEdges: Edge[] = [];

interface WorkspaceProps {
  subject: string;
  target: string;
}

export default function Workspace({ subject, target }: WorkspaceProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <header className="flex items-center justify-between border-b px-6 py-3 bg-card">
        <div>
          <h1 className="text-lg font-bold text-foreground">Pillow Workspace</h1>
          <p className="text-xs text-muted-foreground">
            {subject} → {target}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Sparkles className="h-4 w-4" />
            生成 WBS
          </button>
          <button
            onClick={() => exportToPptx(subject, nodes, edges)}
            className="flex items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Download className="h-4 w-4" />
            导出 PPT
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#ccc" variant={"dots" as any} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
}
