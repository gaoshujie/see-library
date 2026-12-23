# SEE UI API 与状态契约

## 尺寸与样式
| 档 | 框高 | 圆角 | 图标 | 标签字号 |
|---|---|---|---|---|
| small | 26 | 4 | 16 | 11 |
| medium | 32 | 6 | 20 | 12 |
| large | 42 | 8 | 24 | 13 |

演示页顶部导航的样式/尺寸/主题均为全局变量：样式只改组件本身（页面框架固定一份不随样式变，仅演示框底随白阴影变灰），尺寸改各组件 `data-size`（不重渲染）；宿主页面按上下文选档（常规中 32、弹框小 26、首页面大 42）。
样式（不是环境）：灰底、描边（字段 `.white`，白底+浅边框）、白阴影（`.white-shadow`，纯白无描边、移入阴影加深）。切换样式只改变组件外观，页面背景/外框不随之变化。
第一页主字段用 large 白阴影。
尺寸档公式（v4.15.56）：基准小号 26，公比 `r=10^0.1≈1.259`（≈`2^(1/3)`，
视觉等比步进），每档从基准算 `26×r^n` 取最近偶数（尽量不取单数）：
26 / 32.7→32 / 41.2→42；不逐档连乘取整（32×r=40.3 会漂回 40）。
大号图标 24、字号 15、圆角 8 不变，图标上下距 (42−24)/2=9。
边距单源（v4.15.78 用户定版）：无图标文字距左、左图标距左、右图标
（密码眼/日期历/清除/时间开关）距右、步进距右、前后缀距边恒同
`--m=--pad`（小8/中10/大12），不再文字12/图标8两套，右侧小图标
不得比文字更靠边；拖动区宽=边距+图标+8（小32/中38/大44）。

## 选用规则（什么时候用什么，v4.15.63 用户定版）
同类控件一种形式，不按页面各写各的；拿不准先查本表，表里没有先补库再调用。

### 输入分类：按逻辑匹配，不随便匹配（v4.15.71）
先定数据与操作，再定外观。基础槽位只有
`[图标把手?] 输入 [步进?] [选项?]`，旁侧常用值下拉在框外；
`.field` 是唯一规范输入组合，`.addon` 仅旧宿主兼容别名，
共用同一 CSS 变量/状态与同一 JS 数值模型、步进、拖动、单位菜单，
禁止再写第二套输入组或把通用逻辑复制进页面。

| 逻辑 | 无图标 | 带图标 | 什么时候用 |
|---|---|---|---|
| 纯输入 | `text` | `icon-text` | 文本/自由值，无步进无选项；图标只表语义、不拖 |
| 数字步进 | `number`（旧 `plain`=百分比） | `icon-number`（旧 `icon`=百分比） | 基础式图标+数字；数值可输、可上下步进，图标=拖把手。W/H 字母图标与 160% 同拖拽逻辑；百分比 `percent/icon-percent` 是图标+数字第三形式（纯数字/带选项/百分比贴数字）；有单位一类（% 毫米 px ′ 等）调用同一贴单位逻辑，只换 unit |
| 带选项 | `plain-unit` | `unit` | 一个可选项（多为单位），输入｜步进｜选项，选项最右 |
| 双选项 | `double` | `icon-double` | 两个独立选项（前选类别、后选单位），各自逻辑不混 |
| 旁单列下拉选常用值 | `preset` | `icon-preset` | 框外单列菜单选常用/默认值，选中只填回输入框，不换单位 |

常用形式由基础组合拼出，不另起逻辑：滑杆=数字步进+滑杆槽位，
首页面型=带选项+粗数字，标签拖=标签把手+数字步进/带选项，
宽高=两个数字步进连体，边距=数字步进成组，范围=两个纯/数字输入，
金额=前置符号+纯输入，区号=前置选项+纯输入，整框下拉=只有选项槽位。
本质逻辑匹配（调用前依次判，不看外观像不像）：
1. 数据是什么：文本→纯输入；数字→数字步进；从选项里选→带选项/整框下拉；
   选一个常用值填回→旁单列下拉（选的是值，不是单位）。
2. 数字带不带单位：无单位→默认基础型只调数字；单单位不可选
   （% 毫米 px ′）→贴单位同一类只换 unit；单位可选→带选项，选项最右；
   两个独立选项→双选项，各自逻辑不混。
3. 怎么调：图标能拖→图标是拖把手；标签能拖→标签拖；只需步进→无图标；
   连续范围→滑杆槽位。图标只表语义不拖时不冒充把手。
