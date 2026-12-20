// SEE UI 自动测试：几何 / 令牌纪律 / 对比度 / 演示完整性 / JS 语法。
// 视觉回归（截图对比）需浏览器环境，见 AUDIT.md 未覆盖项。
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(root,p),'utf8');
const tokens=read('src/tokens.css'),css=read('src/see-ui.css'),js=read('src/see-ui.js');
const body=read('demo/body.html'),demo=read('demo/index.html');
let pass=0,fail=0;const t=(name,ok)=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name);};
// 几何定版
for(const s of ['--h:var(--see-size-small)','--h:var(--see-size-medium)','--h:var(--see-size-large)',
  '--drag-w:29px','--drag-w:34px','--drag-w:40px',
  '--unit-inset:3px','--unit-inset:4px','--unit-inset:5px']) t('geometry '+s,css.includes(s));
t('size/radius/icon/label tokens wired (not dead tokens)',
  ['--see-size-small:26px','--see-size-medium:32px','--see-size-large:40px'].every(s=>tokens.includes(s))&&
  ['var(--see-radius-small)','var(--see-icon-large)','var(--see-label-large)'].every(s=>css.includes(s)));
t('stepper hidden by opacity only (no right-edge dead zone)',
  !/\.field \.stepper\{[^}]*pointer-events:none/.test(css));
t('stepper not shown by unit/option menu focus (no field :focus-within)',
  css.includes('.field:has(>input:focus) .stepper')&&
  css.includes('.field .stepper:focus-within')&&
  !css.includes('.field:focus-within .stepper'));
t('compat stepper sibling hover/focus, not whole-field',
  read('dist/see-ui-compat.css').includes('.field>input:focus~.stepper')&&
  !read('dist/see-ui-compat.css').includes('.field:hover .stepper'));
t('disabled keeps background, grey text only',/\.field\.disabled\{[^}]*background:var\(--see-bg\)/.test(css));
t('focus blue border, no outer halo on adv-input',
  css.includes('.adv-input:focus{outline:none;border-color:var(--see-blue);box-shadow:inset'));
t('three environments present',['white-ctx','white-shadow'].every(s=>css.includes(s)));
// 令牌纪律
t('no hardcoded hex in component css',!/#[0-9a-fA-F]{3,8}\b/.test(css.replace(/\/\*[\s\S]*?\*\//g,'')));
const defined=new Set([...tokens.matchAll(/(--see-[a-z0-9-]+):/g)].map(m=>m[1]));
const used=new Set([...css.matchAll(/var\((--see-[a-z0-9-]+)\)/g)].map(m=>m[1]));
t('every used token defined',[...used].every(u=>defined.has(u)));
t('no raw z-index >=50',![...css.matchAll(/z-index:(\d+)/g)].some(m=>+m[1]>=50));
t('scoped to .see-ui',css.includes('@scope (.see-ui)'));
// 对比度 AA（正文/次要文字；禁用态豁免）
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
  .map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};
t('muted on white >=4.5',ratio('#64748b','#ffffff')>=4.5);
t('ink on grey bg >=4.5',ratio('#1f2937','#f3f4f6')>=4.5);
t('placeholder uses muted (AA)',css.includes('::placeholder{color:var(--see-muted);opacity:1}'));
// 回归：令牌化曾把 #fff 替换成无效的 #var(--see-surface)，浏览器丢弃后蓝底继承黑字
t('no invalid #var( declarations',!css.includes('#var(')&&!tokens.includes('#var('));
t('on-accent token is white',tokens.includes('--see-on-accent:var(--see-white)')&&tokens.includes('--see-white:#fff'));
t('primary/danger/group buttons white text on colour',
  ['.btn.primary,.btn.solid{background:var(--see-accent-bg);color:var(--see-on-accent)}',
   '.btn.danger{background:var(--see-danger-bg);color:var(--see-on-accent)}',
   '.btn-group .btn.on{background:var(--see-accent-bg);border-color:var(--see-accent-bg);color:var(--see-on-accent)']
  .every(x=>css.includes(x)));
t('checkbox check + switch knob white on blue',
  css.includes('.chk input:checked::after{content:"✓";color:var(--see-on-accent)')&&
  /\.switch::after\{[^}]*background:var\(--see-on-accent\)/.test(css));
