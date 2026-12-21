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
- 单位选择开弹框菜单（不循环切换），换算保持实际量；单位盒默认透明底+左侧分割线（1px、高=单位文字字号×90%，汉字字面率≈EM的90%；field小13/中14/大15→11.7/12.6/13.5，addon小13/中13/大15→11.7/11.7/13.5，垂直居中），鼠标移入/展开/键盘聚焦才整块灰底圆角且分割线消失，移出恢复；上下右三边等距 3/4/5，三样式同此两态。右侧操作区（单位选择/单位盒/下拉箭头/图标按钮/文字按钮/时间开关/前后缀下拉）鼠标移入整块灰底圆角，展开/键盘聚焦同态，禁用无效果。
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

## 表头与真尺寸预览（v4.11.0，字阶页沉淀）

- 表头下拉 `.th-btn`：默认纯文字+灰箭头（图标走 `iconSVG('chevron-down-narrow')`），
  悬停/展开（`aria-expanded="true"`）/键盘聚焦灰底圆角 pill
  （`--see-surface-muted`）、箭头变蓝、展开箭头翻转；`.th-val` 放蓝色当前值；
  `disabled` 灰字无反应。同类表头控件共用这一套，禁止各写特例底色。
- 双行分组表头 `.tbl-group-head` + `.tbl-group-name`（色点 `i` + 组名 + `small` 注）：
  第一行组名横排跨本组列，列模板由宿主 `grid-template-columns` 给；组名不进窄列竖排。
- 真尺寸预览 `.true-preview`（`.true-preview-badge` 标注 / `.true-preview-view` 格内滚动 /
  `.true-preview-inner` 内容）：字号=真实 px 不缩小不封顶，超出只在格内滚动，
  整块（徽标+视窗）高封顶当前设备分辨率高的 1/3：
  `max-height:calc(var(--true-device-height,100vh)/3)`，宿主把设备
  分辨率高（CSS px，如逻辑分辨率高÷DPR，取不到用 `screen.height`）
  设到 `--true-device-height`，改设备参数时同步更新，封顶自动跟随；
  `.size-box` 参照方块边长由宿主设为真实字号。
  内容四周 3px 内边距不可省——方块贴滚动视窗角会被视窗圆角裁掉角。
  视窗高随内容：装得下横竖都不出滚动条，超 1/3 才封顶格内滚动；
  `.em-text` 底部 .25em 是拉丁下伸部（p 等）墨迹空间，不可省，
  否则墨迹撑高可滚动区、装得下也出竖滚动条。
- EM 框 `.em-text`：方块字（汉字/假名/谚文）逐字 `.em-ch` 1em×1em 方框；
  拉丁等非方块字整词一个 `.em-word` 长框（高 1em、宽=自然宽度、自然字距），
  空格 `.em-space` 自然宽。描边恒定 0.5px、10% 黑，相邻框共用边只画一条；
  `SeeUI.emTextHTML(text)` 通用分词生成单元，宿主只给 `.em-text` 设真实字号。
- 输入组前置图标拖动 `.addon .pre[data-drag]`：与 `.field .drag` 同套等差拖动
  （Pointer Lock 光标回按下处、锁定失败恢复原值不兜底），1px = 一个 `step`
  （`data-drag-step` 可覆盖），钳 min/max，派发 input/change。图标用语义图标
  （距离 `length`、视角 `angle`、比例 `percent`、宽高 `w/h`），中号 20px。
- 输入组单位盒 `.addon .unit-box`：同首页面型单位盒（默认透明底+
  左侧分割线，移入/展开/聚焦整块灰底圆角、分割线消失；上/下/右
  等距小3/中4/大5、窄箭头封顶中号）。按钮写
  `data-unit="当前值"` 与 `data-unit-groups` 分组 JSON，选项
  `{value,label,face,factor,step,decimals}`，`factor`=折合基准单位倍数；
  切换按 factor 换算数值保持实际量不变、同步 step/min/max 与按钮
  `data-unit/data-factor`，派发 input/change 与 `see-unit-change`
  （detail `{from,to,value}`）。菜单分组标题不可点、键盘可达、传送
  body 不被祖先裁切；无 factor 只换标签。宿主读实际量：
  `value × data-factor`（基准单位）。
- 菜单项 `.menu .menu-item`（名称左 + `.menu-val` 值右）+ 分组标题 `.menu-lab`
  + 长菜单滚动 `.menu-scroll`：选中 `.on` 蓝字浅蓝底、悬停灰底，浅色整块。

- 表格体系（v4.14.0，对照表 docs/TABLE-SYSTEM.md）：`.tbl` 尺寸三档
  `data-size="small|medium|large"`（紧凑/中等默认/大，内边距 4·8/8·12/14·16、
  字号 12/13/14、行高约 26/36/48，与控件三档 26/32/40 协调；
  `--tbl-pad-block/--tbl-pad-inline` 可覆盖）。目录相邻：表格 Table →
  表格尺寸 TableSize → 滑动表格 → 表头下拉 → 真尺寸预览。
  能力：排序/筛选（工具栏+表头漏斗 `.th-filter`）/搜索/多选单选/展开/树形/
  行内编辑/分页/汇总 `tfoot`（`.sticky` 吸底）/斑马 `.striped`/边框 `.bordered`/
  省略换行对齐/固定布局 `.tbl-fixed`/列宽拖动 `.col-resize`/列显隐/
  虚拟滚动 `.tbl-virtual`/响应式卡片 `.tbl-responsive`（≤640，`data-label`）/
  空·加载·错误态。行拖拽、单元格选区、行分组聚合不做（理由见对照表）。
