/**
 * XMind 风格主题配色方案 - 深色主题版本
 */
export const xmindThemes = {
  // 默认蓝色主题 (深色适配)
  blue: {
    nodeColors: [
      "#4100F5", // 根节点 - Klein Blue
      "#5B15F6", // 一级
      "#7B35F7", // 二级
      "#9B55F8", // 三级
      "#BB75F9", // 四级
    ],
    lineColor: "#9BF0E1",
    lineAnimated: true,
  },
  // 绿色主题
  green: {
    nodeColors: [
      "#3D8B40",
      "#52A655",
      "#72C070",
      "#9FD893",
      "#C4EAB5",
    ],
    lineColor: "#3D8B40",
    lineAnimated: true,
  },
  // 橙色主题
  orange: {
    nodeColors: [
      "#E07B39",
      "#E89252",
      "#F0AB71",
      "#F8C59A",
      "#FCE0C2",
    ],
    lineColor: "#E07B39",
    lineAnimated: true,
  },
  // 紫色主题
  purple: {
    nodeColors: [
      "#7B5EA7",
      "#8F73BC",
      "#A98CCF",
      "#C4A9E2",
      "#DDC6F0",
    ],
    lineColor: "#7B5EA7",
    lineAnimated: true,
  },
};

// 根据层级获取节点颜色
export function getNodeColor(level: number, theme: keyof typeof xmindThemes = "blue"): string {
  const colors = xmindThemes[theme].nodeColors;
  return colors[Math.min(level, colors.length - 1)];
}

// 根据层级获取节点字体颜色（深色背景主题）
export function getTextColor(level: number): string {
  return "#FFFFFF";
}
