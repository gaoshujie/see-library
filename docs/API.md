# SEE UI API 与状态契约

## 尺寸与样式
| 档 | 框高 | 圆角 | 图标 | 标签字号 |
|---|---|---|---|---|
| small | 26 | 4 | 16 | 11 |
| medium | 32 | 6 | 20 | 12 |
| large | 40 | 8 | 24 | 13 |

演示页顶部导航的样式/尺寸/主题均为全局变量：样式只改组件本身（页面框架固定一份不随样式变，仅演示框底随白阴影变灰），尺寸改各组件 `data-size`（不重渲染）；宿主页面按上下文选档（常规中 32、弹框小 26、首页面大 40）。
样式（不是环境）：灰底、描边（字段 `.white`，白底+浅边框）、白阴影（`.white-shadow`，纯白无描边、移入阴影加深）。切换样式只改变组件外观，页面背景/外框不随之变化。
第一页主字段用 large 白阴影。

## 状态契约（所有输入类组件共用，不得各写各的）
- 默认：样式底色；hover 只加深外框（白阴影为阴影加深），底色不变。
- 操作中（focus/拖动）：蓝框 1.5px，无外扩光圈。
- 禁用：底色不变，只文字/图标变灰，移入/点击/键盘无反应。
- 步进箭头默认隐藏（只用透明度），移入文字区或步进区本身即显示，右侧无死区。
- 百分比 `%` 紧贴数字；局部改数字保留 `%`，全选重输暂时纯数字、完成自动补回。
- 单位选择开弹框菜单（不循环切换），换算保持实际量；单位盒上下右三边等距 3/4/5。
- 点击全选、再点落光标（不交替）、拖选局部；拖动图标等差调值，松手光标回按下处
  （Pointer Lock，预览 iframe 可能拒绝，须在浏览器标签页验证）。
- `.field` 管数值拖动/单位，`.adv-input` 管表单文本，分工不同但共用上列状态契约与三样式
（默认灰底、`.white` 描边、`.white-shadow` 白阴影；标签输入/验证码/表格搜索同）。
输入组 `.addon`、按钮组 `.btn-group`、分裂按钮 `.btn-split` 整组同三样式（类加在组容器上，组内不逐段描边）；分页/筛选片/开关组/选人/回顶同三样式。表面组件（卡片/列表/表格/导航/弹层等）随根 `data-env="grey|white|white-shadow"` 三式：灰底无边框 / 白底+边框 / 纯白无描边+轻阴影。
按钮 `.btn.solid` 为 `.btn.primary` 别名。

## 颜色选择器 ColorPicker（v2.1.0）
标记：`.field.color-field[data-color-picker]` 内含 `.color-trigger`（色块按钮）+
`.color-hex` 输入 + `.color-alpha-wrap>.color-alpha` 透明度输入；缺件时
`SeeUI.init` 自动补齐。初始值 `data-value="#244594"`、`data-alpha="100"`、
`data-format="HSB|RGB|HSL|HEX"`、`data-presets="#F24E1E,#FFFFFF,transparent"`。
点色块开 Figma 式面板：SV 方块（饱和度×明度，方向键可调）、色相条、
透明度条（棋盘格底）、吸管（EyeDropper API，不支持时禁用）、
HSB/RGB/HSL/HEX 四格式数值与透明度、本页预设色（关闭时当前色自动入列）、
复制按钮。状态以 HSVA 为唯一真源，触发框与面板互相同步；改动派发
`input`/`change`（冒泡），当前值写回 `data-value`/`data-alpha`。
点外/Esc/滚动/缩放关闭，destroy 移除面板与监听。
换算工具：`SeeUI.color.parse/hsvToRgb/rgbToHsv/rgbToHsl/hslToRgb/rgbToHex`。

## 图标
`iconSVG('search')` 默认 16 线框；`iconSVG('star',{size:24,style:'filled',weight:700})`。
只做线框/实心；线框描边随字重 400→1.68、500→2.02、700→2.71、900→3.38（24 画布，
按汉字「十」原粗细）；字面约占 em 框 85–90%，最小 em 16；窄字形也是注册表图标（`chevron-down-narrow` 10×16、`stepper-up/down` 12×8），
同样只经 iconSVG 调用、描边按画布高换算四档字重；全部图标禁止手写 SVG/文字符号/写死描边。
下拉箭头显示高 small 16 / medium 20 / large 封顶中号 20（宽 10/12/12），大号框不放大箭头。
语义图标：视角=角度符号、长度/距离=左右封闭三角+中间连线（`length`）、
高度=上下封闭三角+中间连线（`height`）；原左右/上下开放箭头是拖动图标，
单独保留为 `drag-horizontal`/`drag-vertical`，不用于长度/高度。
尺寸字段字母标识：`iconSVG('w')` 宽度、`iconSVG('h')` 高度——不设计字形，
就是英文文字 W/H 放进 24 图标框居中，同框占位同宽（字重四档、实心 700），
与 length/height 封闭三角并存；`eye-off` 为闭眼弧线+三根睫毛（无斜杠），
与 `eye` 睁眼成对，密码显隐切换用。

## 无障碍
正文/次要文字/占位符对比度 ≥4.5:1（AA）；禁用态豁免。自定义下拉支持方向键/Esc 与
aria-expanded/selected/controls，单位菜单支持方向键/Esc 回焦点；键盘焦点可见、减少动态与强制色已适配（真实读屏行为待浏览器实测，见 AUDIT.md）。

## 已知边界
段落间距 px 须接当前设备实际像素：字段写 `data-px-per-mm`（及可选 `data-font-mm` 基准），缺省 CSS 96dpi；medium/large 步进宽为比例推算；
Firefox 日期原生图标不可控；图表/业务模板与核心组件同库（是否拆分待定）；无 Chromium 截图/读屏实测仍待真机。

## 生命周期与主题（v1.1.0）
- `SeeUI.init(root?)` 幂等绑定（root 本身是字段也可；fixed 浮层传送到 body 直下
  `.see-portal` 根避开宿主 transform 包含块）；`SeeUI.destroy(root?)` 解绑全部监听、
  移除生成菜单/选项与状态标记，返回解绑数，之后可重新 init。单页增删字段须先 destroy 再移除 DOM。
- 暗色：`.see-ui[data-theme="dark"]` 整套令牌换暗（ink/muted/白字按钮/文字蓝均 ≥AA 4.5）；
  `data-theme="auto"` 跟随系统，默认不自动变暗。蓝底白字走 `--see-accent-bg`、红底走
  `--see-danger-bg`，与文字蓝/红分开以同时满足两边对比度。
- 图表色板 `--see-chart-1..6` + `.chart-fill-N/.chart-stroke-N` 类（SVG class 上色），暗色自动换。
- 浏览器：现代版 Chrome/Edge ≥118、Safari ≥17.4、Firefox ≥128；旧版用 dist/see-ui-compat.css
  （无 @scope/color-mix/:has 依赖，暗色半透明非像素等价，见 README）。
- 演示专用样式在 src/demo.css，不进 dist；查找框 36/顶栏 64 等演示档外高度只在那里。