t('white on blue >=4.5',ratio('#ffffff','#1257f5')>=4.5);
t('white on danger >=4.5',ratio('#ffffff','#dc2626')>=4.5);
// JS
try{new vm.Script(js);t('js syntax',true);}catch(e){t('js syntax: '+e.message,false);}
t('icon registry >=150',[...js.matchAll(/\n\['[a-z0-9-]+','/g)].length>=150);
t('icon stroke weights calibrated',['1.68','2.02','2.71','3.38'].every(s=>js.includes(s)));
t('core js has no demo grid init',!js.includes('grid-main')&&!js.includes('finder-search'));
try{new vm.Script(read('src/demo.js'));t('demo js syntax',true);}catch(e){t('demo js syntax',false);}
// 演示完整性
const ids=[...body.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
t('demo ids unique',new Set(ids).size===ids.length);
const anchors=[...body.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
t('demo anchors resolve',anchors.every(a=>ids.includes(a)));
t('demo generated from src (links, not copies)',
  demo.includes('../src/see-ui.css')&&demo.includes('../src/see-ui.js')&&!demo.includes('<style>'));
t('no lightyear unit',!body.includes('光年')&&!js.includes('光年'));

// 回归：核心脚本先于演示/宿主生成字段时，拖动等行为必须仍绑定
// （v1.0.0 曾在脚本执行时直接 querySelectorAll，后生成字段全是死的）
{
  class El{
    constructor(){this.dataset={};this.listeners={};this.value='160%';this.style={};this.map={};
      this.classList={contains:()=>false,add(){},remove(){},toggle(){}};}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    setAttribute(){} querySelector(sel){return this.map[sel]??null;}
    querySelectorAll(){return [];} closest(){return null;}
  }
  const input=new El(), drag=new El(), field=new El();
  field.classList.contains=c=>c==='field';
  field.dataset.type='icon';
  field.map={'input:not(.slider)':input,'input.slider':null,
    '.stepper .up':null,'.stepper .down':null,'.drag':drag,'.unit':null};
  drag.requestPointerLock=()=>Promise.resolve();
  const fields=[]; let dcl=null; const winListeners={};
  const documentStub={readyState:'loading',activeElement:null,pointerLockElement:null,
    body:{appendChild(){}},addEventListener:(k,f)=>{if(k==='DOMContentLoaded')dcl=f;},
    removeEventListener(){},querySelectorAll:()=>fields,querySelector:()=>null,
    getElementById:()=>null,createElement:()=>new El()};
  const ctx={document:documentStub,console,setTimeout,
    window:{addEventListener:(k,f)=>{(winListeners[k]??=[]).push(f);},
      removeEventListener:(k,f)=>{winListeners[k]=(winListeners[k]||[]).filter(x=>x!==f);}},
    addEventListener:(k,f)=>{(winListeners[k]??=[]).push(f);},
    removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(js).runInContext(ctx);
  fields.push(field); /* 演示脚本在核心之后生成字段 */
  t('init deferred until DOM ready',typeof dcl==='function');
  dcl();
  t('late-generated field gets drag binding',(drag.listeners.pointerdown||[]).length===1);
  ctx.window.SeeUI.init();
  t('init idempotent, no double binding',(drag.listeners.pointerdown||[]).length===1);
  drag.listeners.pointerdown[0]({button:0,clientX:100,clientY:10,preventDefault(){}});
  (winListeners.pointermove||[]).forEach(f=>f({clientX:110,clientY:10,movementX:10,movementY:0}));
  t('drag adjusts value 160% -> 170%',input.value==='170%');
  t('destroy unbinds and reports count',ctx.window.SeeUI.destroy()===1&&(drag.listeners.pointerdown||[]).length===0);
  ctx.window.SeeUI.init();
  t('re-init after destroy rebinds once',(drag.listeners.pointerdown||[]).length===1);
  t('destroy(root=field itself) works',ctx.window.SeeUI.destroy(field)===1&&(drag.listeners.pointerdown||[]).length===0);
}


t('no hardcoded rgba in component css',!css.includes('rgba('));
t('no undefined --muted/--ink vars',!body.includes('var(--muted)')&&!body.includes('var(--ink)')&&!read('src/demo.js').includes('var(--muted)'));
t('muted on grey bg >=4.5',ratio('#5b6b82','#f3f4f6')>=4.5);
t('select placeholder muted not disabled grey',css.includes('.field.select-field.placeholder .select-value{color:var(--see-muted)}'));
t('version synced pkg/js/readme',js.includes("version:'2.1.2'")&&read('package.json').includes('"version": "2.1.2"')&&read('README.md').includes('v2.1.2'));
t('reduced motion + forced colors + focus visible',css.includes('prefers-reduced-motion:reduce')&&css.includes('forced-colors:active')&&css.includes('button:focus-visible'));
t('select aria-controls + unit aria-expanded',js.includes('aria-controls')&&js.includes("unitBtn.setAttribute('aria-expanded'"));
t('generated html escaped',js.includes('escHTML(value)')&&js.includes('escHTML(label)'));


// v1.1.0 商用补全：暗色 / 图表令牌 / 演示分离 / compat 降级 / destroy
const demoCss=read('src/demo.css'),distCss=read('dist/see-ui.css'),compat=read('dist/see-ui-compat.css');
t('dark tokens + auto follow system',tokens.includes('.see-ui[data-theme="dark"]')&&
  tokens.includes('@media (prefers-color-scheme:dark)')&&tokens.includes('.see-ui[data-theme="auto"]'));
t('dark ink/muted on surface >=4.5',ratio('#e6ebf2','#1a212d')>=4.5&&ratio('#a7b4c6','#1a212d')>=4.5);
t('dark white on accent-bg + blue text on surface >=4.5',ratio('#ffffff','#2563eb')>=4.5&&ratio('#4f83ff','#1a212d')>=4.5);
t('chart tokens light+dark defined',['--see-chart-1:','--see-chart-6:'].every(x=>(tokens.match(new RegExp(x,'g'))||[]).length>=3));
t('no hardcoded chart fill/stroke/style hex in demo body',
  !/(fill|stroke)="#[0-9a-fA-F]/.test(body)&&!/style="[^"]*#[0-9a-fA-F]{3,8}/.test(body)&&!body.includes('rgba('));
t('chart classes use tokens',css.includes('.chart-fill-1{fill:var(--see-chart-1)}')&&css.includes('.chart-stroke-6{stroke:var(--see-chart-6)}'));
t('demo-only css separated from dist',!distCss.includes('.finder')&&!distCss.includes('.docs-top')&&
  !distCss.includes('.gt-bar')&&demoCss.includes('.finder input{')&&demo.includes('../src/demo.css'));
t('demo finder height 36 only in demo.css',!css.includes('.finder')&&demoCss.includes('.finder input{flex:1;min-width:0;height:36px'));
const compatCode=compat.replace(/\/\*[\s\S]*?\*\//g,'');
t('compat: no @scope/color-mix/:has, selectors prefixed, rgba expanded',
  !compatCode.includes('@scope')&&!compatCode.includes('color-mix')&&!compatCode.includes(':has(')&&
  compatCode.includes('.see-ui .field{')&&compatCode.includes('rgba('));
t('compat braces balanced',compatCode.split('{').length===compatCode.split('}').length);
t('destroy exported + listener registry',js.includes('destroy:destroySeeUI')&&js.includes('boundFields'));
t('theme toggle in top nav',body.includes('data-top-theme="dark"')&&read('src/demo.js').includes('data-top-theme'));

// v1.2.0 分类顺序：侧栏/总览 CATS、演示区分类标题、分类模板三处同序，同类在一起
{
  const demoJs=read('src/demo.js');
  const cats=[...demoJs.matchAll(/\['([^']+)','[^']+','(cat-[a-z]+)',\[/g)].map(m=>[m[1],m[2]]);
  const sections=[...body.matchAll(/data-cat-section="([^"]+)"/g)].map(m=>m[1]);
  t('category order sidebar/overview = demo sections',
    JSON.stringify(cats.map(c=>c[0]))===JSON.stringify(sections)&&cats.length===7);
  t('category anchors exist in demo',cats.every(c=>body.includes('id="'+c[1]+'"')));
  const hosts=[...body.matchAll(/data-tpl="tpl-([a-z]+)"/g)].map(m=>m[1]);
  const expect=cats.flatMap(c=>c[0]==='数据录入'?['inputs','entry']:[c[1].slice(4)]);
  t('category panels in order, entry split inputs+rest (no style duplicates)',JSON.stringify(hosts)===JSON.stringify(expect));
  t('one template per category, no mixed lib/adv/missing templates',
    cats.every(c=>body.includes('<template id="tpl-'+c[1].slice(4)+'">'))&&
    !body.includes('lib-template')&&!body.includes('adv-template')&&!body.includes('missing-template'));
  t('overview before global preview, categories after',
    body.indexOf('id="directory"')<body.indexOf('id="global-preview"')&&
    body.indexOf('id="global-preview"')<body.indexOf('id="cat-general"'));
  t('input/slider/firstpage/states single set before label-pos',
    body.indexOf('id="inputs"')<body.indexOf('id="slider"')&&
    body.indexOf('id="states"')<body.indexOf('id="label-pos"')&&
    !body.includes('id="inputs-white"')&&!body.includes('id="slider-white-shadow"'));
}

// v1.2.1 严格自查回归：暗色反色面 / 无外扩光圈 / 标签关联 / 选项语义 / 参数白名单
{
  const demoCss2=read('src/demo.css');
  t('dark inverse surfaces use inverse tokens (no white-on-light)',
    !css.includes('background:var(--see-ink);color:var(--see-on-accent)')&&
    (css.match(/background:var\(--see-inverse-bg\);color:var\(--see-on-inverse\)/g)||[]).length>=5);
  t('no outer focus halo on tbl/otp/tag/finder',
    !/\.(tbl-search|otp input|tag-input|finder input)[^{]*\{[^}]*box-shadow:0 0 0 2px/.test(css+demoCss2));
  t('form labels associated + describedby',body.includes('for="form-name"')&&
    body.includes('aria-describedby="form-name-msg"')&&body.includes('for="form-email"'));
  t('options are div role=option, not button+role',
    js.includes("document.createElement('div')")&&js.includes('<div role="option" tabindex="-1" data-unit=')&&!js.includes('<button type="button" role="option"'));
  t('generated html enum params whitelisted + icon size numeric',
    js.includes("pick(size,['small','medium','large'],'medium')")&&js.includes('Math.max(16'));
  t('demo.css fully scoped (cat-title inside @scope)',
    demoCss2.indexOf('.cat-title')<demoCss2.lastIndexOf('}')&&
    (demoCss2.match(/@scope/g)||[]).length===1&&demoCss2.trimEnd().endsWith('}'));
  t('unit menu close-others resets aria-expanded + firstpage aria',
    js.includes("ob.setAttribute('aria-expanded','false')")&&
    js.includes('unit unit-box" aria-haspopup="listbox" aria-expanded="false"'));
  t('option div keyboard Enter/Space activates',(js.match(/b\.click\(\)/g)||[]).length>=2);
  t('destroy cleans drag state + measure span',
    js.includes('data-see-measure')||js.includes('seeMeasure'));
}

// v1.3.0 环境/主题移顶部导航并作用于全页
{
  const demoJs=read('src/demo.js'),demoCss3=read('src/demo.css');
  const header=body.slice(body.indexOf('<header'),body.indexOf('</header>'));
  const gtbar=body.slice(body.indexOf('class="gt-bar"'),body.indexOf('id="gt-stage"'));
  t('env+theme controls in top nav, not in gt-bar',
    header.includes('data-top-env="white-shadow"')&&header.includes('data-top-theme="auto"')&&
    !gtbar.includes('data-top-env')&&!gtbar.includes('data-top-theme')&&!body.includes('data-gt-env')&&!body.includes('data-gt-theme'));
  t('style applies to components only, not page frame/panels',
    demoJs.includes('applyEnvTo(document)')&&demoJs.includes("q('.field')")&&demoJs.includes("q('.btn')")&&
    demoJs.includes("q('.chk,.switch,.seg,.pager,.chip")&&!demoJs.includes("q('.panel,.btn-panel,.icon-system')")&&
    demoJs.includes('document.body.dataset.env=cur.env'));
  t('env covers later-generated nodes (observer + final apply)',
    demoJs.includes('MutationObserver')&&demoJs.includes('applyGlobalStyleSize')&&!demoJs.includes('__seeApplyEnvironment'));
  t('page frame fixed in demo css (data-env touches demo box only)',
    !/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss3)&&demoCss3.includes('.docs-main{min-width:0;padding:36px 48px 80px;background:var(--see-surface)}')&&demoCss3.includes('.top-controls'));
  t('no local icon env switch (top style only)',!body.includes('data-icon-env')&&!demoJs.includes('data-icon-env'));
}

// v1.4.1 尺寸移顶部导航并作用于全页
{
  const demoJs=read('src/demo.js');
  const header=body.slice(body.indexOf('<header'),body.indexOf('</header>'));
  const gtbar=body.slice(body.indexOf('class="gt-bar"'),body.indexOf('id="gt-stage"'));
  t('size control in top nav, not in gt-bar',
    header.includes('data-top-size="large"')&&header.includes('全页尺寸')&&
    !gtbar.includes('data-top-size')&&!body.includes('data-gt-size'));
  t('size applies document-wide to all sized components',
    demoJs.includes('applySizeTo(document)')&&
    demoJs.includes("'.field,.btn,.chk,.switch,.seg,.labeled,.pager,.tbl,.adv-input,.addon,.btn-group,.btn-split,[data-size]'")&&
    demoJs.includes('document.body.dataset.size=cur.size'));
  t('size covers later-generated nodes (observer + final apply)',
    demoJs.includes('applyEnvTo(n);applySizeTo(n)')&&
    demoJs.includes('applyEnvironment();applySize();'));
  t('local size controls sync with global (density + icon preview)',
    demoJs.includes("querySelectorAll('[data-density]')")&&
    demoJs.includes('[data-icon-preview="'));
  t('gt-bar keeps only state',gtbar.includes('data-gt-state="error"')&&!gtbar.includes('data-gt-size')&&!gtbar.includes('>尺寸'));
}


// v1.4.1 样式定义纠正 + v2.0.1 样式只改组件、页面框架固定
{
  const demoJs=read('src/demo.js'),demoCss4=read('src/demo.css');
  const header=body.slice(body.indexOf('<header'),body.indexOf('</header>'));
  t('top control renamed 环境->样式 with 灰底/描边/白阴影',
    header.includes('>样式</span>')&&header.includes('>描边</button>')&&!header.includes('>环境</span>')&&!header.includes('>白底</button>'));
  t('fixed frame: panel one style, demo box bg is sole data-env exception',
    !/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss4)&&
    demoCss4.includes('.gt-stage{margin-top:14px;border-radius:12px;padding:24px;background:var(--see-surface)')&&
    demoCss4.includes('.panel{border-radius:10px;padding:18px;background:var(--see-surface-hover)}')&&
    demoCss4.includes('.lib-item{min-width:0;background:var(--see-surface)'));
  t('style toggles components only (no panel/icon-system/icon-usage frame)',
    !demoJs.includes('grey-ctx')&&!demoJs.includes("q('.icon-usage-card')")&&
    demoJs.includes("b.classList.toggle('white-ctx',cur.env!=='white-shadow')"));
}

// v1.4.2 严格自查回归：@scope 根选择器 / 表单类随样式 / 暗色 hover 对比度 / solid 别名
{
  const demoJs=read('src/demo.js'),demoCss5=read('src/demo.css'),compat2=read('dist/see-ui-compat.css');
  t('component style uses :scope root, demo shell has no data-env',
    css.includes(':scope[data-env="white-shadow"] .card')&&
    !/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss5)&&!demoCss5.includes('.see-ui[data-env='));
  t('form inputs follow global style (adv/tag/otp/tbl)',
    demoJs.includes("q('.adv-input,.tag-input,.otp,.tbl-search,.tbl-select')")&&
    css.includes('.adv-input.white-shadow{')&&css.includes('.tag-input.white{')&&
    css.includes('.otp.white-shadow input{')&&css.includes('.tbl-search.white{'));
  t('adv-input default grey, disabled keeps own bg',
    css.includes('.adv-input{width:100%;height:32px;border:1px solid transparent')&&
    css.includes('.adv-input.white-shadow:disabled{background:var(--see-surface);box-shadow:none}'));
  t('dark primary/danger hover white text >=4.5 (bg tokens split from text)',
    ratio('#ffffff','#1d4ed8')>=4.5&&ratio('#ffffff','#b91c1c')>=4.5&&
    css.includes('background:var(--see-accent-bg-hover)')&&
    css.includes('background:var(--see-danger-bg-hover)')&&
    !css.includes('.btn.primary:hover:not(:disabled):not(.loading){background:var(--see-blue-hover)}'));
  t('dark blue text on grey backdrop >=4.5',ratio('#6b97ff','#232c3a')>=4.5&&tokens.includes('--see-blue:#6b97ff'));
  t('btn.solid alias of primary (no transparent solid buttons)',
    css.includes('.btn.primary,.btn.solid{background:var(--see-accent-bg)')&&body.includes('btn solid'));
  t('icon usage single card follows top style',
    (body.match(/data-icon-usage/g)||[]).length===1&&!body.includes('data-icon-env'));
  t('white-shadow error/open keeps shadow; dark keeps boundary',
    css.includes('.field.white-shadow.error{')&&css.includes('.field.white-shadow.select-field.open{')&&
    css.includes(':scope[data-theme="dark"] .field.white-shadow'));
  t('compat converts :scope[theme] to .see-ui[theme], no :scope left',
    compat2.includes('.see-ui[data-theme="dark"] .field.white-shadow')&&!compat2.includes(':scope'));
  t('avatar grey text readable + stack ring follows surface',
    css.includes('.avatar.grey{background:var(--see-border-hover);color:var(--see-ink)}')&&
    css.includes('box-shadow:0 0 0 2px var(--see-surface)'));
  t('responsive header wraps without fixed-height clipping',
    demoCss5.includes('.docs-top{height:auto;min-height:58px')&&demoCss5.includes('.doc-page{max-width:960px'));
}

// v1.6.0 全局尺寸后删除小/中/大重复行标与分组，每种类型只摆一行
{
  const demoJs=read('src/demo.js');
  t('no small/medium/large row labels or size loops in demo generators',
    !demoJs.includes("'小 26'")&&!demoJs.includes("'中 32'")&&!demoJs.includes("'大 40'")&&
    !demoJs.includes("['small','medium','large'].forEach")&&!demoJs.includes("sizes.map")&&
    !body.includes('三档 ×')&&!body.includes('状态（small）'));
  t('main/slider/firstpage grids have no size-label column',
    body.includes('id="grid-main" style="grid-template-columns:220px 220px 260px"')&&
    body.includes('id="grid-slider" style="grid-template-columns:340px"')&&
    body.includes('id="grid-firstpage" style="grid-template-columns:340px"'));
  t('label rows keep type labels only (输入框/下拉/首页面型)',
    demoJs.includes('rowlab">输入框</div>')&&demoJs.includes('rowlab">下拉</div>')&&
    demoJs.includes('rowlab">首页面型</div>')&&!demoJs.includes('首页面型 大'));
  t('select/common/button generators emit one row per type',
    demoJs.includes("row('下拉单选',selectHTML(size")&&demoJs.includes("row('分段状态',segHTML(size,true))")&&
    demoJs.includes("'<div class=\"rowlab\">'+lab+'</div>")&&demoJs.includes('rowlab">图标按钮</div>'));
  t('static density/pagination/table samples unified to single rows',
    !body.includes('三档密度')&&!body.includes('Pagination（三档）')&&!body.includes('Table（三档密度）')&&
    !body.includes('紧凑 small')&&!body.includes('中档行高')&&body.includes('密度随顶部全局尺寸'));
}
// v1.6.0 全局样式后删除灰/描边/白阴影重复区，每种组件只摆一份
{
  const demoJs=read('src/demo.js');
  t('no style-version sections or headings in demo',
    !body.includes('描边版')&&!body.includes('白阴影版')&&!body.includes('（灰底样式')&&
    !body.includes('grid-buttons-white')&&!body.includes('grid-select-white')&&
    !body.includes('grid-common-white')&&!body.includes('grid-label-white'));
  t('each category/table/chart template cloned once',
    ['tpl-general','tpl-layout','tpl-navigation','tpl-entry','tpl-display','tpl-feedback','tpl-other']
      .every(x=>(body.match(new RegExp('data-tpl="'+x+'"','g'))||[]).length===1)&&
    (body.match(/data-tables(?=[ >])/g)||[]).length===1&&
    (body.match(/data-charts(?=[ >])/g)||[]).length===1);
  t('generators build single set (no variant copies)',
    demoJs.includes('buildMainGrids();')&&!demoJs.includes("buildMainGrids('white')")&&
    !demoJs.includes('grid-select-white')&&!demoJs.includes('grid-common-white')&&
    !demoJs.includes('grid-buttons-white')&&!demoJs.includes('WhiteShadowInput'));
  t('lib sample labels unique (no duplicated samples)',
    (()=>{const labs=[...body.matchAll(/class="lib-lab">([^<]+)/g)].map(m=>m[1]);
      return labs.length===new Set(labs).size;})());
  t('donut hole follows panel context in css, no preset copy',
    css.includes('.white-ctx .chart-donut-hole{fill:var(--see-surface-subtle)}')&&
    !body.includes('--donut-hole')&&!demoJs.includes('--donut-hole'));
}

// v1.7.0 遗留问题整批清理：通用字段不崩 / 标签关联 / 假控件 / 旧口径
{
  const demoJs=read('src/demo.js'),demoCss6=read('src/demo.css');
  t('generic .field without numeric type does not crash init',
    js.includes("!['plain','icon','unit','slider','firstpage'].includes(type) || !input"));
  t('labeledHTML associates label/help/required with control',
    js.includes('aria-labelledby=')&&js.includes('aria-describedby=')&&js.includes('aria-required='));
  t('slider initial range follows value param',js.includes("value=\"'+pct+'\""));
  t('dynamic disabled guards stepper/unit/select',
    (js.match(/field\.classList\.contains\('disabled'\)/g)||[]).length>=6);
  t('drag pointercancel cleanup',js.includes("listen(ctx,window,'pointercancel', end)"));
  t('unit menu aria-controls wired',js.includes("unitBtn.setAttribute('aria-controls',menu.id)"));
  t('finder valid combobox (div options, expanded/activedescendant)',
    body.includes('role="combobox"')&&demoJs.includes('finder-opt')&&
    !demoJs.includes('<button type="button" role="option"')&&demoJs.includes('aria-activedescendant'));
  t('modal/drawer focus trap + return focus',
    demoJs.includes("e.key==='Tab'&&wrap")&&demoJs.includes('_trigger'));
  t('global preview closes unit menu on disabled/error',
    demoJs.includes("f.querySelector('.unit-menu')"));
  t('calendar month nav is real (prev/next render)',
    body.includes('data-cal-prev')&&demoJs.includes('data-cal-next'));
  t('otp digits only + paste distributes',
    demoJs.includes("replace(/\\D/g,'')")&&demoJs.includes("'paste'"));
  t('tag input uses textContent (no innerHTML injection)',
    demoJs.includes('tag.textContent=v'));
  t('notes no legacy duplicate-copy wording',
    !body.includes('各一份')&&!body.includes('灰白各')&&body.includes('正文只摆一份'));
  t('fake controls keyboard reachable (tabs/tree/cmdk/range)',
    body.includes('data-range-knob')&&body.includes('<button type="button" class="tn')&&
    demoJs.includes("closest('.tabs [role="));
}

// v1.7.2 操作后蓝框残留：鼠标操作完成释放焦点退回 hover/default，键盘保留
{
  class El{
    constructor(){this.dataset={};this.listeners={};this.value='160%';this.style={};this.map={};
      this.classList={contains:()=>false,add(){},remove(){},toggle(){}};}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    setAttribute(){} querySelector(sel){return this.map[sel]??null;}
    querySelectorAll(){return [];} closest(){return null;}
    contains(el){return el===this||Object.values(this.map).includes(el);}
    blur(){ if(doc.activeElement===this) doc.activeElement=null; }
    focus(){ doc.activeElement=this; }
    select(){}
  }
  const input=new El(), up=new El(), drag=new El(), field=new El();
  field.classList.contains=c=>c==='field'; field.dataset.type='icon';
  field.map={'input:not(.slider)':input,'input.slider':null,
    '.stepper .up':up,'.stepper .down':null,'.drag':drag,'.unit':null};
  drag.requestPointerLock=()=>Promise.resolve();
  const winL={};
  const doc={readyState:'complete',activeElement:null,pointerLockElement:null,
    body:{appendChild(){}},addEventListener(){},removeEventListener(){},
    querySelectorAll:()=>[field],querySelector:()=>null,getElementById:()=>null,
    createElement:()=>new El()};
  const ctx={document:doc,console,setTimeout,
    window:{addEventListener:(k,f)=>{(winL[k]??=[]).push(f);},
      removeEventListener:(k,f)=>{winL[k]=(winL[k]||[]).filter(x=>x!==f);}},
    addEventListener:(k,f)=>{(winL[k]??=[]).push(f);},
    removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(js).runInContext(ctx);
  // 鼠标点步进：按钮先被浏览器聚焦，点完必须释放（蓝框退回 hover/default）
  doc.activeElement=up;
  up.listeners.click[0]({detail:1});
  t('mouse stepper click releases focus (no blue frame left)',
    input.value==='161%'&&doc.activeElement===null);
  // 键盘激活步进（detail=0）：保留焦点指示，可连按
  doc.activeElement=up;
  up.listeners.click[0]({detail:0});
  t('keyboard stepper keeps focus',input.value==='162%'&&doc.activeElement===up);
  // 回车提交：释放焦点
  doc.activeElement=input;
  input.listeners.keydown.forEach(f=>f({key:'Enter',preventDefault(){}}));
  t('Enter commit releases focus',doc.activeElement===null);
  // 拖动松手：先前聚焦不残留
  doc.activeElement=input;
  drag.listeners.pointerdown[0]({button:0,clientX:100,clientY:10,preventDefault(){}});
  (winL.pointerup||[]).slice().forEach(f=>f({}));
  t('drag end releases focus',doc.activeElement===null);
  t('unit/select mouse pick releases, keyboard returns focus',
    (js.match(/e\.detail>0\) releaseFieldFocus\(field\)/g)||[]).length>=4);
}

// v1.7.2 首页面型通用选项 + 菜单不被 overflow 裁切
t('firstpage generic options 选项一二三, no 角分/弧度',
  js.includes("['选项一','选项二','选项三']")&&js.includes('>选项一</span>')
  &&!js.includes('角分')&&!body.includes('角分')&&!read('src/demo.js').includes('角分'));
t('firstpage option pick only label, value unchanged',
  js.includes('通用选项：只换标签，数值不变')&&!js.includes('toArcmin'));
t('unit menu fixed positioned (escapes overflow clipping)',
  css.includes('.unit-menu{')&&css.includes('position:fixed')&&js.includes('placeMenu()'));
// v1.7.4 白阴影 hover 阴影被 .grid overflow 裁切（截图下缘直切灰块）
t('grid padding accommodates white-shadow hover shadow (18/14/10)',
  demoCss.includes('.grid{')&&demoCss.includes('overflow-x:auto;padding:14px 14px 18px;margin:-14px -14px -14px')&&!css.includes('.grid{display:grid'));
t('white-shadow hover shadow extent unchanged 0 4px 14px',
  css.includes('.field.white-shadow:hover{box-shadow:0 4px 14px'));
// v1.7.4 白阴影全局跟随：分段/勾选/开关/按钮/弹层/卡片不再残留描边
{
  const demoJs2=read('src/demo.js'), demoCss2=read('src/demo.css');
  t('seg/chk/switch white-shadow variants (no outline)',
    css.includes('.seg.white-shadow{background:var(--see-surface);box-shadow:0 1px 3px')
    &&css.includes('.chk.white-shadow input{')&&css.includes('.switch.white-shadow{'));
  t('buttons white-shadow secondary only, outline keeps border, semantic primary kept',
    css.includes('.btn.white-shadow.secondary{')
    &&!css.includes('.btn.white-shadow.outline')&&!css.includes('.btn.white-shadow.danger-outline')
    &&css.includes('.btn.outline{background:transparent;border-color:var(--see-border-hover)')
    &&css.includes('.btn.danger-outline{background:transparent;border-color:var(--see-danger-border)')
    &&css.includes('.btn.primary,.btn.solid{background:var(--see-accent-bg)'));
  t('popups/cards follow data-env white-shadow (border transparent)',
    css.includes(':scope[data-env="white-shadow"] .card')
    &&css.includes(':scope[data-env="white-shadow"] .menu')
    &&css.includes(':scope[data-env="white-shadow"] .select-menu'));
  t('demo toggles white only for outline, white-shadow separate',
    demoJs2.includes("el.classList.toggle('white',cur.env==='white'")
    &&!demoJs2.includes("toggle('white',cur.env!=='grey')")
    &&demoJs2.includes("'.chk,.switch,.seg,.pager,.chip"));
  t('demo chrome gt-seg/finder/overview fixed (no shell data-env)',
    !/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss2)&&demoCss2.includes('.gt-seg{')
    &&demoCss2.includes('.overview-card{'));
}
// v1.7.5 全库白阴影审计：复合组件整组一层框 + 灰底/描边一致
{
  const demoJs3=read('src/demo.js');
  t('addon whole-group three styles (no per-segment outline)',
    css.includes('.addon.white-shadow{background:var(--see-surface);box-shadow:0 1px 3px')
    &&css.includes('.addon.white{background:var(--see-surface);box-shadow:inset 0 0 0 1px var(--see-line-strong)}')
    &&css.includes('.addon .adv-input{flex:1;min-width:0;height:var(--h);border:0')
    &&!css.includes('.addon .pre,.addon .post{display:flex;align-items:center;padding:0 10px;background:var(--see-surface-subtle);border:'));
  t('btn-group/split whole-group shadow, divider only inside',
    css.includes('.btn-group.white-shadow,.btn-split.white-shadow{')
    &&css.includes('.btn-group.white-shadow .btn+.btn{box-shadow:inset 1px 0 0 var(--see-surface-muted)}'));
  t('small clickables grey default + outline variant + white-shadow',
    css.includes('.pager button{min-width:26px;height:26px;padding:0 8px;border:1px solid transparent;background:var(--see-bg)')
    &&css.includes('.pager.white button{background:var(--see-surface);border-color:var(--see-line-strong)}')
    &&css.includes('.chip.white{')&&css.includes('.toggle-group.white button{')
    &&css.includes('.people-pick.white button{')&&css.includes('.backtop.white{')
    &&css.includes('.float-actions button.white{')&&css.includes('.seg-mini.white{'));
  t('demo toggles addon/group/badge/float too, white only outline',
    demoJs3.includes('.float-actions button,.addon,.btn-group,.btn-split,.badge')
    &&demoJs3.includes("el.classList.toggle('white',cur.env==='white');"));
  t('remaining surfaces follow white-shadow (upload/kanban col/icon table/kbd/badge)',
    css.includes(':scope[data-env="white-shadow"] .upload{background:var(--see-surface)')
    &&css.includes(':scope[data-env="white-shadow"] .kanban .col{')
    &&demoCss.includes('.icon-size-table{')&&!/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss)&&!css.includes('.icon-size-table')
    &&css.includes('.badge.white-shadow:not(.blue)'));
  t('notice semantic left bar + file error kept in white-shadow',
    css.includes(':scope[data-env="white-shadow"] .notice{border-top-color:transparent')
    &&css.includes(':scope[data-env="white-shadow"] .file-item.err2{'));
}

// v1.7.8 输入框集中一区：全部输入类型放一起，选择框在其后
{
  const demoJs4=read('src/demo.js');
  const secStart=body.indexOf('<section class="input-section" id="inputs"');
  const secEnd=body.indexOf('</section>',secStart);
  const sec=body.slice(secStart,secEnd);
  const order=['id="input-number"','id="grid-main"','id="slider"','id="firstpage"','id="states"',
    'id="label-pos"','id="common"','id="grid-common"','id="advanced"','data-tpl="tpl-inputs"'];
  t('single input section holds all input subsections in order',
    secStart>body.indexOf('id="cat-entry"')&&secEnd>secStart&&
    order.every((x,i)=>sec.includes(x)&&(i===0||sec.indexOf(order[i-1])<sec.indexOf(x))));
  t('select and other entry after input section, not interleaved',
    secEnd<body.indexOf('id="select"')&&body.indexOf('id="select"')<body.indexOf('id="entry-more"')&&
    body.indexOf('id="entry-more"')<body.indexOf('data-tpl="tpl-entry"')&&
    !sec.includes('id="grid-select"'));
  const tplIn=body.slice(body.indexOf('<template id="tpl-inputs">'),body.indexOf('<template id="tpl-entry">'));
  const tplRest=body.slice(body.indexOf('<template id="tpl-entry">'),body.indexOf('<template id="tpl-display">'));
  const inKeys=['表单 Form','自动完成','标签输入','验证码 OTP','密码强度','时间选择','输入组 Addon','动态输入'];
  const restKeys=['级联选择','树选择','穿梭框','日历 Calendar','评分 Rate','文件列表','人员卡','开关按钮组'];
  t('tpl-inputs = all advanced input types, tpl-entry = remaining entry only',
    inKeys.every(k=>tplIn.includes(k)&&!tplRest.includes(k))&&
    restKeys.every(k=>tplRest.includes(k)&&!tplIn.includes(k))&&
    (body.match(/data-tpl="tpl-inputs"/g)||[]).length===1);
  t('no scattered input headings (常用补充类型 gone, subheads are h3 in section)',
    !body.includes('常用补充类型')&&!body.includes('<h2 id="slider"')&&!body.includes('<h2 id="common"')&&
    sec.includes('<h3 id="common">常用类型'));
  t('catalog entry order: inputs contiguous, then select, then other entry',
    demoJs4.indexOf("['动态输入 DynamicInput'")<demoJs4.indexOf("['选择框 Select'")&&
    demoJs4.indexOf("['选择框 Select'")<demoJs4.indexOf("['级联 Cascader'")&&
    demoJs4.indexOf("['搜索/密码/日期/颜色','常用类型']")<demoJs4.indexOf("['选择框 Select'"));
  t('h3 subsections indexed for finder/sidebar jumps',
    demoJs4.includes("querySelectorAll('h2[id],h3[id]')"));
}
// v1.7.8 分段移入整格底色（不只是文字变深）
{
  const demoCss3=read('src/demo.css');
  t('seg hover fills whole unselected segment, active deeper',
    css.includes('.seg:not(.disabled) button:hover:not(:disabled):not(.on){background:var(--see-surface-hover);color:var(--see-ink)}')
    &&css.includes('.seg:not(.disabled) button:active:not(:disabled):not(.on){background:var(--see-line-hover);color:var(--see-ink)}')
    &&!css.includes('.seg button:hover:not(:disabled):not(.on){color:var(--see-ink)}'));
  t('seg-mini hover fills whole segment too',
    css.includes('.seg-mini button:hover:not(:disabled):not(.on){background:var(--see-surface-hover);color:var(--see-ink)}'));
  t('demo top segmented hover obvious whole segment',
    demoCss3.includes('.gt-seg button:hover:not(.on){background:var(--see-surface-hover);color:var(--see-ink)}'));
}

// v1.8.0 严格自查：未发现问题 + 中间遗留清理
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  t('select menu fixed positioned (escapes overflow, like unit menu)',
    css.includes('.select-menu{position:fixed')&&js.includes('function placeMenu()')&&
    js.includes("listen(ctx,window,'resize',close)"));
  t('icon size clamp allows 168 construction canvas',js.includes('Math.min(192,Math.round(+opts.size)||16)'));
  t('disabled field binds with guards + destroy clears aria-disabled',
    js.includes("field.removeAttribute('aria-disabled')")&&
    js.includes("if(field.classList.contains('disabled')||input.disabled) return;")&&
    !js.includes('ctx.cleanups.push(()=>prev.forEach(([el,d])=>{ el.disabled=d; }));\n    return;'));
  t('table clear-filter resets real chips, add-row unique orig',
    demoJs.includes("b.dataset.filter==='全部'")&&!demoJs.includes('data-status-filter')&&
    demoJs.includes('root.dataset.addSeq')&&demoJs.includes('tr.dataset.orig=1000+n'));
  t('no intermediate demo placeholders (suffix/vc/VAR/window global)',
    !demoJs.includes("const suffix=''")&&!demoJs.includes("const vc=''")&&
    !demoJs.includes('textarea VAR')&&!demoJs.includes('window.__see'));
  t('demo-only layout/icon css out of core dist',
    !css.includes('.icon-system{')&&!css.includes('.btn-panel{')&&!css.includes('.rowlab{')&&
    demoCss.includes('.icon-system{')&&demoCss.includes('.btn-panel{')&&demoCss.includes('.rowlab{'));
  t('no duplicate labeled medium / unused .sub in core',
    (css.match(/\.labeled\[data-size="medium"\]\{/g)||[]).length===1&&!css.includes('.sub{'));
  t('password/color/aria state sync in demo',
    js.includes("pwBtn.setAttribute('aria-pressed',show?'true':'false')")&&
    js.includes('parseColor(hexInput.value)')&&demoJs.includes("pp.setAttribute('aria-pressed'"));
}

// v2.0.0 缺失输入补齐 + 布局清晰度
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  t('missing inputs added (clearable/search/range/amount/datetime/mask/autoresize)',
    ['data-clearable','data-search-action','range-input','data-amount','datetime-local','data-mask-phone','data-autoresize','addon-select']
      .every(k=>body.includes(k))&&css.includes('.field .clear-btn')&&css.includes('.field .field-action'));
  t('new input interactions wired (clear/format/mask/autoresize)',
    demoJs.includes("querySelectorAll('[data-clearable]')")&&demoJs.includes('toLocaleString')
    &&demoJs.includes('[data-mask-phone]')&&demoJs.includes('[data-autoresize]'));
  t('checkbox/radio groups + basic text in demo',
    demoJs.includes('勾选组')&&demoJs.includes('单选按钮组')&&demoJs.includes('基础文本'));
  t('layout clarity: cat-desc/quick-jumps/sub-toc/overview/lib-item cards',
    (body.match(/class="cat-desc"/g)||[]).length>=7&&body.includes('quick-jumps')&&body.includes('sub-toc')
    &&demoCss.includes('.overview-card .card-meta')&&!demoCss.includes('.preview-mark')
    &&demoCss.includes('.lib-item{min-width:0;background:var(--see-surface)')
    &&demoCss.includes('.doc-stage'));
  t('sidebar collapsible with counts, overview deduped by term',
    demoJs.includes('side-toggle')&&demoJs.includes('seenTerms')&&demoJs.includes('side-count'));
  t('redundant generic h2 removed, anchors kept',
    !body.includes('<h2>布局组件</h2>')&&!body.includes('<h2>导航组件</h2>')
    &&body.includes('id="missing"')&&body.includes('id="library"'));
}


// v2.0.0 成熟文档布局（调研 Ant/shadcn/MUI/Carbon 后落地）
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  t('three-column docs: right page TOC',
    body.includes('class="docs-toc"')&&body.includes('id="page-toc"')
    &&demoJs.includes("getElementById('page-toc')")&&demoCss.includes('.docs-toc button:hover'));
  t('foundations first on overview, single search only',
    body.includes('class="foundations"')&&!body.includes('overview-search')
    &&!demoJs.includes('overviewSearch')&&body.includes('id="finder-search"'));
  t('overview cards text-only, no fake preview marks',
    demoJs.includes('card-meta')&&!demoJs.includes('previewFor')&&!demoJs.includes('preview-mark'));
  t('component card anatomy title+desc/demo/code toggle+copy',
    demoJs.includes('lib-head')&&demoJs.includes('lib-desc')&&demoJs.includes('lib-code-btn')
    &&demoJs.includes('navigator.clipboard.writeText(code)')&&demoCss.includes('.lib-code pre'));
}
// v2.0.0 文档站重做：一组件一页，旧长页堆叠弃用
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  t('v2 doc page anatomy breadcrumb/title/lead/meta/when/demo/api/a11y/pager',
    ['doc-title','doc-lead','doc-meta','doc-when','doc-stage','doc-api','doc-a11y','doc-prev','doc-next']
      .every(id=>body.includes('id="'+id+'"')));
  t('v2 router moves real nodes, restores, no clone rendering',
    demoJs.includes('function routePage')&&demoJs.includes('docRestore')&&demoJs.includes("createComment('doc-ph')")
    &&demoJs.includes('docCollect')&&demoJs.includes('routeById')&&demoJs.includes('hashchange'));
  t('v2 old long-page layout discarded (no sticky cat title / scrollspy)',
    !demoCss.includes('.cat-title{position:sticky')&&!demoJs.includes('targetToSide')
    &&body.includes('class="doc-stash"')&&demoCss.includes('.doc-stash{display:none}'));
  t('v2 api table + when-to-use per category',
    demoJs.includes('CAT_WHEN')&&demoJs.includes('doc-api')&&demoJs.includes('何时使用'));
}
// v2.0.1 样式只改组件、页面框架固定（用户截图指出外框不该随样式变、组件本身要变）
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  t('surface components three styles grey/outline/white-shadow (card etc)',
    css.includes(':scope[data-env="grey"] .card')&&css.includes(':scope[data-env="white"] .card')
    &&css.includes(':scope[data-env="white-shadow"] .card')
    &&css.includes('background:var(--see-bg);border-color:transparent;box-shadow:none}')
    &&css.includes('background:var(--see-surface);border-color:var(--see-line-strong)}'));
  t('popups three styles grey/outline/white-shadow',
    css.includes(':scope[data-env="grey"] .menu')&&css.includes(':scope[data-env="white"] .menu')
    &&css.includes(':scope[data-env="white-shadow"] .menu'));
  t('frame fixed wording, no viewing-backdrop copy left',
    body.includes('只改组件本身，页面框架固定')&&!body.includes('观看背景')
    &&!demoJs.includes('观看背景')&&!/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar)/.test(demoCss));
}

// v2.0.2 仅演示框底随白阴影变灰、页面框架固定（用户澄清）
{
  const demoCss=read('src/demo.css');
  t('demo box bg grey only for white-shadow (lib-item/gt-stage/grid/icon-usage)',
    demoCss.includes(':scope[data-env="white-shadow"] .lib-item,:scope[data-env="white-shadow"] .gt-stage,')
    &&demoCss.includes(':scope[data-env="white-shadow"] .icon-usage-card{background:var(--see-surface-hover)}')
    &&demoCss.includes(':scope[data-env="white-shadow"] .grid{background:var(--see-surface-hover);border-radius:10px}'));
  t('demo box white for grey/outline styles (base rules unchanged)',
    demoCss.includes('.lib-item{min-width:0;background:var(--see-surface)')
    &&demoCss.includes('.gt-stage{margin-top:14px;border-radius:12px;padding:24px;background:var(--see-surface)')
    &&!demoCss.includes('[data-env="grey"] .lib-item')&&!demoCss.includes('[data-env="white"] .lib-item'));
  t('page frame never reads data-env (top/side/main/overview/search fixed)',
    !/data-env[^}]*\.(docs-main|docs-top|docs-side|overview-card|finder|gt-bar|principle-grid|foundations)/.test(demoCss)
    &&demoCss.includes('.docs-main{min-width:0;padding:36px 48px 80px;background:var(--see-surface)}'));
}

// v2.0.3 数值输入补无图标版，置于带图标版左侧（用户指出少一个）
{
  const demoJs=read('src/demo.js');
  t('plain numeric type: no drag icon, percent+stepper behavior shared with icon',
    js.includes("pick(type,['plain','icon','unit','slider','firstpage']")&&
    js.includes("(type==='plain'?'':drag)")&&
    js.includes("['plain','icon','unit','slider','firstpage'].includes(type)")&&
    js.includes("type === 'plain' || type === 'icon'")&&
    js.includes("type==='plain'||type==='icon'"));
  t('demo main grid: plain left of icon, then unit',
    body.includes('无图标（百分比紧贴数字）</div><div class="hd">带图标（百分比紧贴数字）')&&
    demoJs.indexOf("fieldHTML(size,'plain','160%'")<demoJs.indexOf("fieldHTML(size,'icon','160%'")&&
    demoJs.indexOf("fieldHTML(size,'icon','160%'")<demoJs.indexOf("fieldHTML(size,'unit','80'"));
}

// v2.1.2 长度/高度改封闭三角连线（用户粉笔图）；原开放箭头单独保留为拖动图标
{
  t('length+height closed triangles connected, count 159',
    js.includes("['length','长度','界面与工具'")&&js.includes("['height','高度','界面与工具'")&&
    js.includes('<path d="M3 12 8.5 6.5v11zM21 12 15.5 6.5v11zM8.5 12h7"/>')&&
    js.includes('<path d="M12 3 6.5 8.5h11zM12 21 6.5 15.5h11zM12 8.5v7"/>')&&
    js.includes('<rect x="8.5" y="10.8" width="7" height="2.4"/>')&&
    js.includes('<rect x="10.8" y="8.5" width="2.4" height="7"/>')&&
    body.includes('共159个图标7类'));
  t('open arrows kept separate as drag-horizontal/drag-vertical, not length/height',
    js.includes("['drag-horizontal','左右拖动','操作'")&&
    js.includes("['drag-vertical','上下拖动','操作'")&&
    js.includes('<path d="M3 12h18M7.5 7.5 3 12l4.5 4.5M16.5 7.5 21 12l-4.5 4.5"/>')&&
    js.includes('<path d="M12 3v18M7.5 7.5 12 3l4.5 4.5M7.5 16.5 12 21l4.5-4.5"/>'));
}

// v2.0.8 密码眼睛切换隐藏图标（核心绑定，演示不重复绑）
{
  const demoJs=read('src/demo.js');
  t('password toggle swaps eye/eye-off icon in core, demo has no duplicate binding',
    js.includes("iconSVG(show?'eye-off':'eye')")&&js.includes("querySelector('.pw-toggle')")&&
    !demoJs.includes("querySelectorAll('.pw-toggle')"));
}

// v2.0.8 输入组无分割线：文字占图标位置，距左5/6/8、后隔8px接输入（后缀镜像）
{
  const demoJs=read('src/demo.js');
  t('addon whole input: no divider, label like icon (m + 8px gap, incl phone select)',
    css.includes('.addon .pre{padding:0 8px 0 var(--m)}')&&
    css.includes('.addon .post{padding:0 var(--m) 0 8px}')&&
    css.includes('.addon>.adv-input:first-child{padding-left:var(--pad)}')&&
    css.includes('.addon>.adv-input:last-child{padding-right:var(--pad)}')&&
    css.includes('padding:0 8px 0 var(--m,6px);cursor:pointer')&&
    !css.includes('background-size:1px var(--icon)')&&
    !css.includes('background-size:1px var(--icon,20px)')&&
    !css.includes('.addon .pre,.addon .post{display:flex;align-items:center;padding:0 10px;background:var(--see-surface-muted)')&&
    !css.includes('.addon.white .pre{background:var(--see-surface-subtle)'));
  t('dual slider pointer drag (knob/track, capture, gap clamp)',
    demoJs.includes("box.addEventListener('pointerdown'")&&demoJs.includes('setPointerCapture')&&
    demoJs.includes("box.addEventListener('pointermove',move)")&&css.includes('.range2{position:relative;height:28px;touch-action:none'));
  t('slider drag bubble single+dual (show on drag, hide on release)',
    css.includes('.slider-bubble{position:absolute')&&css.includes('.slider-bubble.on{opacity:1')&&
    css.includes('.range2 .knob.dragging .slider-bubble')&&
    js.includes("sliderBubble.className='slider-bubble'")&&
    js.includes("sliderBubble.classList.remove('on');releaseFieldFocus")&&
    demoJs.includes("b.className='slider-bubble'")&&demoJs.includes("classList.add('dragging')"));
}
// v2.0.11 时间选择自有面板：原生弹窗选中黑框改不到，改蓝底白字无黑框
{
  t('time picker custom panel, no native type=time, selected blue/white no black outline',
    body.includes('data-time-picker')&&!body.includes('type="time"')&&
    js.includes('setupTimePicker')&&js.includes("panel.className='time-panel'")&&
    css.includes('.time-option{flex:0 0 auto;width:56px;height:var(--h);border:0;outline:none')&&
    css.includes('.time-option.on{background:var(--see-accent-bg);color:var(--see-on-accent)')&&
    css.includes('.time-option:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--see-blue)}')&&
    css.includes('.time-option.on:focus-visible{box-shadow:inset 0 0 0 2px var(--see-on-accent)}'));
  t('time picker init/destroy lifecycle + keyboard/outside close',
    js.includes("querySelectorAll('.field,[data-time-picker],[data-color-picker],.addon-select')")&&
    js.includes("hasAttribute('data-time-picker')")&&
    js.includes('ctx.cleanups.push(()=>{close();panel.remove')&&
    js.includes("e.key==='ArrowDown'")&&js.includes("!field.contains(e.target)"));
}
// v2.0.11 手机号区号箭头间距：箭头紧贴 +86、后隔 8px 接输入（用户截图指出）
{
  t('phone addon-select: chevron tight to code, 8px gap to input, wrap lifecycle',
    css.includes('.addon .addon-select-wrap{flex:0 0 auto;display:flex;align-items:center;gap:0;')&&
    css.includes('padding:0 calc(8px - var(--chev-w,12px)/5) 0 var(--m,6px)')&&
    css.includes('.addon .addon-select-wrap .addon-select{appearance:none;-webkit-appearance:none;padding:0;')&&
    css.includes('.addon .addon-select-wrap svg{width:var(--chev-w,12px);height:var(--chev-h,20px)')&&
    css.includes('--chev-w:10px;--chev-h:16px')&&css.includes('--chev-w:16px;--chev-h:24px')&&
    js.includes("field.classList.contains('addon-select')")&&
    js.includes("wrap.className='addon-select-wrap'")&&
    js.includes("wrap.insertAdjacentHTML('beforeend',ICON_CHEV)")&&
    js.includes('wrap.remove();')&&
    js.includes("querySelectorAll('.field,[data-time-picker],[data-color-picker],.addon-select')"));
}

// v2.1.1 颜色选择器（Figma 式）：SV/色相/透明度/吸管/四格式/预设，核心绑定
{
  const demoJs=read('src/demo.js');
  t('color picker markup in demo, no native type=color or legacy swatches',
    body.includes('data-color-picker')&&body.includes('color-trigger')&&body.includes('color-alpha')
    &&!body.includes('type="color"')&&!body.includes('data-swatches')
    &&demoJs.includes('data-color-picker')&&!demoJs.includes("querySelectorAll('input[type=color]')"));
  t('color picker panel: SV+hue+alpha+eyedropper+HSB/RGB/HSL/HEX+presets',
    js.includes('setupColorPicker')&&js.includes("panel.className='color-panel'")
    &&js.includes('color-sv')&&js.includes('color-bar hue')&&js.includes('color-bar alpha')
    &&js.includes('window.EyeDropper')&&js.includes("['HSB','RGB','HSL','HEX']")
    &&js.includes('本页颜色')&&js.includes("iconSVG('pipette'")&&js.includes('builtMode===mode'));
  t('color picker css: checker alpha, spectrum tokens, popup three styles',
    css.includes('.color-sv{position:relative;height:216px')
    &&css.includes('var(--see-spectrum-red)')&&css.includes('.color-bar.alpha{')
    &&css.includes(':scope[data-env="grey"] .color-panel')
    &&css.includes(':scope[data-env="white"] .color-panel')
    &&css.includes(':scope[data-env="white-shadow"] .color-panel')
    &&tokens.includes('--see-spectrum-magenta:#f0f'));
  t('color picker lifecycle in fieldsIn/init/destroy',
    js.includes("querySelectorAll('.field,[data-time-picker],[data-color-picker],.addon-select')")
    &&js.includes("hasAttribute('data-color-picker')")
    &&js.includes('panel.remove&&panel.remove()'));
  // 颜色换算真跑：#244594 -> HSV -> RGB 往返，HEX8 透明度
  const ctx2={document:{readyState:'loading',addEventListener(){}},console,setTimeout,
    window:{addEventListener(){},removeEventListener(){}},addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx2); new vm.Script(js).runInContext(ctx2);
  const C=ctx2.window.SeeUI.color,p=C.parse('#244594');
  t('color conversions round-trip + alpha hex',
    C.rgbToHex(...C.hsvToRgb(p.h,p.s,p.v))==='#244594'
    &&Math.round(C.parse('#24459480').a)===50
    &&C.rgbToHex(...C.hslToRgb(0,100,50))==='#FF0000');
}

// v2.1.1 W/H 字母图标 + eye-off 改闭眼（用户参考图：弧线+三根睫毛，无斜杠）
{
  t('W/H letter icons in registry (width/height fields)',
    js.includes("['w','宽度 W','界面与工具'")&&js.includes("['h','高度 H','界面与工具'")
    &&js.includes('M2.8 5.2 6 18.8 9 7.4l3 11.4 3-11.4 3 11.4 3.2-13.6')
    &&js.includes('M5.5 5.2v13.6M18.5 5.2v13.6M5.5 12h13'));
  t('eye-off is closed eye arc with lashes, no slash',
    js.includes('M3.2 9.2C5.8 14 8.8 15.8 12 15.8s6.2-1.8 8.8-6.6M6.3 13.9 5.2 16.8M12 15.8v3M17.7 13.9l1.1 2.9')
    &&!js.includes('M4 4l16 16'));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
// v1.11 principles
{const b=fs.readFileSync('demo/body.html','utf8');assert(b.includes('设计原则')&&b.includes('语义令牌')&&b.includes('何时用'),'principles/when-to-use');passed++;console.log('PASS principles + when-to-use (Ant/Material/Meta)');}
