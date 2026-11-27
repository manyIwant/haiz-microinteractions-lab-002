# HAIZ · Microinteractions Lab 002 — 从抽象线稿走向真实校园

在 Experiment 001 的折痕骨架与 `@lucasmarkes/hairline` 引擎基础上，Experiment 002 完成两项核心跨越：

1. **Muse 级统一连续物理动效**：左侧轨与底部入口共享同一套四态连续弹簧状态机（`Rest 0 → Hover 0.64 → Press 0.46 → Active 1.0`），内置速度方向冲量、邻位微倾耦合与零跳跃打断反转；移动端提供**单次点按直达 + 横向按住磁吸滑选**的触屏等价交互（绝不强迫点击两次）。
2. **从抽象线稿连续揭露真实 HAIZ**：以**折痕拉幕 (`clip-path: inset`)** 与 **光学透视镜 (`clip-path: circle`)** 替代廉价透明度淡入，直接复用 HAIZ 既有高质量资产：
   - 真实 26 栋 Blender 3D 府城校区模型 (`architecture.glb`, Three.js 45°/30° 正交等距相机与 Hairline 同源对齐)；
   - 真实 Blender V4 百年榄仁树模型 (`tree.glb` + `island.glb` + 树皮法线贴图) 及 Phase-2 写实渲染；
   - 27 张真实校园实拍与建筑观察热区 (`architecture.json`) 及 6 组 PBR 真实建筑材质贴图；
   - 完整内嵌 **101 项 HAIZ Experimentarium 全学科交互实验书** (`real/experimentarium/`)；
   - 完整内嵌 **《宣木一卷 · HAIZ NIANLUN V4》年轮系统** (`real/nianlun/`)；
   - 内置 **「001 ↔ 002 进化对照实验室」**（含 60Hz 快速扫过打断反转压力测试与实时弹簧示波器）。

## 本地运行

```bash
python3 -m http.server 4175 --bind 127.0.0.1
# 访问 http://127.0.0.1:4175/index.html
```