4. 常用形式只是组合：W/H=字母图标+数字，160%=拖图标+数字+贴单位%，
   滑杆/首页面型/宽高/边距/范围/区号都按上面三步拆回基础槽位调用。
默认基础型是无单位只调数字：`number` 无图标、`icon-number` 带图标各一，
`fieldHTML` 不给 type 时默认 `icon-number`。找不到对应槽位/逻辑时先补库核心，再由页面调用。
一页避免多份重复：同形式只摆一份样板，尺寸/样式靠全局切换看，
不按小/中/大或灰底/描边/白阴影复制；常用形式只引用基础分类，
不在同一页再列一份；内嵌库一页只一份 CSS+一份 JS。

### 单位：只有可选择才放最后面
| 情况 | 用什么 | 样子 |
|---|---|---|
| 单单位、不可选（% ′ px 毫米 pt 等） | `data-attached-unit` 贴数字 | `100%` `24.2′` `500毫米`，单位紧贴数字，**禁止** `.post` 靠右放 |
| 单位可选择（mm/cm/pt、%/mm/px、长度单位组） | 单位盒 `.unit-box` 或单位下拉 `.addon-select` | 输入｜步进｜单位，单位恒最右；两式同形：默认透明底+左侧竖分割线（1px、高=单位字号×90%），单位与下拉箭头间隙 8（图标间距规范，按当前选中单位收宽、不按最长选项留空），左内距 10/右内距 8（大号 12/10）；hover/聚焦整块灰底圆角、分割线消失，盒上/下/右等距内缩 3/4/5 不压框边。箭头随内框档：小 8×16/中 10×20/大 10×20（大号外框 42 内缩 5 后单位内框高 32=中号高，用中号箭头，不用大号 12×24） |
| 比例 | `data-ratio` 合一 | `1.25:1`，拖/步进只调前数 |
| 无单位纯数值 | 普通数字框 | 步进在数值右侧（hover 显示） |

### 档位：按上下文，不按喜好
| 档 | 高 | 什么时候用 |
|---|---|---|
| small | 26 | 弹框/面板内全部控件（设备、版面、文字细节、信息密度）；表格内控件；次要操作 |
| medium | 32 | 页面常规控件；设备选择下拉（当前/终端/版面预设同为中号）；工具栏 |
| large | 42 | 页面主数值字段（第一页视角/距离/高度、CPS/层级比例）；一页只给主操作 |
| 徽标 small/medium/large/xlarge | 16/20/26/32 | 辅助信息 small 16（10px 字、内距 4、不加粗）；中 20 默认；大/特大只给标题级标注。徽标恒比同名输入框矮一截 |

### 形态与样式
| 选择 | 规则 |
|---|---|
| 样式 灰底/描边/白阴影 | 灰底=默认（灰页/弹框内）；描边 `.white`=白底页面需框线分清时；白阴影 `.white-shadow`=灰底页面上的主字段（第一页三字段）。同组同一样式，不混搭 |
| 徽标形态 | 胶囊（999px）=默认状态/标签；圆角边 2px `data-shape="rounded"`=数据读数条（方框边长徽标+全屏钮） |
| 标签位置 | 桌面默认标签在框上方左对齐；标签拖 `.label-drag`=标签本身是拖把手时（距离/CPS/比例，无前置图标）；移动端标签在框内浮动，不套桌面式 |
| 前置图标 | 图标=拖把手（左右拖调值）时才放；纯装饰不放。W/H 用字母图标成对 `.wh-pair`，中间不放乘号 |
| 下拉形态 | 整框下拉 `.select-only`=选设备/字体等整项；单位下拉=只选单位、贴在数值框尾段；菜单 `.menu`=预设列表（带说明行） |
| 按钮 | 实心主=一区一个主操作；描边=次操作/预设钮；文字钮=弱操作；图标钮=操作列（红线外） |
| 表单对齐 | 弹框表单 `.form-align`：字段右边缘卡同一条线，操作钮在线外独立列；两列等宽间隔 8 |

