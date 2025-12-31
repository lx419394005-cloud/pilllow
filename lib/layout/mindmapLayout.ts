import { Edge, Node } from "@xyflow/react";

// 树形结构接口
export interface TreeNode {
  id: string;
  label: string;
  description?: string;
  children?: TreeNode[];
}

// 布局配置
interface LayoutConfig {
  horizontalSpacing?: number;
  verticalSpacing?: number;
  rootX?: number;
  rootY?: number;
}

const DEFAULT_CONFIG: LayoutConfig = {
  horizontalSpacing: 260,
  verticalSpacing: 100,
  rootX: 400,
  rootY: 300,
};

/**
 * 递归计算子树高度
 */
function getSubtreeHeight(node: TreeNode): number {
  if (!node.children || node.children.length === 0) {
    return 1;
  }
  return node.children.reduce((sum, child) => sum + getSubtreeHeight(child), 0);
}

/**
 * 递归布局计算 - 卡片风格左右连接
 */
function layoutNode(
  node: TreeNode,
  level: number,
  config: LayoutConfig
): { nodes: Node[]; edges: Edge[] } {
  const { horizontalSpacing, verticalSpacing, rootX, rootY } = config;
  const x = rootX! + level * horizontalSpacing!;
  const y = rootY!;

  const isRoot = level === 0;

  const resultNode: Node = {
    id: node.id,
    position: { x, y },
    data: {
      label: node.label,
      description: node.description,
      level: level,
      isRoot: isRoot,
      childrenCount: node.children?.length || 0,
    },
    type: "wbs",
    origin: [0.5, 0.5],
  };

  const nodes: Node[] = [resultNode];
  const edges: Edge[] = [];

  if (node.children && node.children.length > 0) {
    const totalHeight = node.children.reduce(
      (sum, child) => sum + getSubtreeHeight(child),
      0
    );
    let currentYOffset = y - (totalHeight * verticalSpacing!) / 2;

    for (const child of node.children) {
      const childHeight = getSubtreeHeight(child);
      const childYOffset =
        currentYOffset + (childHeight * verticalSpacing!) / 2;

      const childResult = layoutNode(child, level + 1, {
        ...config,
        rootY: childYOffset,
      });

      nodes.push(...childResult.nodes);

      // 贝塞尔曲线连接线 - 从右侧到左侧
      edges.push({
        id: `${node.id}-${child.id}`,
        source: node.id,
        target: child.id,
        type: "bezier",
        animated: false,
        style: {
          stroke: "#9BF0E1",
          strokeWidth: 2,
        },
        sourceHandle: null,
        targetHandle: null,
      });

      currentYOffset += childHeight * verticalSpacing!;
    }
  }

  return { nodes, edges };
}

/**
 * 将树形结构转换为 React Flow 的节点和边 - 卡片风格
 */
export function layoutMindmap(
  tree: TreeNode,
  config?: LayoutConfig
): { nodes: Node[]; edges: Edge[] } {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  return layoutNode(tree, 0, mergedConfig);
}

/**
 * 创建新的 WBS 树节点
 */
export function createWBSNode(
  parentId: string | null,
  label: string,
  description?: string
): TreeNode {
  const id = parentId
    ? `${parentId}-${Date.now()}`
    : `root-${Date.now()}`;
  return {
    id,
    label,
    description,
    children: [],
  };
}

/**
 * 在树中添加子节点
 */
export function addChildToTree(
  tree: TreeNode,
  parentId: string,
  newNode: TreeNode
): TreeNode {
  if (tree.id === parentId) {
    return {
      ...tree,
      children: [...(tree.children || []), newNode],
    };
  }

  if (tree.children) {
    return {
      ...tree,
      children: tree.children.map((child) =>
        addChildToTree(child, parentId, newNode)
      ),
    };
  }

  return tree;
}

/**
 * 从树中删除节点
 */
export function removeNodeFromTree(
  tree: TreeNode,
  nodeId: string
): TreeNode | null {
  if (tree.id === nodeId) {
    return null;
  }

  if (tree.children) {
    const filteredChildren = tree.children
      .map((child) => removeNodeFromTree(child, nodeId))
      .filter((child): child is TreeNode => child !== null);

    return {
      ...tree,
      children: filteredChildren,
    };
  }

  return tree;
}

/**
 * 更新树中节点
 */
export function updateNodeInTree(
  tree: TreeNode,
  nodeId: string,
  updates: Partial<TreeNode>
): TreeNode {
  if (tree.id === nodeId) {
    return { ...tree, ...updates };
  }

  if (tree.children) {
    return {
      ...tree,
      children: tree.children.map((child) =>
        updateNodeInTree(child, nodeId, updates)
      ),
    };
  }

  return tree;
}
