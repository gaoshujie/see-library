# Material Design 3 对照清单（SEE 移动端）

标准：Google Material Design 3 + Material 3 Expressive（2025）。目标：官方有的，SEE 移动端都有；在此之上保留 SEE 扩展（数值行、步进、数字键盘等）。品牌种子色 SEE 蓝 `#1257f5`，其余色角色按 M3 角色体系派生，不照抄官方紫色基线。

## 基础规范 Foundations / Styles

| M3 | SEE 移动端 |
|---|---|
| 色角色 primary/secondary/tertiary/error（main/on/container/on-container） | `--sm-*` 全套，浅/暗/auto |
| surface / on-surface / on-surface-variant / surface-dim / bright | 有 |
| surface-container lowest/low/container/high/highest | 有 |
| outline / outline-variant / inverse-surface / inverse-on-surface / inverse-primary / scrim / shadow / surface-tint | 有 |
| 排版 15 档 display/headline/title/body/label × L/M/S | 令牌 + 样板 |
| 形状 none/xs4/s8/m12/l16/l-inc20/xl28/xl-inc32/xxl48/full | 令牌 + 样板 |
| 高度 elevation 0–5（色调+阴影） | 令牌 |
| 动效 standard/emphasized 缓动、时长、Expressive 弹簧 spatial/effects | 令牌 |
| 状态层 hover 8% / focus 10% / pressed 10% / dragged 16% / disabled 38%·12% | 令牌 + 样板 |
| 间距 4dp 基数、触控 ≥48、间隔 ≥8 | 定版 |
| 自适应断点 compact<600 / medium 600–839 / expanded 840–1199 / large 1200+ | 导航栏/轨/抽屉对应 |

## 组件 Components（官方清单逐项）

### 操作 Actions
按钮（elevated/filled/tonal/outlined/text、XS–XL 五尺寸、toggle）、图标按钮（standard/filled/tonal/outlined、toggle）、按钮组（standard/connected）、分裂按钮、FAB（small/medium/large、surface/secondary/tertiary）、扩展 FAB、FAB 菜单、分段按钮（单选/多选）、工具栏（floating 横/竖/vibrant、docked，悬浮 elevation 3）。

### 沟通 Communication
徽标（small/large）、横幅 Banner、Snackbar（action/close）、提示 Tooltip（plain/rich）、进度（linear/circular、determinate/indeterminate、wavy）、加载指示 Loading indicator（contained 变体、下拉刷新）。

### 容器 Containment
卡片（elevated/filled/outlined、可点）、轮播（multi-browse/hero/uncontained + 指示点）、列表（单/双/三行、segmented、左滑）、分隔线（full/inset/middle-inset）、对话框（basic/fullscreen）、底部弹层（modal/standard、抓手拖拽）、侧边弹层、图片列表、数据表格（移动横滚）。

### 导航 Navigation
顶栏（small/medium/large/center/search、滚动变色）、底部应用栏（Expressive 已由 docked toolbar 取代，保留兼容）、搜索（bar/view、docked）、导航栏（80 高、64×32 药丸指示）、导航轨（80 宽、wide 变体）、导航抽屉（360、modal/standard）、标签页（primary/secondary、scrollable、图标+文字）、菜单（分组/可选/子菜单、键盘导航）。

### 选择与输入 Selection & Input
文本框（filled/outlined、标签框内浮动静息→浮起、前置/尾随图标、前后缀、计数、清除、错误/禁用/只读、多行）、选择框 Select（exposed dropdown）、自动完成、芯片（assist/filter/input/suggestion、elevated）、勾选（含 indeterminate）、单选、开关（52×32、拇指 16→24、图标）、滑杆（continuous/discrete/range/centered、值气泡）、日期选择（单日/区间/输入）、时间选择（表盘/输入、AM/PM）、滚轮选择。

### SEE 扩展（官方没有、业务需要）
数值行 NumField（标签浮动+单位+步进组+锁，锁定=禁用）、触控步进 Stepper、数字键盘、评分、通告栏、步骤条、折叠面板、左滑操作、骨架/空状态、回到顶部、底部操作条 CTA、头像。

## 官方关键数值（审计尺）

按钮高 40（XS32/S40/M56/L96/XL136 Expressive，方形圆角12/12/16/28/28、描边宽1/1/1/2/3）、FAB 56（small40/medium80/large96）、图标钮视觉 40 目标 48、文本框 56、芯片 32 圆角 8、顶栏 64（medium112/large152）、导航栏 80 指示 64×32、导航轨 80、抽屉 360、列表 56/72/88、开关 52×32 拇指 16→24（按下 28）、勾选 18、单选 20、滑杆轨16（XS；S24/M40/L56/XL96）、手柄4×44（M52/L68/XL108高）、值标48×44、卡片圆角 12、对话框/底部弹层圆角 28 抓手 32×4、菜单圆角 4 项高 48、搜索栏 56 全圆角、Snackbar 圆角4、高48/68、最大宽600、操作 inverse-primary、触控 ≥48 间隔 ≥8、输入字号 ≥16 防 iOS 缩放、分段视觉40（48目标）、工具栏64、按钮组标准间隔12/连体2、徽标小6/大16、单选点10、文本框 supporting 距4、前后缀距文字2、底部弹层最大宽640抓手距顶22命中区高48、点遮罩/轻点抓手关闭、提示 hover500ms长按松手停留1.5s、普通最大宽200/富最大宽320。

## 边界（如实）

- 动态取色（Material You 从壁纸生成）是系统能力，Web 库以种子色令牌 + 宿主覆盖 `--sm-*` 换肤对应，不做壁纸取色。
- Expressive 抽象形状库（约 35 种 cookie/clover 多边形形变）只做加载指示形变与按下 shape morph，不做全形状库。
- 视觉以真浏览器截图逐张目测 + 交互量测（v4.2.0 起 Firefox，v4.4.0 验浮动标签/长按/拖拽，v4.5.0 验自动完成/滚轮/日期键盘/标签指示器/时间校验/FAB 菜单/Snackbar，v4.6.0 起 Chromium 62 组件逐个截图与 Firefox 量测对照、暗色/360 窄宽、轮播/菜单/工具栏/分裂/搜索/侧边弹层交互；v4.7.0 环境矩阵：RTL 全镜像（:dir 判定/逻辑属性/方向键/轮播/左滑）、320 窄宽、长文案、强制色补全，Chromium+Firefox 复验；v4.8.0 暗色 62 组件全量截图+对比度量测、1.6 倍字号（令牌缩放）全量量测、触控命中探针与焦点可见抽查；v4.9.0 动效覆盖：探针量测 19 组件过渡、对话框遮罩容器补齐、覆盖层/菜单/Snackbar/横幅进退场、勾选/芯片对勾/导航药丸等状态切换动画，Chromium+Firefox 交互实跑；v4.10.0 覆盖层叠加：Esc 逐层关、模态锁背景滚动、模态叠模态层级、菜单点外不穿透+退场、z 全令牌化，Chromium+Firefox 复验）；真机（iOS Safari/Android Chrome）仍未验，不宣称视觉 100%。

## 五遍像素审计（v4.1.0）

1. 几何尺寸；2. 字阶/字重/tracking/状态层/禁用语义；3. 解剖间距/最大宽；4. 焦点/触控目标/RTL/forced-colors/reduced-motion；5. 文档与代码数值一致性。每遍发现均已修正并由 tests/run.mjs 回归锁定。