## 颜色规范（v4.15.29）
唯一真源 `src/tokens.css`，demo「设计令牌 Tokens」页有色档图。
语义色（蓝/红/绿/黄）分档：`surface` 浅底、`container` 深一档容器、
`line/border` 描边、主色、`hover`、`active`，每档成对 `on-` 前景；
中性面分 `bg/surface/surface-muted/surface-hover` 与文字
`ink/muted/disabled-text`。新组件只取档、不发明孤立色，CSS 引用令牌。
状态层规则：**白色/纯灰中性底**移入叠 8% 黑 `--see-state-hover`
（聚焦 10% `--see-state-focus`、按下 12% `--see-state-pressed`、
拖动 16% `--see-state-dragged`；暗色叠白）；**有颜色的浅底不用
黑叠加，直接用同色系更深一档**（红浅底 hover 用
`--see-danger-container`、蓝浅底用 `--see-blue-container`），
经组件变量（如 `--see-label-drag-hover`）传入。标签拖字段
`.field.label-drag`（旧 `.addon` 别名同形，v4.15.35 几何）：标签在白输入框外、默认透明，
黑色、字号标签档+1（小 12/中 13/大 14）、400 不加粗，文字左缘与宿主
内容左缘对齐；标签文字到输入框间距=标签-字段间距（小 5
`space-xs`/中 6/大 8）；移入高亮框宽紧贴文字左右各 +1px（宽=文字宽+2），
上下与输入框一样高（v4.15.35 恢复整高，EM+2 小框看不清），
热区不变：左起文字左 1px、右到输入框左缘、高同输入框，
`ew-resize` 把手拖标签调数值；输入框无图标型（按 `data-size`
定档），步进段同白底拼整框到右缘、只按钮显隐；输入框白底
移入/聚焦保持可见（通用输入组内层透明规则不适用于本型，v4.15.33）。
本型无外框：描边/白阴影样式类（`.white`/`.white-shadow`）只属于
整框型输入组，不得加到标签拖容器；误加时容器恒透明无框
（移入/聚焦/拖动/错误同，v4.15.69），框只画在内层
输入|步进|单位段上，绝不包住标签。演示全局样式切换亦跳过本型
及其内层输入；库演示本型不带粉/蓝等色底（v4.15.70）——页面
背景是宿主的事，与组件无关，标签直接落在页面背景上。

## 间距规范（v4.15.25，等比阶梯）
唯一真源 `src/tokens.css` 的 `--see-space-*`，demo「设计令牌 Tokens」页有阶梯图。
间距与输入框尺寸档同源、同一缩放规律：**等比数列，不是等差**。
公比 `r = 10^0.1 ≈ 1.259`（尺寸档 26/32/42、图标 16/20/24 都是按此
公比整数校准的阶级），基准取小档 **4px**（`2xs`），其余每档由基准
乘公比的幂得出。**取整规则：每档整数像素，`round(4×r^n)`
四舍五入（.5 进位），一律从基准算、不逐档连乘取整**，避免取整漂移；
向下同理（`3xs = round(4÷r) = 3`）。阶梯：
`3xs 3 / 2xs 4 / xs 5 / sm 6 / md 8 / lg 10 / xl 13 / 2xl 16 / 3xl 20 / 4xl 25 / 5xl 32 / 6xl 40`。
新组件/新容器禁止随手发明 7/9/11/12/14/15 等阶梯外孤立间距，先选阶梯档再写值，
CSS 里引用令牌不写死 px（宿主镜像库形式时写同值并注明规范档）。

容器内边距规则：左右相等、上下相等，只用两值写法
`padding:var(--see-space-Y) var(--see-space-X)`，禁止四值各写各的。
分档（横向比纵向高两档，约 ×r²≈1.585；紧凑档受设备块宽度限高一档）：
紧凑容器（表头设备块、气泡、菜单内块）`sm/md`＝上下 6、左右 8；
标准容器 `md/xl`＝8/13；宽松容器 `lg/2xl`＝10/16；卡片 `2xl`＝16 四边。
与表格关系：表格单元格即容器分档——紧凑档 `2xs/md`＝4/8（比紧凑容器
纵向再收两档，行高优先），中等档 `md/xl`＝8/13（标准容器），
大档纵向 14 为行高 48 校准值（阶梯外校准例外，保留并注明）、横向 `2xl`＝16；
`--tbl-pad-block/inline` 默认值即按此引用令牌。组头设备块 `.tbl-group-name`
用紧凑容器档 6/8。设备指标列文字用 `.tbl-col-center` 光学居中起始
（见表头节），不再与块内文字左缘对齐。
v4.15.24 等差阶梯（2/4/6/8/12/16/24/32）已废弃：设备块 6/8、卡片 16、
表格紧凑 4/8 与大档横向 16 数值不变（只换令牌名）；表格中等横向 12→13
（12 不在等比阶梯上），标准容器 8/12→8/13、宽松容器 12/16→10/16。
组件内部光学校准值不属于通用间距、不进阶梯：输入框边距 `--m=--pad` 8/10/12
（随控件档，文字/图标同距）、单位盒等距内缩 3/4/5、箭头光学下移 0.5/1 等，
只在该组件内部使用，禁止拿来当容器间距。

