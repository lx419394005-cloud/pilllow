import pptx from "pptxgenjs";

export const exportToPptx = async (title: string, nodes: any[], edges: any[]) => {
  const pres = new pptx();

  // 1. 封面页
  const slide1 = pres.addSlide();
  slide1.addText(title, {
    x: 1,
    y: 1,
    w: "80%",
    h: 1,
    fontSize: 36,
    bold: true,
    color: "363636",
    align: pres.AlignH.center,
  });

  // 2. 简单的 WBS 映射逻辑 (此处仅为示例，后续需根据 React Flow 的层级结构进行遍历)
  nodes.forEach((node, index) => {
    const slide = pres.addSlide();
    slide.addText(node.data.label, {
      x: 0.5,
      y: 0.5,
      w: "90%",
      h: 0.5,
      fontSize: 24,
      bold: true,
      color: "0088CC",
    });

    if (node.data.description) {
      slide.addText(node.data.description, {
        x: 0.5,
        y: 1.2,
        w: "90%",
        h: 3,
        fontSize: 18,
        color: "666666",
        valign: pres.AlignV.top,
      });
    }
  });

  // 3. 导出文件
  await pres.writeFile({ fileName: `${title.replace(/\s+/g, "_")}_WBS.pptx` });
};