- 滑动表格 `.scroll-table`（目录：数据展示 → 滑动表格 ScrollTable）：
  容器内上下滑表头吸顶、左右滑左固定列遮住滑过内容。高度
  `--scroll-table-height`（默认 210px）；双行表头首行高
  `--scroll-head-row`（默认 34px），次行吸在其下，末行下缘 1px 分割线。
  固定列每列设 `--fix-left`=前面固定列宽之和，末列加 `.fix-l-last`；
  横滑离左端容器自动加 `.is-xscrolled`（`SeeUI.init` 绑定、destroy 解绑），
  此时才显 Ant Design 官方边界阴影（末列外 30px 条
  `inset 10px 0 8px -8px` 黑 15%，未滑无阴影、不叠第二层）。
  固定格背景不透明（`--fix-bg` 可覆盖，斑马/悬停跟随）。
  grid 行形用 `.fix-scroll`+`.fix-cell`（表头行 `.fix-head`，分组行跨
  固定列空白格 `.fix-group-lead` 自带阴影带，遮罩贯穿表头全高，
  表头下缘线 `.fix-head-end`）；右侧真固定列 `.fix-cell-r`
  （阴影 opt-in `.fix-r-first`，未滑到底才有）。
  表体空占位格禁止 sticky+不透明（停在内容中间成竖条），透明不定位。
  阴影各段首尾相接禁重叠；吸顶不叠横向阴影。旧 `.tbl-scroll` 同规则保留。

- 带标签开关行 `.switch-row`（标签+`.switch`，整行可点）；info 提示
  `.info-tip`；底部横滚动条 `.xbar/.xbar-thumb`；浮动工具条
  `.float-bar`；弹层面板 `.pop-panel`；虚线添加按钮 `.btn-dashed`。

## 移动端组件库（v4.6.0 · 独立成库，Material Design 3）

移动端是**独立的一套**，不是桌面组件的移动形态：自己的令牌
`src/mobile-tokens.css`（`--sm-*`）、样式 `src/see-mobile.css`
（`@scope (.see-mobile)`）、行为 `src/see-mobile.js`
（`window.SeeMobile`，`init/destroy`）。不引用任何桌面端类/令牌，
没有 `data-device` 变换层；与桌面只共享品牌蓝（种子色）、字体与
图标语言，保证一整套感觉。发布文件 `dist/see-mobile.css/js`，
可单独引入。演示顶部切「移动端」进入移动目录，桌面样式/尺寸
变量不作用于移动组件。

v4.0.0 按 M3 + Expressive 官方清单补全至 62 项目录（基础规范/
操作/沟通/容器/导航/选择与输入/SEE 扩展），对照表见
docs/MATERIAL3-COVERAGE.md。新增选择框/自动完成/横幅/侧边弹层/
底部应用栏/下拉刷新/图片列表/数据表格与各组件变体，行为属性
data-m-select/data-m-autocomplete/data-m-banner/data-m-side-sheet/
data-m-pull-refresh/data-m-date-range/data-m-slider-range 等，
全部 SeeMobile.init 绑定、destroy 解绑。

规范依据：Material Design 3 为主干（色角色 primary/container/
secondary-container/surface-container-*/outline、形状
4/8/12/16/28/全圆角、字阶、状态层 hover 8%/按下 10%），吸收
iOS HIG 安全区与底部操作、Meta Astryx 语义令牌/4px 间距、
Uber Base 底部全宽主操作条与 sheet 为主容器。几何：触控 ≥48、
间隔 ≥8、顶栏 64、导航栏 80（药丸指示 64×32）、FAB 56、
按钮视觉高 40、文本框 56、芯片 32、列表 56/72/88、开关 52×32、
对话框/底部弹层圆角 28。

- 输入（移动原生形态）：`.m-textfield` filled / `.outlined` 线框，
  标签与框连成一体框内浮动（空未聚焦 16px 静息、聚焦/有值浮起
  12px；outlined 标签骑线开缺口），左对齐、字号 16；前置图标
  `.m-leading`（文字起点 52）、尾随钮 `.m-trailing`（48 命中）、
  前后缀 `.m-prefix/.m-suffix`（静息隐藏、标签浮起才出现）、`.error`
  + `.m-supporting` 帮助/错误/字数；`data-m-password` 密码显隐。
  多行标签静息对齐首行；outlined 浮起缺口恒距边 16，缺口底色跟随
  卡片/弹层/对话框，宿主自定义底色覆盖 `--sm-textfield-label-bg`。
  标记须带 `placeholder=" "` 支撑静息标签（init 会自动补）。