## 状态契约（所有输入类组件共用，不得各写各的）
- 默认：样式底色；hover 只加深外框（白阴影为阴影加深），底色不变。
- 操作中（focus/拖动）：蓝框 1.5px，无外扩光圈。
- 禁用：底色不变，只文字/图标变灰，移入/点击/键盘无反应。
- 步进箭头默认隐藏（只用透明度），移入文字区或步进区本身即显示，右侧无死区。
- 单位选用见上「选用规则」：单单位紧贴数字、只有可选择单位放最后面。百分比 `%` 紧贴数字；局部改数字保留 `%`，全选重输暂时纯数字、完成自动补回。
- 单位选择开弹框菜单（不循环切换），换算保持实际量；单位盒默认透明底+左侧分割线（1px、高=单位文字字号×90%，汉字字面率≈EM的90%；field小13/中14/大15→11.7/12.6/13.5，addon小13/中13/大15→11.7/11.7/13.5，垂直居中），鼠标移入/展开/键盘聚焦才整块灰底圆角且分割线消失，移出恢复；上下右三边等距 3/4/5，三样式同此两态。右侧操作区（单位选择/单位盒/下拉箭头/图标按钮/文字按钮/时间开关/前后缀下拉）鼠标移入整块灰底圆角，展开/键盘聚焦同态，禁用无效果。
- 点击全选、再点落光标（不交替）、拖选局部、拖空松开全选、Tab 进入全选：
  `.field` 与 `.addon`（含文字细节/设备/边距/宽高对等全部输入组）共用同一套
  `setupInputSelection`，不得各写各的；宿主旧式数字框调 `SeeUI.inputSelection(el)`
  同套。数字输入一律 `text+inputmode=decimal`（`type=number` 不支持选区，
  点击只能落光标；库 init 时自动转换，min/max/step 属性保留）。
  拖动图标/标签等差调值，
  输入类锁定模式（Pointer Lock，松手光标跳回开始操作处；
  锁定隐藏系统光标，仿真把手与系统 `ew-resize` 同款细双箭头
  24×16 固定尺寸、全程不变，v4.15.17）。锁定被拒退回普通落点。
- `.field` 管数值拖动/单位，`.adv-input` 管表单文本，分工不同但共用上列状态契约与三样式
（默认灰底、`.white` 描边、`.white-shadow` 白阴影；标签输入/验证码/表格搜索同）。
输入组 `.addon`、按钮组 `.btn-group`、分裂按钮 `.btn-split` 整组同三样式（类加在组容器上，组内不逐段描边）；分页/筛选片/开关组/选人/回顶同三样式。表面组件（卡片/列表/表格/导航/弹层等）随根 `data-env="grey|white|white-shadow"` 三式：灰底无边框 / 白底+边框 / 纯白无描边+轻阴影。
按钮 `.btn.solid` 为 `.btn.primary` 别名。

