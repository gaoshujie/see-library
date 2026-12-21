# 表格体系对照（Ant / MUI / Carbon / Fluent / Primer / Polaris / Arco / Element）

2026-12-21 调研整理。目的：各家表格能力汇总，标注咱们有/缺，缺的补进库，
不适合咱们的说明理由。库里点：桌面端 → 数据展示 → 表格 Table /
表格尺寸 TableSize / 滑动表格 ScrollTable / 表头下拉 HeaderBtn / 真尺寸预览。

## 尺寸密度（各家数值）

| 体系 | 档位 | 数值 |
|---|---|---|
| Ant Design | small / middle（默认）/ large | cellPaddingBlock 8/12/16，Inline 8/8/16，字号恒 14 |
| MUI Data Grid | compact / standard（默认）/ comfortable | 行高 36/52/67 |
| Carbon | xs / sm / md / lg / xl | 行高 24/32/40/48/64 |
| Fluent | extra-small…large | 行高约 24/32/40/48，选择列与排序箭头随档 |
| Primer | condensed / normal / spacious | 内边距三档，字号不变 |
| Polaris IndexTable | condensed（窄屏自动）/ normal | 窄屏转卡片式逐行堆叠 |
| Arco / Element | mini/small/medium/large | 同 Ant 路线，内边距递增 |

**本库取舍**：三档与控件三档 26/32/40 协调，不照抄 Ant 的 14 字号大内边距
（咱们页面字号 11.5–13、信息密度高）：

| 档 | data-size | 内边距（上下/左右） | 字号 | 行高约 | 配控件 |
|---|---|---|---|---|---|
| 紧凑 | small | 4 / 8 | 12 | 26 | 小 26 |
| 中等（默认） | medium | 8 / 12 | 13 | 36 | 中 32 |
| 大 | large | 14 / 16 | 14 | 48 | 大 40 |

宿主可覆盖 `--tbl-pad-block` / `--tbl-pad-inline`。字阶页表格为 grid 行形，
行高 42、内边距 4/12、字号 11.5，属中等档（预览列撑高），视觉不变。

## 能力矩阵（✓ 有 / 本轮补 / 不做及理由）

| 能力 | 各家共性 | 本库 |
|---|---|---|
| 尺寸密度三档 | 全部有 | ✓ 本轮正规化（上表）+ 尺寸样品可切换 |
| 固定表头吸顶 | Ant/MUI/Carbon/Fluent | ✓ 滑动表格 |
| 固定列左右 + 边界阴影 | Ant/Arco/Element/MUI | ✓ 官方单层阴影数值 |
| 分组表头（双行） | Ant/Arco | ✓ 双行分组 + 表头下拉 |
| 分页（含每页条数） | 全部有 | ✓ 主表格 + 分页 Pagination |
| 排序（升/降/取消） | 全部有 | ✓ |
| 筛选：工具栏 chips/搜索 | Polaris/Primer | ✓ |
| 筛选：表头漏斗下拉 | Ant/Arco/Element/MUI | 本轮补（样品可交互） |
| 行选择多选+全选半选+批量条 | 全部有 | ✓ |
| 行选择单选 radio | Ant/MUI/Fluent | 本轮补（样品） |
| 展开行 | Ant/Arco/Carbon | ✓ |
| 树形行 | Ant/Arco/Element | ✓ |
| 行内编辑 | MUI/Ant/Element | ✓ 双击编辑 |
| 列显隐/列设置 | MUI/Ant(Pro)/Fluent | 本轮补（样品勾选显隐） |
| 列宽拖动 | MUI/Fluent/Arco | 本轮补（样品拖列右缘，`.col-resize`） |
| 斑马纹/边框 | Ant/Element/Primer | ✓ .striped/.bordered |
| 空状态/加载骨架/错误 | 全部有 | ✓ |
| 省略/换行/对齐/固定布局 | Ant/MUI | ✓ .ellipsis/.wrap/.num/.center + 本轮 .tbl-fixed |
| 汇总行 tfoot | Ant/Arco | ✓ + 本轮吸底 .sticky |
| 标题 caption | Ant title/footer | 本轮补 caption 样式 |
| 虚拟滚动 | MUI/Arco/Element/Ant(virtual) | 本轮补表格样品（1000 行窗口渲染）；虚拟列表另有 |
| 响应式窄屏卡片式 | Polaris condensed | 本轮补 .tbl-responsive（≤640 逐行堆叠，data-label） |
| 行拖拽排序 | MUI/Arco | 不做：咱们页面无此需求，宿主需要时再入库 |
| 单元格选区/复制粘贴/Excel 式编辑 | MUI Premium | 不做：电子表格范畴，非展示表格 |
| 行分组/聚合透视 | MUI Premium/AG Grid | 不做：业务分析范畴，汇总行已覆盖常用 |
| 列拖拽换序/列固定切换菜单 | MUI/Fluent | 不做：列设置先覆盖显隐，换序等真实需求 |
| 服务端分页/排序协议 | 全部（数据层） | 不做：库只管呈现与本地交互，数据由宿主 |

## 目录整理

表格族相邻排在数据展示最前：表格 Table → 表格尺寸 TableSize →
滑动表格 ScrollTable → 表头下拉 HeaderBtn → 真尺寸预览 TrueSize。
分页 Pagination 仍在导航（各家亦独立组件），主表格内含分页样品。
旧「表格密度」一句话样品删除，由三档对照样品取代。
