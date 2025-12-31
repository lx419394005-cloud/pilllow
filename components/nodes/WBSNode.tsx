"use client";

import { Handle, Position, NodeProps } from "@xyflow/react";
import { MessageSquare, MoreVertical, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WBSNodeData {
  label: string;
  description?: string;
  status?: "pending" | "completed" | "in_progress";
}

export default function WBSNode({ data, selected }: NodeProps & { data: WBSNodeData }) {
  return (
    <div
      className={cn(
        "group relative min-w-[200px] rounded-lg border bg-card p-4 shadow-sm transition-all hover:shadow-md",
        selected ? "border-primary ring-1 ring-primary" : "border-border"
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-muted-foreground border-2 border-background"
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between">
          <h3 className="text-sm font-bold text-foreground">{data.label}</h3>
          <button className="rounded p-1 hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical className="h-3 w-3 text-muted-foreground" />
          </button>
        </div>
        
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {data.description}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between border-t pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex gap-1">
            <button className="flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground hover:bg-secondary/80">
              <MessageSquare className="h-2.5 w-2.5" />
              雕刻
            </button>
          </div>
          <button className="rounded-full bg-primary p-1 text-primary-foreground hover:bg-primary/90">
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-muted-foreground border-2 border-background"
      />
    </div>
  );
}