## 滑杆型 Slider（`.field.slider-type`）
左拖动图标（`drag` 三横，`fieldHTML(size,'slider',…)` 原样）+百分比数值，
分割线（高=字号×90%），右滑杆（蓝填充、白旋钮、拖动气泡）。演示定版为
大号 42：图标 24、字号 15/字重 400、数值区 64、分割线高 13.5、轨道高 6、
旋钮 20、圆角 8；不得换语义图标、改档位或限宽另造一型。样式按环境选用
（白卡描边、灰底白阴影），几何不随样式变。步长/上下限读滑杆
`min/max/step`，显示小数位随 step（step=0.1 显示 `95.0%`，缺省整数）；
上下键/步进/图标拖动同 step，Shift 为 10 倍 step；填充按 min–max 比例。
宿主不得以旧 `input[type=range]` 规则覆盖轨道高/底色/边距；`.field`/`.addon`
本体 padding/border/margin/min-width 库内清零，宿主同名旧规则（如
`.field{padding:10px;border:1px}`）不得把图标推离定版左距（大号左 12、
图标 24、图标→数字 8、拖动区 44）。覆盖率这类
一位小数百分比用此型，不另写手写滑杆框。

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
按汉字「十」原粗细）；字面约占 em 框 85–90%，最小 em 16；窄字形也是注册表图标（`chevron-down-narrow` 半 EM 8×16 画布、宽恒=高/2，`stepper-up/down` 12×8），
同样只经 iconSVG 调用、描边按画布高换算四档字重；全部图标禁止手写 SVG/文字符号/写死描边。
下拉箭头半 EM 宽（用户 2026-12-23 定版，不再 10×16/12×20）：整框下拉三档随外框 8×16 / 10×20 / 12×24，大号选择框箭头 12×24 不再封顶中号；单位盒/单位下拉是框内内框，箭头随内框档（小 8×16/中 10×20/大 10×20，大号内框高 32=中号）。字面宽=框宽 87.5% 同普通图标，按含描边墨迹算（16 档墨迹 7/8、24 档 10.5/12；中心线原宽 7/8 再加描边会溢出占满，用户 2026-12-23 指出，现 iconSVG 按字重等比收缩中心线保 45°，四档字重墨迹恒 87.5%，实心版无描边本就是 7/8），左右内距=宽/16，间距公式以 /16 扣除；选择框文字左距=箭头墨迹距右=输入框 `--pad`（8/10/12，左右一致）、文字→箭头距 4，大号即左12/距4/右12。文字+箭头按钮（更多操作类）同此规范（1px 边框内距各扣 1，大号左内距11、右内距10.25）；分裂按钮大号箭头同 12×24，表头/组头 12 高箭头宽 6。箭头墨迹重心光学下移（用户 2026-12-23）：8×16 画布内中心线 y 6.5–10、中心 8.25（收缩绕此中心），在画布中心 8 下 0.25 单位（大号 12×24 约下移 1.1px、中号 0.9px、小号 0.75px），实心版中心 8.3 与线框对齐；只改注册表字形一处，全库调用同步。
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
  组头设备信息（v4.15.14，排版 v4.15.21）：无圆点两行——第一行
  `.tbl-group-model` 写型号（预设名，自定义写「自定义」）+ `.tbl-group-tag`
  线形小标签（当前设备/终端设备，描边随组色）跟在型号后，
  `.tbl-group-meta` 第二行写分辨率|尺寸（分隔线 `.tbl-group-sep` 代逗号：
  1px 竖线、高=该行文字 0.8em、距左右文字各 4px，如 `2880×1800|13.3″`，
  终端 `…|基准`，不加「逻辑分辨率」标题），
  两行排布不挤压列宽，型号过长省略、完整信息放 `title`；数据由宿主取现有设备参数实时同步。
  两行整块可点击选择（v4.15.22，v4.15.43 扩到两行）：`.tbl-group-pick` 按钮包
  型号+小标签+第二行 meta，`.tbl-group-chev` 下拉箭头在热区右侧垂直居中两行
  （图标走 `iconSVG('chevron-down-narrow')`），
  悬停/展开（`aria-expanded="true"`）两行同时灰底 pill（同 `.th-btn`）、箭头翻转，键盘聚焦
  同组色描边；点击弹框选设备，弹框内容与选择逻辑由宿主承接（复用
  现有设备面板/预设列表），库只给入口形式。组内第一列加
  组头块 `grid-column:span 2` 占满本组两整列、左右边压两列
  外边，禁止 `margin-left` 内缩（v4.15.23，实查块只占一列多）；
  块内内边距按间距规范紧凑容器档上下 6 左右 8（左右相等上下相等）。
  指标列（物理字高/CSS 字号/实际字号，印刷 pt 同列）列宽统一
  `--see-tbl-metric-col` 88px（v4.15.27 定三列一致，v4.15.32 改 96，
  v4.15.33 用户 96 仍太宽改 88），首列不另加宽；设备块跨两列 = 88×2+列距 4 = 180，
  含实际字号跨三列 = 88×3+4×2 = 272。指标列列名与数值同加
  `.tbl-col-center`（v4.15.26，v4.15.33 起始调回 2em）：数据左对齐，起始位=列宽一半再
  往左移 2em（自身文字大小），88 列宽、数值 12px 时起始
  44−24=20，视觉上像居中；列名/数值字号不同
  时宿主在表容器设 `--tbl-col-em` 为数据字号统一基准，同起始。
