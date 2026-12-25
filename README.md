# SEE UI 组件库 v4.15.101

商用版结构：**单一真源**，演示与发布文件全部由构建脚本生成，禁止手改生成物。
演示站为成熟文档布局：一组件一页（何时使用/代码演示/API/无障碍/上下页），左目录、右本页目录，顶栏全局样式/尺寸/主题（样式只改组件本身，页面框架固定）。

## 目录
- `src/tokens.css` — 设计令牌（颜色/尺寸/层级唯一真源，改样式先改这里）
- `src/see-ui.css` — 组件样式，`@scope (.see-ui)` 内生效，不污染宿主
- `src/see-ui.js` — 核心行为（图标/字段/选择/拖动），宿主只引这个
- `src/mobile-tokens.css` / `src/see-mobile.css` / `src/see-mobile.js` — **移动端独立组件库**（自己的令牌 `--sm-*`、作用域 `.see-mobile`、命名空间 `SeeMobile`；从零按 Material Design 3 移动规范做，不参照桌面端组件、无变换层；与桌面只共享品牌蓝/字体/图标）
- `src/demo.js` / `src/demo.css` — 演示页专用脚本与样式（文档布局/工具条/搜索），宿主不要引入
- `demo/body.html` — 演示页标记源；`demo/index.html` 由构建生成
- `dist/` — 发布文件（构建生成）：`see-ui.css`（令牌+组件合并）、`see-ui-compat.css`（旧浏览器降级版）、`see-ui.js`、`see-mobile.css`、`see-mobile.js`、`demo-single.html` 单文件预览
- `tests/run.mjs` — 自动测试；`docs/API.md` — 用法与状态契约；`CHANGELOG.md` — 版本记录

## 宿主用法
```html
<link rel="stylesheet" href="dist/see-ui.css">
<div class="see-ui"> …组件… </div>
<script src="dist/see-ui.js"></script>
```
换肤：覆盖任意 `--see-*` 令牌变量即可，不改组件 CSS。
暗色：在 `.see-ui` 上加 `data-theme="dark"`；`data-theme="auto"` 跟随系统；默认浅色不自动变。
动态字段：新增后 `SeeUI.init(root)` 绑定，移除 DOM 前 `SeeUI.destroy(root)` 解绑全部监听（可重新 init）。

移动端宿主用法（与桌面端互不依赖，可只引移动端）：
```html
<link rel="stylesheet" href="dist/see-mobile.css">
<div class="see-mobile"> …移动组件（.m-*）… </div>
<script src="dist/see-mobile.js"></script>
```
换肤覆盖 `--sm-*`；暗色在 `.see-mobile` 上加 `data-theme="dark|auto"`；
动态组件 `SeeMobile.init(root)` / `SeeMobile.destroy(root)`。

## 开发
```bash
npm run build   # 重新生成 demo 与 dist
npm test        # 构建 + 自动测试（几何/令牌/对比度/完整性）
```
改任何东西只改 `src/` 或 `demo/body.html`，然后跑 `npm test`。旧副本（input-kit、see-library-src 等）已弃用，见 AUDIT.md。

动态新增字段后调用 `SeeUI.init(root)` 绑定行为（幂等，可重复调用）；静态页面 DOM 就绪后自动初始化。

浏览器：现代版需 `@scope`、`:has()`、`color-mix()`（Chrome/Edge ≥118、Safari ≥17.4、Firefox ≥128）。
更旧浏览器用 `dist/see-ui-compat.css`（去 @scope 前缀化、color-mix 展开 rgba、:has 降级；
取舍：compat 暗色下半透明展开处为浅色 rgba，非像素等价）。