- 数值行 `.m-numfield`：filled 框（标签框内浮动 + 值 20px 粗左对齐）
  + 右侧操作组：单位文字钮 `.m-unit` + 步进组
  `.m-step-group>.m-num-btn[data-m-step]`（−|+ 连体药丸，48、
  长按连发、先取整再逐格）+ 锁 `.m-lock[data-m-lock]`
  （锁定=整行禁用、锁仍可点）。分段 `.m-seg` 选中段满幅填充，
  对勾放 `.m-seg-check`（选中才显示）。
  独立步进 `.m-stepper[data-m-stepper]` 同规则。
- 结构/导航：`.m-appbar`（.medium/.large/.center/.scrolled）、
  `.m-search` + `.m-search-view`、`data-m-search` 清除/建议回填、
  `.m-tabbar`、`.m-nav-rail`、`.m-nav-drawer`、`.m-tabs[data-m-tabs]`。
- 动作/选择：`.m-btn`（.tonal/.elevated/.outlined/.text）、
  `.m-icon-btn`、`.m-chip[data-m-chip]`、`.m-seg[data-m-seg]`、
  `.m-switch[data-m-switch]`、`.m-check/.m-radio`、`.m-slider`
  （填充随值、气泡）、`.m-menu[data-m-menu]` 键盘、
  `.m-btn-group/.m-split-btn/.m-fab-menu/.m-toolbar`（Expressive；
  按钮组/分段单选互斥、`data-m-multi` 多选，工具栏 toggle 各自
  独立、`.vertical` 竖排、`.vibrant`、`.docked` 停靠；整组一个
  Tab 停靠点、方向键移动，分裂开关 ↓/↑ 打开菜单并聚焦首/末项）。
  侧边弹层打开钮 `data-m-side-sheet-open`（无值开关同容器内弹层，
  有值按 id 打开覆盖层）。
- 容器/反馈：`.m-list>.m-cell`、`.m-card`、`.m-progress`、
  `.m-loading`、`.m-badge/.m-divider/.m-avatar/.m-skeleton/.m-empty`、
  `.m-carousel`、`.m-tooltip-wrap`、`.m-date-picker`（核心渲染月历）、
  `.m-clock-picker`、`.m-swipe` 左滑行。
- 弹层：`.m-sheet-wrap[data-m-sheet]>.m-sheet`（圆角 28、抓手视觉
  32×4 命中 144×48、拖拽/轻点抓手/点遮罩/Esc 关闭、进出滑移动效、
  焦点困/回焦；容器可自带 `.see-mobile` 作作用域根）、`.m-action-sheet`、
  `.m-picker` 滚轮、`.m-dialog`、`.m-snackbar`、`.m-cta-bar`。
  打开用 `data-open-sheet="id"` / `data-open-action-sheet="id"`。
  覆盖层叠加（v4.10.0）：弹层/对话框/菜单/选择/搜索建议/长按提示
  打开时入同一叠加栈，Esc 只关最上层（焦点不在层内也关）；模态层
  在栈中时锁背景滚动（关完恢复宿主原 overflow），模态叠模态后开
  者层级自动抬高；菜单/选择点外只关不触发下方元素，退场 150ms
  淡出后才隐藏。绑定时已静态展开的样板不入栈、不吞外点。
- 行为全部 `SeeMobile.init` 绑定、`destroy` 解绑；宿主小屏时
  直接渲染移动组件（或整页用移动库），不要再给桌面组件加变换层。
- v3.1.0 吸收外部 M3 Expressive 包长处：Ripple 波纹（自动绑定
  `.m-btn/.m-icon-btn/.m-fab/.m-chip/button.m-cell`，减少动态不生成）、
  弹簧动效令牌 `--sm-motion-*`、Elevation `--sm-elevation-1..3`、
  按下 Shape Morph；Glass 材质可选（根 `data-material="glass"`）；
  `.m-notice-bar[data-m-notice]`（关闭钮 `data-m-notice-close`）、
  `.m-steps>.m-step(.done/.current)`、`.m-rate[data-m-rate]`
  （radiogroup，`data-value`）、`.m-accordion[data-m-accordion]`、
  `.m-backtop[data-m-backtop="滚动容器id"]`（空=窗口）、
  `.m-numkb[data-m-numkb="输入框id"]`（键 `data-key` 数字/./-/back/
  clear/confirm，确认派发 `confirm`）、`.m-progress.wavy`、
  `.m-sheet.side`、`.m-dialog.fullscreen`、`.m-bottom-appbar`。


## 单单位贴数字 / 比例合一（v4.15.0）
- `.addon` 内 `<input class="adv-input" type="text" inputmode="decimal" data-attached-unit="′" value="24.2′" step="0.1">`：单位紧贴数字（同百分比），拖拽/步进/上下键调数值并保留单位，输入完成（失焦/回车）自动补单位；min/max/step 照常。
- `<input ... data-ratio value="1.25:1" step="0.001">`：比例合一，拖拽/步进只调前数；输 `1.2` 完成自动 `1.2:1`，改后数如 `1.25:0.9` 完成自动归一 `1.3889:1`。