- 真尺寸预览 `.true-preview`（`.true-preview-badge` 标注 / `.true-preview-view` 格内滚动 /
  `.true-preview-inner` 内容）：字号=真实 px 不缩小不封顶，超出只在格内滚动，
  整块（徽标+视窗）高封顶当前设备分辨率高的 1/2（v4.15.51，÷3 太低改 ÷2）：
  `max-height:calc(var(--true-device-height,100vh)/2)`，宿主把设备
  分辨率高（CSS px，如逻辑分辨率高÷DPR，取不到用 `screen.height`）
  设到 `--true-device-height`，改设备参数时同步更新，封顶自动跟随；
  `.size-box` 参照方块边长由宿主设为真实字号。
  全屏预览（v4.15.52）：徽标行 `.true-preview-head`（徽标 +
  `.true-preview-full-btn` 全屏钮，maximize 图标）旁加
  `data-true-full`，`SeeUI.init` 自动绑定，点击克隆
  `.true-preview-inner` 进 `.true-fullscreen` 覆盖层真全屏查看
  （被拒 fixed 铺满兜底），Esc/退出钮关闭、焦点还给全屏钮；
  也可直接调 `SeeUI.trueFullscreen(节点或HTML,{title,emOff,returnFocus})`。
  徽标 `.badge` 四档（v4.15.55 用户定高）：`data-size="small|large|xlarge"`，
  默认中号；高 小16/中20/大26/特大32、字号 10/11/12/13
  （小号字号 v4.15.57 试 12 后 v4.15.59 用户定 10——辅助信息；
  左右内距同步收窄 5→4，间距阶梯一档）、
  左右内距 4/6/8/10、字重恒 400 不加粗。小号 16 比小号输入框 26 矮 10。
  两种形态（v4.15.58）：默认圆边胶囊（999px）；`data-shape="rounded"`
  圆角边（2px），四档通用。真尺寸徽标与全屏钮调用圆角边 2px。
  基准视觉等比：步进 10^0.1≈1.259（2^(1/3)≈1.260 同），从 16 逐档
  乘步进取整得 16/20/25/32；用户定大号 26（比公式 25 高 1），
  按用户值落地，差异注明于此。
  真尺寸徽标与全屏钮同小号 16 高/10px/400、左右内距 4。
  内容四周 3px 内边距不可省——方块贴滚动视窗角会被视窗圆角裁掉角。
  预览列左内缩 2em（`.tbl-col-inset`，v4.15.35）：表头与数据格同加，
  格内以 `calc(2em - 3px)` 抵防裁内边距，方框起始恰 2em 与表头对齐。
  视窗高随内容：装得下横竖都不出滚动条，超 1/2 才封顶格内滚动；
  `.em-text` 底部 .25em 是拉丁下伸部（p 等）墨迹空间，不可省，
  否则墨迹撑高可滚动区、装得下也出竖滚动条。
- 预览控制 `.preview-controls`（v4.15.38，v4.15.39 改小按钮+弹框，
  v4.15.40 两钮小号线框、无下拉箭头，v4.15.41 列末尾顺序与去框，
  v4.15.42 示例文字确定后生效、开关间距 4px、弹框内不加粗）：
  列末尾顺序先预览字框开关，再「字体设置」，再「预览文字设置」，
  两钮在列最右侧；两钮为小号线框按钮（`.btn.outline`，不是下拉
  选项卡样式），点开 `.pop.preview-pop` 弹框在里面调整；预览字框为
  无外框带开关按钮 `.switch-btn`（类似网页切换中英文：只留文字+
  开关轨道、文字与开关间距 4px、无框无底、整钮可点、`.on`+`role="switch"`/
  `aria-checked` 表状态，关时宿主加 `.em-off` 只隐预览字框），
  不常驻下拉/输入框占地；字体/字重下拉（小号 `.addon.select-only`
  整行宽，系统常用中文字体、字重 400/500/700/900）、示例文字输入
  （小号 `.addon`，默认「示例」，输入不实时生效，点弹框内「确定」
  按钮 `.preview-pop-actions` 或 Enter 后才变，点外部/Esc 放弃草稿）；
  弹框行标签与库框内文字恒 400 不加粗；点外部/Esc 关闭，弹框右对齐按钮。
  宿主把选中
  字体/字重经 `--preview-font`/`--preview-weight` 传给 `.em-text`，
  示例文字确定后以 `SeeUI.emTextHTML(新文字)` 重渲染所有预览行，
  EM 框按新文字逐字/整词生成。字阶页表头右侧即此形式。
- EM 框 `.em-text`：方块字（汉字/假名/谚文）逐字 `.em-ch` 1em×1em 方框；
  拉丁等非方块字整词一个 `.em-word` 长框（高 1em、宽=自然宽度、自然字距），
  空格 `.em-space` 自然宽。描边恒定 0.5px、10% 黑，相邻框共用边只画一条；
  `SeeUI.emTextHTML(text)` 通用分词生成单元，宿主只给 `.em-text` 设真实字号。
  字形居中校正（v4.15.60）：字体 hhea 度量使基线偏低（现代 CJK 约
  .93em，表意字框基准 .88em），大字墨迹偏下溢出框；`SeeUI.emAlign(el)`
  按容器计算字体实测偏移写入 `--em-shift`，整行字形平移、框反向抵消
  留在原位（拉丁同行同移，纯拉丁不校正）。init 自动处理已有
  `.em-text`；宿主动态换字体/文字后重调 `emAlign`，
  `SeeUI.emShift(fontFamily,weight)` 可单独取偏移量（em 单位）。
- 标签拖拽数值输入 `.addon .drag-label`（v4.15.15）：无图标，标签
  文字本身就是拖拽把手——移到标题文字上光标变 `ew-resize`，
  按住左右拖等差调值（同前置图标拖动一套，移入/拖动中标签
  变蓝、底色不变；只读/禁用无把手光标）。输入类锁定模式：
  松手跳回按下处，仿真把手系统同款 24×16 固定尺寸不变
  （v4.15.17）。标签距左按档位
  8/10/12（=--pad）、后隔 8px 接输入文字。写法
  `<span class="addon" data-size="small"><span class="drag-label" data-drag-step="1">距离</span><input class="adv-input" data-attached-unit="毫米" value="500毫米" step="10"></span>`：
  单位贴数字、直接输入/步进/上下键照常，`data-drag-step` 定
  1px 步长（缺省取 `step`）。标签拖字段 `.addon.label-drag`
  三档同形（小 26/中 32/大 40，标签 12/13/14、间距 5/6/8），
  大号可配贴数字单位或比例式（演示「视角 24.2′/比例 1.25:1」），
  字阶页顶部 CPS视角/层级比例即大号此式、无前置图标。
- 输入组前置图标拖动 `.addon .pre[data-drag]`：与 `.field .drag` 同套等差拖动
  （输入类锁定模式，松手跳回按下处、仿真把手系统同款固定尺寸），1px = 一个 `step`
  （`data-drag-step` 可覆盖），钳 min/max，派发 input/change。图标用语义图标
  （距离 `length`、视角 `angle`、比例 `percent`、宽高 `w/h`），中号 20px。
- 通用拖动 `SeeUI.dragValue(handle,{field,value,step,map,apply,disabled,onStart,onEnd})`：
  图形把手专用，普通指针捕获 + 系统 `ew-resize` 光标全程可见，
  不锁定、不自绘光标，松手停实际落点（与输入类分两模式，
  v4.15.17）。默认线性等差
  1px=一个 `step`，起步先落步长格点再滑动（385.899 先变 386
  再左右滑，不带小数走，v4.15.45；图标拖/标签拖同规则，
  `map` 自定义映射不取整）；`map(dx,v0)=>v` 普通增量映射（如按图上
  比例尺换算长度）。旧 `lockLimit` 入参兼容忽略。返回解绑函数。
- 连体宽高 `.wh-pair`（Dimensions）：W/H 两 `.field` 间隔 8px，
  中间一小块同色底（`--wh-link-bg`，默认同输入框灰底）连起来，
  无外框、无凹口造型。
  `data-wh-pair="locked"`+`.locked` 锁死版（无按钮、不可解锁，
  改一值另一按比例联动）；`data-wh-pair="toggle"` 带 `.wh-lock`
  按钮可锁定/解锁（未锁分离，锁定小块连接+蓝色锁定态，图标库
  lock/unlock）。比例聚焦/按下时按当前 W/H 捕获。
- 表单对齐 `.form-align`（v4.15.61，用户红线）：弹框等纵向表单
  字段区右边缘卡同一条线——单列框、两列框第二列、带单位框外层
  都加 `.fa-field`（宽 = 100% − 操作钮 26 − 间隔 8）；线外右侧
  为操作区，字段+操作钮一行用 `.fa-row`、钮 `.fa-op`；无操作钮
  的行也留空操作区，不拉满。W/H 两列等宽、中间不放乘号 ×。
- 边距 `.margin-input`（MarginInput，Figma 式，v4.15.53）：收起
  左右/上下两框（图标 margin-horizontal/vertical，改左右同步
  左=右、改上下同步上=下），右侧联动钮（margin-all）展开
  左/上/右/下四框逐边改、展开态钮蓝底，收起右=左、下=上。
  `SeeUI.marginHTML(size,{left,top,right,bottom},{min,max,step,label})`
  生成标记，`init` 自动绑定 `[data-margin-input]`；宿主听 root
  的 `input`/`change`（`detail={left,top,right,bottom}`）或读
  `data-left/top/right/bottom`。
- 输入十式 `fieldHTML(size,type,value,variant)`：无图标
  `text/plain/plain-unit/double/preset` 与带图标
  `icon-text/icon/unit/icon-double/icon-preset`（分类见上）。
  带选项/双选项同尾段 输入|步进|选项，单位 %/mm/px 点开弹框选、
  切换保持实际量；旁下拉 `.field-with-preset` 选项写
  `data-presets` JSON `[{value,label,desc}]`，单列菜单选中填回
  输入框并派发 input/change。
- 输入组合单位盒 `.field .unit-box`（旧 `.addon` 别名同形）：同首页面型单位盒（默认透明底+
  左侧分割线，移入/展开/聚焦整块灰底圆角、分割线消失；上/下/右
  等距小3/中4/大5、窄箭头随档半 EM）。按钮写
  `data-unit="当前值"` 与 `data-unit-groups` 分组 JSON，选项
  `{value,label,face,factor,step,decimals}`，`factor`=折合基准单位倍数；
  切换按 factor 换算数值保持实际量不变、同步 step/min/max 与按钮
  `data-unit/data-factor`，派发 input/change 与 `see-unit-change`
  （detail `{from,to,value}`）。菜单分组标题不可点、键盘可达、传送
  body 不被祖先裁切；无 factor 只换标签。宿主读实际量：
  `value × data-factor`（基准单位）。选项可带 `dragStep`（拖动
  1px 增量），切换单位时同步到拖动把手 `data-drag-step`。
- 长度单位步进规则 `SeeUI.lengthUnitGroups`（v4.15.44）：距离类
  单位表（公制毫米/厘米/米/千米 + 英制英寸/英尺/码/英里，不含
  点 pt/皮卡 pc），可直接 `data-unit-groups=JSON.stringify(...)`。
  拖动等差，1px 增量随单位变大而变小：毫米 1、厘米 0.1、米 0.001、
  千米 0.000001、英寸 0.05、英尺 0.005、码 0.001、英里 0.000001
  （各单位 1px≈1mm 实际量手感均匀，数字变化毫米明显、厘米慢、
  千米更慢）；步进键/上下键 `step` = 10px 拖动量
  （10/1/0.01/0.00001/0.5/0.05/0.01/0.00001）；显示精度 decimals
  0/1/1/4/2/2/2/4（米 1 位如 0.5m，拖动中显千分位保顺滑；
  千米/英里常用距离下 1 位会变 0.0 故 4 位）。标签拖字段可与单位
  盒组合（`.addon.label-drag` 内 输入|步进|单位盒 白框拼整框，
  步进紧贴数值、单位恒最右，同首页面型顺序 v4.15.45 纠正，
  无图标），字阶页设备块距离行即此形式。物理字高单位随距离单位制式联动
  `SeeUI.physHeightUnit(value)`（v4.15.47 用户纠正，不是与距离同
  单位）：距离选公制（毫米/厘米/米/千米）物理字高用 mm，选英制
  （英寸/英尺/码/英里）用 pt（1pt=25.4/72mm）；返回 `{face,perMm}`，
  物理字高 mm 数 × perMm 即显示值。
- 菜单项 `.menu .menu-item`（名称左 + `.menu-val` 值右）+ 分组标题 `.menu-lab`
  选项左距红线：选项文字距菜单左缘=`--pad`（小8/中10/大12，
  与字段文字左线对齐）；select/unit 菜单 data-size 承接档位，
  通用菜单默认 12。选项箭头与数字/单位间距 8（图标间距规范）。
  + 长菜单滚动 `.menu-scroll`：选中 `.on` 蓝字浅蓝底、悬停灰底，浅色整块。
  预设项可带介绍行 `.menu-main`：值为主行在前，`.menu-sub` 11px
  小字介绍在下说明这个值对应什么，不把值放右侧（v4.15.50 纠正，
  字阶页 CPS 四档覆盖率预设即此式）；无值时
  `aria-disabled="true"` 置灰不可点。

- 表格体系（v4.14.0，对照表 docs/TABLE-SYSTEM.md）：`.tbl` 尺寸三档
  `data-size="small|medium|large"`（紧凑/中等默认/大，内边距 4·8/8·13/14·16、
  字号 12/13/14、行高约 26/36/48，与控件三档 26/32/42 协调；
  表内字号统一——列名/数值/标签同档同字号，表头不再小一号
  （v4.15.34）；字阶表用紧凑档整表 12px（预览真尺寸除外），
  组头型号/标签/分辨率、表头下拉 12px，真尺寸徽标小号 16 高/10px（v4.15.55）；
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

- 带标签开关行 `.switch-row`（标签+`.switch`，整行可点）；文字提示
  `.info-tip`（无图标，文字本身触发，悬停停留 500ms 主流延迟后显
  `.tb` 介绍、移出即隐，键盘聚焦立即显；`.info-tip.wide` 长介绍 262px，
  可与 `.drag-label` 同元素兼拖动把手，光标仍 `ew-resize`，
  v4.15.48）；底部横滚动条 `.xbar/.xbar-thumb`；浮动工具条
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
