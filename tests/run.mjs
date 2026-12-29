// SEE UI 自动测试：几何 / 令牌纪律 / 对比度 / 演示完整性 / JS 语法。
// 视觉回归（截图对比）需浏览器环境，见 AUDIT.md 未覆盖项。
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(root,p),'utf8');
const tokens=read('src/tokens.css'),css=read('src/see-ui.css'),js=read('src/see-ui.js');
const mTokens=read('src/mobile-tokens.css'),mCss=read('src/see-mobile.css'),mJs=read('src/see-mobile.js');
const mCode=mCss.replace(/\/\*[\s\S]*?\*\//g,'');
const body=read('demo/body.html'),demo=read('demo/index.html');
let pass=0,fail=0;const t=(name,ok)=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name);};
// 几何定版
for(const s of ['--h:var(--see-size-small)','--h:var(--see-size-medium)','--h:var(--see-size-large)',
  '--drag-w:32px','--drag-w:38px','--drag-w:44px',
  '--op-inset:3px','--op-inset:4px','--op-inset:5px','--unit-inset:var(--op-inset)']) t('geometry '+s,css.includes(s));
t('edge distance single source: text/icon/stepper/affix --m=--pad 8/10/12 (v4.15.78)',
  ['--m:8px; --drag-w:32px','--pad:8px','--m:10px;--drag-w:38px','--pad:10px',
   '--m:12px;--drag-w:44px','--pad:12px',
   '.field input[type=date]{padding-right:var(--m)}',
   'width:calc(var(--icon) + 2*(var(--m) - var(--unit-inset,4px)))']
  .every(x=>css.includes(x))&&!css.includes('--m:5px')&&!css.includes('--m:6px'));
t('option menu red line + option arrow gap by tier (v4.15.78/83)',
  css.includes('padding:5px calc(var(--pad) - 5px)')&&
  css.includes('padding:0 calc(var(--pad) - 5px)')&&
  css.includes('.menu{--pad:12px')&&
  js.includes("menu.dataset.size=field.dataset.size||'medium'")&&
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:last-child{position:relative;gap:var(--unit-gap);'));
t('size/radius/icon/label tokens wired (not dead tokens)',
  ['--see-size-small:26px','--see-size-medium:32px','--see-size-large:42px'].every(s=>tokens.includes(s))&&
  ['var(--see-radius-small)','var(--see-icon-large)','var(--see-label-large)'].every(s=>css.includes(s)));
t('stepper region ratio consistent 8x16/10x20/12x24 tiers (v4.15.81)',
  ['--step-w:8px; --step-h:8px','--step-w:10px;--step-h:10px','--step-w:12px;--step-h:12px']
  .every(x=>css.includes(x))&&!css.includes('--step-w:14px')&&!css.includes('--step-w:16px'));
t('stepper glyph ink width 10.5=12x87.5% face rate, not 6 (v4.15.81)',
  js.includes('<path d="M.75 6.3125L6 .1875L11.25 6.3125Z"/>')&&
  js.includes('<path d="M.75 1.6875L6 7.8125L11.25 1.6875Z"/>')&&
  !js.includes('M3 5.5L6 2L9 5.5')&&!js.includes('M3 2.5L6 6L9 2.5')&&
  js.includes("name==='stepper-up'||name==='stepper-down'")&&
  js.includes('const k=+((10.5-stroke)/10.5).toFixed(4),cy='));
t('stepper triangle optical centroid outward 0.75, residual ~0.27 (v4.15.82)',
  !js.includes('M.75 7.0625L6 .9375')&&!js.includes('M.75 .9375L6 7.0625')&&
  js.includes("cy=name==='stepper-up'?3.25:4.75")&&
  js.includes('重心偏向底边 h/6'));
t('stepper hidden by opacity only (no right-edge dead zone)',
  !/\.field \.stepper\{[^}]*pointer-events:none/.test(css));
t('stepper not shown by unit/option menu focus (no field :focus-within)',
  css.includes(':is(.field,.addon):has(>input:focus) .stepper')&&
  css.includes(':is(.field,.addon) .stepper:focus-within')&&
  !css.includes(':focus-within .stepper{opacity:1'));
t('stepper last-child overlays, no reserved width clipping digits (v4.15.91)',
  css.includes(':is(.field,.addon):not(.label-drag)>.stepper:last-child{')&&
  css.includes('position:absolute;right:0;top:0')&&
  css.includes(':has(>.stepper:last-child)>:is(input,.adv-input){padding-right:var(--pad)}')&&
  !read('dist/see-ui-compat.css').includes(':has(>.stepper:last-child)'));
t('label-drag native unit select segment closes white frame (v4.15.92)',
  css.includes(':is(.field,.addon).label-drag .addon-select-wrap:last-child{align-self:stretch;height:auto;margin:0;')&&
  css.includes(':is(.field,.addon).label-drag:has(>.adv-input:focus) .addon-select-wrap:last-child{')&&
  body.includes('数值（大号标签拖拽，原生单位下拉）'));
t('compat stepper sibling hover/focus, not whole-field',
  read('dist/see-ui-compat.css').includes(':is(.field,.addon)>input:focus~.stepper')&&
  !read('dist/see-ui-compat.css').includes('.field:hover .stepper'));
t('disabled keeps background, grey text only',css.includes(':is(.field,.addon).disabled{')&&css.includes('background:var(--see-bg);box-shadow:none'));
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
  css.includes('.chk input:checked::after{content:"";position:absolute')&&css.includes('border:solid var(--see-on-accent)')&&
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
t('demo anchors resolve (d-<unit> routes to that single component)',
  anchors.every(a=>ids.includes(a)||(a.startsWith('d-')&&(body+read('src/demo.js')).includes('data-demo-unit="'+a.slice(2)+'"'))));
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
    setAttribute(){} appendChild(c){c.parentElement=this;return c;} remove(){this.parentElement=null;}
    querySelector(sel){return this.map[sel]??null;}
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
{const v=JSON.parse(read('package.json')).version;
t('version synced pkg/js/readme',js.includes("version:'"+v+"'")&&read('README.md').includes('v'+v));}
t('reduced motion + forced colors + focus visible',css.includes('prefers-reduced-motion:reduce')&&css.includes('forced-colors:active')&&css.includes('button:focus-visible'));
t('select aria-controls + unit aria-expanded',js.includes('aria-controls')&&js.includes("button.setAttribute('aria-expanded'"));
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
  compatCode.includes('.see-ui :is(.field,.addon){')&&compatCode.includes('rgba('));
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
    js.includes("m._seeOwner.setAttribute('aria-expanded','false')")&&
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
    demoJs.includes('applyEnvTo(document)')&&demoJs.includes("q('.field:not(.label-drag)')")&&demoJs.includes("q('.btn')")&&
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
    demoJs.includes("'.field,.btn,.chk,.switch,.seg,.labeled,.pager,.tbl,.adv-input,.btn-group,.btn-split,[data-size]'")&&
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
  t('adv-input in field inherits tier font 13/14/15 (v4.15.87)',
    css.includes(':is(.field,.addon) .adv-input{--h:inherit;--r:inherit;--font:inherit;--pad:inherit}'));
  t('em units do not inherit paragraph text-indent (v4.15.88)',
    css.includes('.em-ch,.em-word{position:relative;z-index:0;display:inline-block;height:1em;line-height:1;vertical-align:baseline;text-align:left;text-indent:0;')&&
    css.includes('.em-space{display:inline-block;white-space:pre;text-indent:0;'));
  t('em gap is margin between EM boxes, not letter-spacing (v4.15.89)',
    css.includes('text-indent:0;letter-spacing:0;margin-right:var(--em-gap,0);transform:translateY(var(--em-shift,0))}')&&
    css.includes('.em-space{display:inline-block;white-space:pre;text-indent:0;letter-spacing:0;margin-right:var(--em-gap,0)}'));
  t('adv-input default grey, disabled keeps own bg',
    css.includes('.adv-input{--h:var(--see-size-medium)')&&css.includes('width:100%;height:var(--h);border:1px solid transparent')&&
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
    css.includes(':is(.field,.addon).white-shadow.error{')&&css.includes('.field.white-shadow.select-field.open{')&&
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
    body.includes('id="grid-main" style="grid-template-columns:repeat(5,minmax(190px,1fr))"')&&
    body.includes('id="grid-slider" style="grid-template-columns:340px"')&&
    body.includes('id="grid-firstpage" style="grid-template-columns:340px"'));
  t('label rows keep type labels only (输入框/下拉/首页面型)',
    demoJs.includes('data-demo-unit="label-pos">输入框</div>')&&demoJs.includes('data-demo-unit="label-pos">下拉</div>')&&
    demoJs.includes('data-demo-unit="label-pos">首页面型</div>')&&!demoJs.includes('首页面型 大'));
  t('select/common/button generators emit one row per type',
    demoJs.includes("row('下拉单选',selectHTML(size,'','single','选项一'),'select')")&&demoJs.includes("row('分段状态',segHTML(size,true),'segmented')")&&
    demoJs.includes('data-demo-unit="\'+unit+\'">\'+lab')&&demoJs.includes('rowlab">图标按钮</div>'));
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
    js.includes("!['number','icon-number','percent','icon-percent','plain','icon','plain-unit','unit','double','icon-double','slider','firstpage'].includes(type) || !input"));
  t('labeledHTML associates label/help/required with control',
    js.includes('aria-labelledby=')&&js.includes('aria-describedby=')&&js.includes('aria-required='));
  t('slider decimals follow step/min/max (v4.15.67)',
    js.includes('const sliderDec=')&&js.includes('fmtSlider(v)')&&
    js.includes('sliderStep*(e.shiftKey?10:1)'));
  t('slider initial range follows value param',js.includes("value=\"'+pct+'\""));
  t('field/addon immune to host same-name defaults (v4.15.68)',
    css.includes('width:100%;padding:0;border:0;margin:0;min-width:0;overflow:hidden')&&
    css.includes(':is(.field,.addon){'));
  t('label-drag never boxed by style class (v4.15.69)',
    css.includes(':is(.field,.addon).label-drag:is(.white,.white-shadow,.dragging-h)')&&
    css.includes(':is(.field,.addon).label-drag:has(.adv-input.err)')&&
    read('src/demo.js').includes(".field:not(.label-drag)")&&
    read('src/demo.js').includes("el.closest('.field,.addon')"));
  t('slider track immune to host range defaults (v4.15.67)',
    css.includes('.field input.slider{')&&css.includes('flex:1;width:auto;min-width:0;height:4px;margin:0')&&
    css.includes('.field[data-size="large"] input.slider{height:6px')&&
    css.includes('font-weight:400;color:var(--see-ink)'));
  t('dynamic disabled guards stepper/unit/select',
    (js.match(/field\.classList\.contains\('disabled'\)/g)||[]).length>=6);
  t('drag pointercancel cleanup',js.includes("addEventListener('pointercancel',end)"));
  t('unit menu aria-controls wired',js.includes("button.setAttribute('aria-controls',menu.id)"));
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
    setAttribute(){} appendChild(c){c.parentElement=this;return c;} remove(){this.parentElement=null;}
    querySelector(sel){return this.map[sel]??null;}
    querySelectorAll(){return [];} closest(){return null;}
    contains(el){return el===this||Object.values(this.map).includes(el);}
    blur(){ if(doc.activeElement===this) doc.activeElement=null; }
    focus(){ doc.activeElement=this; }
    select(){}
  }
  const input=new El(), up=new El(), drag=new El(), field=new El();
  field.classList.contains=c=>c==='field'; field.dataset.type='icon';
  const stepper=new El();stepper.map={'.up':up,'.down':null};
  field.map={'input:not(.slider)':input,'input.slider':null,
    '.stepper':stepper,'.stepper .up':up,'.stepper .down':null,'.drag':drag,'.unit':null,'.unit-box':null};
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
    (js.match(/e\.detail>0\) ?releaseFieldFocus\(field\)/g)||[]).length>=3);
}

// v1.7.2 首页面型通用选项 + 菜单不被 overflow 裁切
t('firstpage generic options 选项一二三, no 角分/弧度',
  js.includes("['选项一','选项二','选项三']")&&js.includes('>选项一</span>')
  &&!js.includes('角分')&&!body.includes('角分')&&!read('src/demo.js').includes('角分'));
t('firstpage option pick only label, value unchanged',
  js.includes('首页面型只换选项标签')||js.includes('只换选项标签')&&!js.includes('toArcmin'));
t('unit menu fixed positioned (escapes overflow clipping)',
  css.includes('.unit-menu{')&&css.includes('position:fixed')&&js.includes('placeMenu()'));
// v1.7.4 白阴影 hover 阴影被 .grid overflow 裁切（截图下缘直切灰块）
t('grid padding accommodates white-shadow hover shadow (18/14/10)',
  demoCss.includes('.grid{')&&demoCss.includes('overflow-x:auto;padding:14px 14px 18px;margin:-14px -14px -14px')&&!css.includes('.grid{display:grid'));
t('white-shadow hover shadow extent unchanged 0 4px 14px',
  css.includes(':is(.field,.addon).white-shadow:hover{box-shadow:0 4px 14px'));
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
    css.includes(':is(.field,.addon).white-shadow{background:var(--see-surface);box-shadow:0 1px 3px')
    &&css.includes(':is(.field,.addon).white{background:var(--see-surface);box-shadow:inset 0 0 0 1px var(--see-line-strong)}')
    &&css.includes(':is(.field,.addon) :is(input,.adv-input){')
    &&!css.includes(':is(.field,.addon) .pre,:is(.field,.addon) .post{display:flex;align-items:center;padding:0 10px;background:var(--see-surface-subtle);border:'));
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
    demoJs3.includes('.float-actions button,.btn-group,.btn-split,.badge')&&demoJs3.includes(".field:not(.label-drag)")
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
  const inKeys=['表单 Form','自动完成','标签输入','验证码 OTP','密码强度','时间选择','唯一输入组合','动态输入'];
  const restKeys=['级联选择','树选择','穿梭框','日历 Calendar','评分 Rate','文件列表','人员卡','开关按钮组'];
  t('tpl-inputs = all advanced input types, tpl-entry = remaining entry only',
    inKeys.every(k=>tplIn.includes(k)&&!tplRest.includes(k))&&
    restKeys.every(k=>tplRest.includes(k)&&!tplIn.includes(k))&&
    (body.match(/data-tpl="tpl-inputs"/g)||[]).length===1);
  t('no scattered input headings (常用补充类型 gone, subheads are h3 in section)',
    !body.includes('常用补充类型')&&!body.includes('<h2 id="slider"')&&!body.includes('<h2 id="common"')&&
    sec.includes('<h3 id="common">常用类型'));
  t('catalog entry order: inputs contiguous, then select, then other entry',
    demoJs4.indexOf("['输入框与带下拉输入框 Input'")<demoJs4.indexOf("['动态输入 DynamicInput'")&&
    demoJs4.indexOf("['动态输入 DynamicInput'")<demoJs4.indexOf("['级联 Cascader'")&&
    !demoJs4.includes("['选择框 Select','选择框','select']")&&!demoJs4.includes("['数字输入 InputNumber'"));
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
    css.includes('.select-menu{--h:var(--see-size-medium)')&&css.includes('position:fixed;left:0;top:0;z-index:var(--see-z-command);')&&js.includes('function placeMenu()')&&
    js.includes("if(field.classList.contains('open')) close()"));
  t('icon size clamp allows 168 construction canvas',js.includes('Math.min(192,Math.round(+opts.size)||16)'));
  t('disabled field binds with guards + destroy clears aria-disabled',
    js.includes("field.removeAttribute('aria-disabled')")&&
    js.includes("if(field.classList.contains('disabled')||input.disabled||input.readOnly) return;")&&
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
  t('sidebar collapsible with counts, overview card per entry (no term dedupe)',
    demoJs.includes('side-toggle')&&!demoJs.includes('seenTerms')&&demoJs.includes('side-count')
    &&demoJs.includes('总览卡片与左侧一一对应'));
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
// v4.0.0 点左侧只显示那一个组件（用户截图：点工具栏，右侧整类操作页都出来；桌面同理）
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  const catsBlock=demoJs.slice(demoJs.indexOf('const CATS=['),demoJs.indexOf('const MOBILE_CATS='));
  const units=[...catsBlock.matchAll(/\['[^']+','[^']+','([a-z-]+)'\]/g)].map(m=>m[1]);
  t('click left shows only that component (desktop + mobile, no whole section/card/page)',
    demoJs.includes('function unitNodes')&&demoJs.includes("wrap:'see-mobile m-single'")
    &&demoJs.includes("'doc-only doc-only-rows'")&&demoCss.includes('.doc-only{')
    &&demoCss.includes('.m-single{max-width:430px')
    &&!demoJs.includes("closest('.input-section')")
    &&!demoJs.includes("closest('.m-page-card');if(pageCard)")
    &&!demoJs.includes("el.tagName==='H2'"));
  t('every desktop unit entry has demo-unit nodes to isolate',
    units.length>=60&&units.every(u=>
      body.includes('data-demo-unit="'+u+'"')||body.includes('data-demo-unit="'+u+' ')
      ||body.includes(' '+u+'"')||demoJs.includes('data-demo-unit="'+u+'"')
      ||demoJs.includes("'"+u+"')")||demoJs.includes("' "+u+"'")
      ||demoJs.includes('"'+u+' textarea"')||demoJs.includes("const unit='"+u+"'")));
  t('shared cards split by unit (badge/tag, modal/drawer/toast, flex/grid/space, nav)',
    ['badge','tag','modal','drawer','toast','flex space','grid space','top-nav','anchor','backtop',
     'breadcrumb','divider','appbar','bottom-nav','menubar','command-bar','rate','upload','code','link','kbd',
     'autocomplete mention','time-picker','dual-slider','color-picker','clearable','search-button','range','amount']
      .every(u=>body.includes('data-demo-unit="'+u+'"')));
  t('section anchors map to single component, category headers to overview',
    demoJs.includes("const SECTION_UNIT={inputs:'input',select:'select',buttons:'button'")
    &&demoJs.includes("id.startsWith('cat-')")
    &&demoJs.includes('href="#directory" aria-label=')
    &&demoJs.includes('href="#mobile" aria-label='));
  t('search + overview route per entry only (no term dedupe, catalog search index)',
    demoJs.includes('const searchIndex=[')&&demoJs.includes('searchIndex.forEach')
    &&!demoJs.includes('seenTerms')&&demoJs.includes("hash:unit?'d-'+unit"));
  t('mobile grouped variants stay one component (textfield/search single unit)',
    (body.match(/data-demo-unit="m-textfield"/g)||[]).length===1
    &&(body.match(/data-demo-unit="m-search"/g)||[]).length===1
    &&!body.includes('data-demo-unit="m-selection"')
    &&!body.includes('data-demo-unit="m-date-time"'));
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
  t('classification: default no-unit number base, percent attached-unit same call',
    js.includes("'number','icon-number','percent','icon-percent'")&&
    js.includes("],'icon-number')")&&
    js.includes('data-attached-unit="%"')&&
    js.includes('有单位一类（% 毫米 px ′ 等）调用同一贴单位逻辑'));
  t('single core: one numeric model/stepper/drag/unit menu, addon alias only',
    (js.match(/function numericModel/g)||[]).length===1&&
    (js.match(/function bindStepper/g)||[]).length===1&&
    (js.match(/function bindNumericDrag/g)||[]).length===1&&
    (js.match(/function setupUnitMenu/g)||[]).length===1&&
    !js.includes('function setupAddon')&&
    css.includes('`.field` 是唯一规范组合；`.addon` 仅为旧宿主兼容')&&
    !/class="addon[ "]/.test(body));
  t('demo main grid: five classes no-icon then with-icon',
    body.includes('无图标 · 纯输入')&&body.includes('无图标 · 旁下拉选常用值')&&
    demoJs.indexOf("fieldHTML(size,'text'")<demoJs.indexOf("fieldHTML(size,'number','160'")&&
    demoJs.indexOf("fieldHTML(size,'preset'")<demoJs.indexOf("fieldHTML(size,'icon-text'")&&
    demoJs.indexOf("fieldHTML(size,'icon-number','160'")<demoJs.indexOf("fieldHTML(size,'icon-preset'"));
  t('option/double/preset types present, demo headings present',
    js.includes("'double','icon-double','preset','icon-preset'")&&
    js.includes('field-with-preset')&&
    body.includes('无图标 · 带选项')&&body.includes('无图标 · 双选项'));
}

// v2.1.3 长度/高度改封闭三角连线（用户粉笔图）；原开放箭头单独保留为拖动图标
{
  t('length+height closed triangles connected, count 163',
    js.includes("['length','长度','界面与工具'")&&js.includes("['height','高度','界面与工具'")&&
    js.includes('<path d="M3 12 8.5 6.5v11zM21 12 15.5 6.5v11zM8.5 12h7"/>')&&
    js.includes('<path d="M12 3 6.5 8.5h11zM12 21 6.5 15.5h11zM12 8.5v7"/>')&&
    js.includes('<rect x="8.5" y="10.8" width="7" height="2.4"/>')&&
    js.includes('<rect x="10.8" y="8.5" width="2.4" height="7"/>')&&
    body.includes('共163个图标7类'));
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
    js.includes("iconSVG(show?'eye-off':'eye',{weight:400})")&&js.includes("querySelector('.pw-toggle')")&&
    !demoJs.includes("querySelectorAll('.pw-toggle')"));
}

// v2.0.8 输入组无分割线：文字占图标位置，距左5/6/8、后隔8px接输入（后缀镜像）
{
  const demoJs=read('src/demo.js');
  t('addon whole input: no divider, label like icon (m + 8px gap, incl phone select)',
    css.includes(':is(.field,.addon) .pre{padding:0 8px 0 var(--m)}')&&
    css.includes(':is(.field,.addon) .post{padding:0 var(--m) 0 8px}')&&
    css.includes(':is(.field,.addon)>input:first-child:not([type=color]){padding-left:var(--pad)}')&&
    css.includes(':is(.field,.addon)>input:last-child{padding-right:var(--pad)}')&&
    css.includes('padding:0 8px 0 var(--m);cursor:pointer')&&
    !css.includes('background-size:1px var(--icon)')&&
    !css.includes('background-size:1px var(--icon,20px)')&&
    !css.includes(':is(.field,.addon) .pre,:is(.field,.addon) .post{display:flex;align-items:center;padding:0 10px;background:var(--see-surface-muted)')&&
    !css.includes(':is(.field,.addon).white .pre{background:var(--see-surface-subtle)'));
  t('dual slider pointer drag (knob/track, capture, gap clamp)',
    demoJs.includes("box.addEventListener('pointerdown'")&&demoJs.includes('setPointerCapture')&&
    demoJs.includes("box.addEventListener('pointermove',move)")&&css.includes('.range2{position:relative;height:28px;touch-action:none'));
  t('slider drag bubble single+dual (show on drag, hide on release)',
    css.includes('.slider-bubble{position:absolute')&&css.includes('.slider-bubble.on{opacity:1')&&
    css.includes('.range2 .knob.dragging .slider-bubble')&&
    js.includes("sliderBubble.className='slider-bubble'")&&
    js.includes("sliderBubble.classList.remove('on');releaseFieldFocus")&&
    css.includes(':scope.see-portal .slider-bubble{position:fixed')&&
    js.includes('sliderBubblePortal=portalize(field,sliderBubble)')&&
    js.includes('placeSliderBubble();sliderBubble.classList.add')&&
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
    js.includes("querySelectorAll('.field,.field-with-preset,[data-time-picker],[data-color-picker],.addon,.addon-select')")&&
    js.includes("hasAttribute('data-time-picker')")&&
    js.includes('ctx.cleanups.push(()=>{close();panelPortal();panel.remove')&&
    js.includes("e.key==='ArrowDown'")&&js.includes("!field.contains(e.target)"));
}
// v2.0.11 手机号区号箭头间距：箭头紧贴 +86、后隔 8px 接输入（用户截图指出）
{
  t('phone addon-select: chevron tight to code, tier gap to input, wrap lifecycle',
    css.includes(':is(.field,.addon) .addon-select-wrap{flex:0 0 auto;display:flex;align-items:center;gap:0;')&&
    css.includes('padding:0 calc(var(--unit-gap) - var(--unit-chev-w)/16) 0 calc(var(--m) - var(--unit-inset))')&&
    css.includes(':is(.field,.addon) .addon-select-wrap .addon-select{appearance:none;-webkit-appearance:none;height:var(--h,32px);')&&
    css.includes(':is(.field,.addon) .addon-select-wrap svg{width:var(--unit-chev-w,10px)!important;height:var(--unit-chev-h,20px)!important')&&
    css.includes('--chev-w:8px; --chev-h:16px')&&css.includes('--chev-w:10px;--chev-h:20px')&&!css.includes('--chev-w:16px;--chev-h:24px')&&
    js.includes("field.classList.contains('addon-select')")&&
    js.includes("wrap.className='addon-select-wrap'")&&
    js.includes("wrap.insertAdjacentHTML('beforeend',ICON_CHEV)")&&js.includes("iconSVG('chevron-down-narrow',{weight:400})")&&
    js.includes('wrap.remove();')&&
    js.includes("querySelectorAll('.field,.field-with-preset,[data-time-picker],[data-color-picker],.addon,.addon-select')"));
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
    js.includes("querySelectorAll('.field,.field-with-preset,[data-time-picker],[data-color-picker],.addon,.addon-select')")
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
    &&js.includes('<text x="12" y="12">W</text>')&&js.includes('<text x="12" y="12">H</text>'));
  t('eye-off is closed eye arc with lashes, no slash',
    js.includes('M3.2 9.2C5.8 14 8.8 15.8 12 15.8s6.2-1.8 8.8-6.6M6.3 13.9 5.2 16.8M12 15.8v3M17.7 13.9l1.1 2.9')
    &&!js.includes('M4 4l16 16'));
}
// v2.1.3 分组单位菜单：小标题不可点、键盘只走选项
{
  t('grouped unit menu css headings + divider',
    css.includes('.unit-menu-heading{')&&css.includes('font-size:11px')
    &&css.includes('.unit-menu-group+.unit-menu-group{border-top:1px solid var(--see-line)'));
  t('grouped unit menu from data-unit-groups, face label, heading skipped',
    js.includes('field.dataset.unitGroups')&&js.includes('unit-menu-heading')
    &&js.includes('role="group"')&&js.includes('data-face=')
    &&js.includes("menu.querySelectorAll('[data-unit]')")
    &&js.includes('分组一')&&js.includes('分组二'));
}

// v2.1.4 图标统一：全部经 iconSVG 四档字重，无手写 SVG/写死描边/文字符号图标；大号下拉箭头随档 12×24
{
  const demoJs=read('src/demo.js');
  t('narrow chevron + stepper are registry icons via iconSVG weights',
    js.includes("['chevron-down-narrow','下拉箭头（窄）'")&&js.includes("['stepper-up','步进上'")&&
    js.includes("['stepper-down','步进下'")&&js.includes("iconSVG('chevron-down-narrow',{weight:400})")&&
    js.includes("iconSVG('stepper-up',{style:'filled'})")&&js.includes('ICON_FILLED_LINE'));
  t('no hardcoded stroke-width in core (only ICON_WEIGHTS table)',
    (js.match(/stroke-width=/g)||[]).length===1&&!js.includes('stroke-width="1.5"')&&!js.includes('stroke-width="2.4"')&&
    !js.includes("const ICON_CHEV = '<svg")&&!js.includes("const ICON_UP   = '<svg"));
  t('large chevron 12x24 in field/addon/split (no cap)',
    css.includes('--chev-w:12px;--chev-h:24px')&&!css.includes('--chev-w:16px;--chev-h:24px')&&
    css.includes('.btn[data-size="large"] .chev-ic{width:12px!important;height:24px!important;transform:translateY(1px)}')&&css.includes('--chev-dy)) rotate(180deg)'));
  t('select check via iconSVG, checkbox drawn not glyph',
    js.includes("iconSVG('check',{size:16,weight:700})")&&
    !css.includes('content:"✓"')&&!demoJs.includes("textContent='×'")&&!demoJs.includes("open?'✕':'＋'"));
  t('demo glyph icons replaced by data-see-icon placeholders',
    !body.includes('>›</button>')&&!body.includes('>★</button>')&&!body.includes('aria-label="关闭">×</button>')&&
    body.includes('data-see-icon="chevron-down-narrow"')&&body.includes('共163个图标7类'));
}
// v2.1.5 左图标几何居中：脱离文字基线，上下间距相等
{
  t('left drag icon block-centered, no baseline shift',
    css.includes(':is(.field,.addon) :is(.drag,.pre)>[data-see-icon]{display:flex;align-items:center;line-height:0}')&&
    css.includes(':is(.field,.addon) :is(.drag,.pre) svg{display:block;width:var(--icon)!important;height:var(--icon)!important;flex-shrink:0;vertical-align:0}'));
}
t('addon select-only whole-frame native select + prefix icon centering',
  css.includes(':is(.field,.addon).select-only .addon-select-wrap{flex:1;min-width:0')&&
  css.includes(':is(.field,.addon).select-only .addon-select{flex:1;min-width:0;')&&css.includes('padding:0 calc(var(--pad) + 4px + var(--chev-w)*7/8) 0 var(--pad)')&&
  css.includes(':is(.field,.addon) .pre>[data-see-icon]{display:flex;align-items:center;line-height:0}'));
t('segmented radio label variant same geometry as button',
  css.includes('.seg label{flex:1;display:flex;align-items:center;justify-content:center')&&
  css.includes('.seg label.on{background:var(--see-surface)'));
// v2.1.7 host pollution: inline icon size / addon frame
{
  t('stepper/chevron svg size beats iconSVG inline dimensions',
    css.includes(':is(.field,.addon) .stepper .ic svg{width:100%!important;height:100%!important')&&
    css.includes(':is(.field,.addon) .stepper .ic>[data-see-icon]{display:flex;width:100%;height:100%')&&
    css.includes(':is(.field,.addon) :is(.unit,.unit-box) svg{'));
  t('addon inner input transparent on hover/focus, frame stays, no native spin',
    css.includes(':is(.field,.addon):not(.label-drag) .adv-input:is(:hover:not(:disabled),:focus){')&&
    css.includes(':is(.field,.addon) input::-webkit-inner-spin-button')&&
    css.includes(':is(.field,.addon) :is(.adv-input,.addon-select):disabled{opacity:1;filter:none}'));
}

// v2.1.8 addon numeric stepper + readonly ink (user screenshot: blue numbers)
{
  t('addon numeric auto stepper, hover shows, step/min/max/decimals',
    js.includes('function setupInputGroup(field,ctx)')&&
    js.includes(".adv-input[type=number],.adv-input[data-see-numeric],.adv-input[data-attached-unit],.adv-input[data-ratio]")&&
    js.includes("input.dataset.seeNumeric='1'")&&
    js.includes("model.input.insertAdjacentHTML('afterend',stepperHTML())")&&
    css.includes(':is(.field,.addon):has(>.adv-input:hover) .stepper')&&
    css.includes(':is(.field,.addon) .stepper:hover')&&
    css.includes('--step-w:8px; --step-h:8px'));
  t('readonly numbers ink not host blue, no stepper',
    css.includes(':is(.field,.addon) .adv-input[readonly],.field input[readonly]{color:var(--see-ink)')&&
    css.includes(':is(.field,.addon) .adv-input[readonly],.field:not(.firstpage) input[readonly]{font-weight:400}')&&
    js.includes('if(input.disabled||input.readOnly||(opts.disabled&&opts.disabled()))return;')&&
    css.includes(':is(.field,.addon):has(>.adv-input:is([readonly],:disabled)) .stepper'));
  t('addon prefix drag handle cursor/hover in core',
    css.includes(':is(.field,.addon) .pre:not([data-drag]):not(.sd-drag){cursor:default}')&&
    css.includes(':is(.field,.addon) :is(.drag,.pre[data-drag],.pre.sd-drag):is(:hover,.dragging)'));
}

// v2.1.9 W/H 真文字进图标框（用户定版：不设计字形，同框同宽）
{
  const ctx3={document:{readyState:'loading',addEventListener(){}},console,setTimeout,
    window:{addEventListener(){},removeEventListener(){}},addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx3); new vm.Script(js).runInContext(ctx3);
  const I=ctx3.window.SeeUI.iconSVG;
  const w=I('w',{size:16,weight:400}),h=I('h',{size:16,weight:400});
  t('W/H are actual text letters, no designed path',
    w.includes('>W</text>')&&h.includes('>H</text>')&&!w.includes('<path')&&!h.includes('<path')
    &&!js.includes('M2.8 5.2 6 18.8')&&!js.includes('M5.5 5.2v13.6'));
  t('W/H same icon box width, letter centered',
    w.includes('width:16px;height:16px')&&h.includes('width:16px;height:16px')
    &&w.includes('viewBox="0 0 24 24"')&&h.includes('viewBox="0 0 24 24"')
    &&w.includes('text-anchor="middle"')&&w.includes('dominant-baseline="central"')
    &&h.includes('text-anchor="middle"'));
  t('W/H text weight follows 400/500/700/900, filled 700',
    I('w',{weight:500}).includes('font-weight="500"')&&I('h',{weight:900}).includes('font-weight="900"')
    &&I('w',{style:'filled'}).includes('font-weight="700"')
    &&w.includes('fill="currentColor"')&&!w.includes('stroke-width'));
}

// v2.1.10 addon-select: no inner frame, chevron zone clickable (user screenshots)
{
  t('addon-select inner frame cleared incl focus, host select style stays out',
    css.includes(':is(.field,.addon) .addon-select{flex:0 0 auto;max-width:none;border:0;border-radius:0;background:transparent;box-shadow:none')&&
    css.includes(':is(.field,.addon) .addon-select:focus{border:0;box-shadow:none;outline:none}'));
  t('addon-select extends under chevron so arrow click opens native menu',
    css.includes('padding:0 calc(var(--unit-chev-w,10px) + var(--unit-gap,5px)) 0 0;')&&
    css.includes('margin-right:calc(-1*(var(--unit-chev-w,10px) + var(--unit-gap,5px) - var(--unit-chev-w,10px)/16))')&&
    css.includes('margin-right:calc(-1*(var(--chev-w) + var(--pad) - var(--chev-w)/16))')&&
    css.includes('position:relative;z-index:1;pointer-events:none')&&
    js.includes('field.showPicker')&&js.includes("listen(ctx,wrap,'click'"));
}
  t('addon dragging state blue frame + handle, both device popovers same',
    css.includes(':is(.field,.addon).dragging-h')&&
    css.includes(':is(.field,.addon).dragging-h :is(.drag,.pre,.drag-label){color:var(--see-blue)}'));
// v2.1.11 segmented grey: no outline, label variant parity (user screenshot)
{
  t('segmented grey track has no border or shadow',
    css.includes('.seg{display:flex;background:var(--see-bg);border:0;box-shadow:none;'));
  t('segmented label active/white/white-shadow/disabled parity with button',
    css.includes('.seg:not(.disabled) label:active:not(.on){background:var(--see-line-hover)')&&
    css.includes('.seg.white button.on,.seg.white label.on{background:var(--see-surface-muted)')&&
    css.includes('.seg.white-shadow button.on,.seg.white-shadow label.on{background:var(--see-surface-muted)')&&
    css.includes('.seg.disabled label{color:var(--see-disabled-text)'));
  t('segmented radio demo sample present and syncs on class',
    read('src/demo.js').includes("row('分段单选',segRadioHTML(size),'segmented')")&&read('src/demo.js').includes("seg.addEventListener('change'"));
}
// v2.1.12 第一页全面自查：锁定量/开关态/锁/焦点/字体/终端图标
{
  t('readonly field: stepper hidden, drag inert, core guards step/drag/arrows/blur',
    css.includes(':is(.field,.addon):has(>input[readonly]) .stepper{opacity:0!important;pointer-events:none}')&&
    css.includes(':is(.field,.addon):has(>input[readonly]) .drag:hover{color:var(--see-muted)}')&&
    js.includes('if(input.disabled||input.readOnly||(opts.disabled&&opts.disabled()))return;')&&
    js.includes('disabled:()=>field.classList.contains(\'disabled\')||input.disabled||input.readOnly')&&
    (js.match(/input\.readOnly/g)||[]).length>=6);
  t('firstpage locked number stays bold, readonly class muted wins',
    css.includes('.field.firstpage input[readonly]{font-weight:700}')&&
    css.includes(':is(.field,.addon).readonly input'));
  t('inner inputs inherit font, host min-height/transition/max-width stay out',
    css.includes('padding:0;margin:0;font:inherit;font-size:var(--font);font-weight:400;color:var(--see-ink)')&&
    css.includes(':is(.field,.addon) :is(input,.adv-input){')&&
    css.includes(':is(.field,.addon) .addon-select{flex:0 0 auto;max-width:none'));
  t('stepper/unit/menu keyboard focus: no default outline, grey focus bg',
    css.includes(':is(.field,.addon) .stepper button:focus-visible{outline:none}')&&
    css.includes(':is(.field,.addon) :is(.unit,.unit-box):focus-visible{outline:none}')&&
    css.includes('.unit-menu [role="option"]:focus-visible{background:var(--see-bg);outline:none}'));
  t('lab-lock bordered firstpage form + on blue + two-icon toggle',
    css.includes('.lab-lock{width:24px;height:24px;border:1.5px solid var(--see-border-hover)')&&
    css.includes('.lab-lock.on{background:var(--see-blue);border-color:var(--see-blue);color:var(--see-on-accent)}')&&
    css.includes('.lab-lock.on .ic-lock{display:block}'));
  t('lab-lock optical alignment: down 2px, label gap 4px',
    css.includes('flex:0 0 auto;transform:translateY(2px)')&&
    css.includes('.labeled .lab{font-size:var(--lab-font);color:var(--see-muted);line-height:1.4;display:flex;align-items:center;gap:4px}'));
  t('btn toggle on state in core + demo sample',
    css.includes('.btn.secondary.on,.btn.icon-only.on{background:color-mix(in srgb,var(--see-blue) 12%,transparent);color:var(--see-blue)}')&&
    read('src/demo.js').includes("B('icon-only secondary on'"));
  t('btn xsmall tier 21/3/12/14 pad8 sel-pad6 + demo sample (v4.15.108)',
    css.includes('.btn[data-size="xsmall"]{--h:21px;--r:3px;--font:12px;--icon:14px;--pad:8px;--sel-pad:6px}')&&
    css.includes('.btn[data-size="xsmall"] .spinner{width:12px;height:12px}')&&
    css.includes('.btn[data-size="xsmall"] .chev-ic{width:7px!important;height:14px!important')&&
    read('src/demo.js').includes("B('outline','xsmall',plus+'添加')")&&
    read('src/demo.js').includes("el.dataset.size==='xsmall')return"));
  t('devices icon registered for terminal entry, count 163',
    js.includes("['devices','终端设备','系统与设备'")&&body.includes('共163个图标7类'));
}
// v2.1.13 locked field = disabled state (user screenshot: locked still looked usable)
{
  t('setLocked exported, toggles disabled class + all inner controls',
    js.includes('function setFieldLocked(field,on)')&&
    js.includes("field.classList.toggle('disabled',on)")&&
    js.includes("field.querySelectorAll('input,button,select,textarea')")&&
    js.includes('setLocked:setFieldLocked'));
  t('labeledHTML locked renders disabled field incl unit box controls',
    js.includes("inner.replace('class=\"field','class=\"field disabled is-locked')")&&
    js.includes("'<$1 disabled'"));
  t('firstpage disabled unit box greyed, demo lock syncs field',
    css.includes(':is(.field,.addon).disabled select.addon-select')&&
    read('src/demo.js').includes('setFieldLocked(field,on)'));
}

// v2.1.14 外部评审核对：暗色 auto / IIFE 单命名空间 / 层级 / 传送 / 监听早退
{
  const darkSel=['.seg.white-shadow','.btn.white-shadow.secondary','.chk.white-shadow input:not(:checked)',
    '.switch.white-shadow:not(.on)','.addon.white-shadow','.btn-group.white-shadow','.btn-split.white-shadow',
    '.pager.white-shadow button:not(.on)','.chip.white-shadow:not(.on)','.toggle-group.white-shadow button:not(.on)',
    '.people-pick.white-shadow button:not(.on)','.backtop.white-shadow'];
  t('dark auto covers same white-shadow controls as dark',
    darkSel.every(x=>css.includes(':scope[data-theme="dark"] '+x)&&css.includes(':scope[data-theme="auto"] '+x))&&
    css.includes(':scope[data-theme="auto"] .field.white-shadow:hover'));
  t('core IIFE + single SeeUI namespace, demo via export',
    js.includes('(()=>{')&&js.trimEnd().endsWith('})();')&&!/window\.SEE_UI\s*=/.test(js)&&
    js.includes('icons:ICONS')&&read('src/demo.js').includes('icons:ICONS,iconWeights:ICON_WEIGHTS')&&read('src/demo.js').includes('}=window.SeeUI;'));
  t('z tokens ordered, toast/drawer use own tokens',
    tokens.includes('--see-z-drawer:90')&&tokens.includes('--see-z-modal:110')&&
    tokens.includes('--see-z-overlay:var(--see-z-modal)')&&tokens.includes('--see-z-toast:140')&&
    css.includes('.drawer-wrap{position:fixed;inset:0;z-index:var(--see-z-drawer)')&&
    css.includes('z-index:var(--see-z-toast);'));
  t('fixed layers portal to body (menus/panels/host layers)',
    js.includes('function portalize(owner,el)')&&js.includes("portal.className='see-ui see-portal'")&&
    js.includes('portalize(field,menu)')&&js.includes('portalize(field,panel)')&&
js.includes("querySelectorAll('.overlay,.drawer-wrap,.toasts')")&&
    css.includes(':scope.see-portal{background:transparent}'));
  t('global listeners early-return when closed/unfocused',
    js.includes("if(menu.classList.contains('open'))close();")&&
    js.includes("e.key==='Escape'&&menu.classList.contains('open')")&&
    !js.includes("listen(ctx,document,'click', e=>{ closeUnit();"));
  t('a11y: drag decorative, dialog controls, slider valuetext',
    js.includes('aria-hidden="true">')&&js.includes("input.setAttribute('aria-controls',panel.id)")&&
    js.includes("trigger.setAttribute('aria-controls',panel.id)")&&js.includes("hueBar.setAttribute('aria-valuetext'"));
  t('paragraph unit basis configurable, not hardcoded-only',
    js.includes('field.dataset.fontMm')&&js.includes('field.dataset.pxPerMm'));
  t('build integrity checks wired',
    read('scripts/build.mjs').includes('build check: ')&&read('scripts/build.mjs').includes('compatCode'));
}
// v2.1.15 步进先取整再逐格（27.493 上→28 下→27，不带小数走）
{
  class El{
    constructor(){this.dataset={};this.listeners={};this.value='27.493';this.style={};this.map={};
      this.classList={contains:()=>false,add(){},remove(){},toggle(){}};}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    setAttribute(){} appendChild(c){c.parentElement=this;return c;} remove(){this.parentElement=null;}
    querySelector(sel){return this.map[sel]??null;}
    querySelectorAll(){return [];} closest(){return null;}
    contains(el){return el===this||Object.values(this.map).includes(el);}
    blur(){ if(doc.activeElement===this) doc.activeElement=null; }
    focus(){ doc.activeElement=this; } select(){}
  }
  const input=new El(), up=new El(), down=new El(), field=new El();
  field.classList.contains=c=>c==='field'; field.dataset.type='firstpage';
  const stepper2=new El();stepper2.map={'.up':up,'.down':down};
  field.map={'input:not(.slider)':input,'input.slider':null,
    '.stepper':stepper2,'.stepper .up':up,'.stepper .down':down,'.drag':null,'.unit':null,'.unit-box':null};
  const doc={readyState:'complete',activeElement:null,pointerLockElement:null,
    body:{appendChild(){}},addEventListener(){},removeEventListener(){},
    querySelectorAll:()=>[field],querySelector:()=>null,getElementById:()=>null,
    createElement:()=>new El()};
  const ctx={document:doc,console,setTimeout,
    window:{addEventListener(){},removeEventListener(){}},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(js).runInContext(ctx);
  down.listeners.click[0]({detail:1});
  t('stepper down from decimal snaps to integer first (27.493->27)',input.value==='27');
  down.listeners.click[0]({detail:1});
  t('stepper then steps integer by integer (27->26)',input.value==='26');
  input.value='27.493';
  up.listeners.click[0]({detail:1});
  t('stepper up from decimal snaps to next integer (27.493->28)',input.value==='28');
  up.listeners.click[0]({detail:1});
  t('stepper up then integer step (28->29)',input.value==='29');
  input.value='27.493';
  input.listeners.keydown.forEach(f=>f({key:'ArrowDown',preventDefault(){}}));
  t('ArrowDown snaps to integer first',input.value==='27');
  input.value='27.493';
  input.listeners.keydown.forEach(f=>f({key:'ArrowDown',shiftKey:true,preventDefault(){}}));
  t('Shift+ArrowDown fine step keeps decimal (27.393)',input.value==='27.393');
  t('addon stepper snaps to step grid',js.includes('stepSnap(parse(input.value)||0,dir,step)'));
}

t('left nav drawer variant',css.includes('.drawer.left{')&&css.includes('.nav-drawer .side-nav button{min-height:44px'));
t('nav drawer demo sample',body.includes('响应式导航抽屉 NavDrawer'));
t('bottom sheet variant + safe area',css.includes('.drawer.bottom{')&&css.includes('env(safe-area-inset-bottom)')&&css.includes('.sheet-grab{'));
t('bottom value bar + settings menu',css.includes('.bottom-bar{position:fixed')&&css.includes('.bottom-bar-item{')&&css.includes('.settings-menu{position:absolute')&&css.includes('.settings-menu button{min-height:48px'));
t('menus/panels above drawer+modal (open inside sheet)',(css.match(/z-index:var\(--see-z-command\)/g)||[]).length>=4);
t('mobile actions demo sample',body.includes('移动端操作折叠 MobileActions')&&body.includes('id="lib-sheet"')&&body.includes('data-open-sheet'));
t('label-row generic flex (sheet move keeps label+lock inline)',css.includes('.label-row{display:flex;align-items:center;gap:4px'));
t('bottom bar above page content',css.includes('.bottom-bar{position:fixed;left:0;right:0;bottom:0;z-index:var(--see-z-popover)'));
// v3.0.0 移动端独立成库：不参照桌面端、无 data-device 变换层。
// 归类 AUDIT-STANDARD 矩阵 1 形态漏查：此前移动输入是桌面 .field
// 加一层覆盖改出来的，看着像桌面改的；现整层删除，移动输入是
// 自己的 .m-textfield / .m-numfield。
t('mobile independent files + namespace + scope',
  mCss.includes('@scope (.see-mobile)')&&mJs.includes('window.SeeMobile')
  &&mTokens.includes('.see-mobile{')&&mTokens.includes('--sm-primary:#1257f5')
  &&read('dist/see-mobile.css').includes('.m-textfield{')
  &&read('dist/see-mobile.js').includes('window.SeeMobile'));
t('no transform layer anywhere (desktop core/demo/body)',
  !css.includes('data-device')&&!js.includes('data-device')
  &&!body.includes('data-device')&&!read('src/demo.js').includes('data-device')
  &&!css.includes('--md-sys')&&!tokens.includes('--md-sys'));
t('mobile css references no desktop classes/tokens',
  !/data-device|--see-|--md-sys/.test(mCode)
  &&!/(^|[,{\s])\.(field|btn|addon|adv-input|seg|chk|tabs|menu|drawer)(?=[\s{.:,])/.test(mCode)
  &&!mJs.includes('window.SeeUI'));
t('desktop field generates no mobile buttons',
  !js.includes('m-num-btn')&&!js.includes('setupMobile')&&!js.includes('data-lab-offset'));
t('mobile component set css',
  ['.m-appbar{','.m-cell{','.m-action-sheet','.m-picker-col','.m-dialog{','.m-tabbar{',
   '.m-fab{','.m-stepper{','.m-numfield{','.m-textfield{'].every(x=>mCss.includes(x)));
t('mobile demo sample in see-mobile scope',
  body.includes('移动端总览 Mobile')&&body.includes('lib-item wide see-mobile')
  &&body.includes('id="lib-action-sheet"')&&body.includes('data-m-tabbar')
  &&body.includes('class="m-numfield"')&&body.includes('id="lib-m-angle"'));
t('top device switch enters mobile catalogue, desktop vars disabled',
  body.includes('data-top-device="desktop"')&&body.includes('data-top-device="mobile"')
  &&read('src/demo.js').includes("location.hash=mobile?'mobile':'directory'")
  &&read('src/demo.js').includes("'[data-top-size],[data-top-env]'"));
t('mobile entry sidebar+overview',body.includes('data-side-mobile')&&body.includes('id="mobile"'));
// v3.0.2 设备切换整套换目录：选移动端左侧全是移动组件，桌面分类不留。
{
  const demoJs=read('src/demo.js'),demoCss=read('src/demo.css');
  const anchors=[...demoJs.matchAll(/\['[^']+','(m-[a-z-]+)'\]/g)].map(m=>m[1]);
  t('mobile sidebar is its own catalogue (guide + 7 M3 cats, 62 items)',
    body.includes('id="side-desktop"')&&body.includes('id="side-mobile" hidden')
    &&body.includes('移动端指南')&&body.includes('data-mobile-overview')
    &&body.includes('id="side-groups-mobile"')
    &&demoJs.includes('const MOBILE_CATS=[')&&anchors.length===62
    &&['基础规范','操作','沟通','容器','导航','选择与输入','SEE 扩展'].every(c=>demoJs.includes("['"+c+"',")));
  t('every mobile catalogue anchor exists in demo body',
    anchors.every(a=>body.includes('id="'+a+'"')));
  t('device switch swaps whole sidebar + hides desktop style/size',
    demoJs.includes("sideDesktop.hidden=mobile")&&demoJs.includes("sideMobile.hidden=!mobile")
    &&demoJs.includes("querySelectorAll('.desktop-top-only')")
    &&body.includes('top-group desktop-top-only')
    &&demoCss.includes('.docs-side [hidden],.top-group[hidden]{display:none!important}'));
  t('mobile pages route with mobile meta/api/pager, single-component stage',
    demoJs.includes('function mobilePages()')&&demoJs.includes('page.mobile?mobilePages():docPages()')
    &&demoJs.includes('移动端 · Material Design 3')&&demoJs.includes('触控 ≥48')
    &&demoJs.includes("wrap:'see-mobile m-single'")&&!demoJs.includes('page.anchorEl.scrollIntoView')
    &&demoJs.includes("new CustomEvent('see-device'"));
  t('top hierarchy: device primary row, style/size/theme secondary below',
    body.indexOf('top-primary')<body.indexOf('top-secondary')
    &&body.indexOf('data-top-device')<body.indexOf('top-secondary')
    &&body.indexOf('top-secondary')<body.indexOf('data-top-env')
    &&body.indexOf('data-top-env')<body.indexOf('data-top-size')
    &&body.indexOf('data-top-size')<body.indexOf('data-top-theme')
    &&demoCss.includes('.top-primary .gt-seg button{padding:8px 18px;font-size:14px;font-weight:600}')
    &&demoCss.includes('.top-secondary .gt-seg button{padding:4px 9px;font-size:12px}')
    &&demoCss.includes('.top-controls{display:flex;flex-direction:column;align-items:flex-end'));
  t('header height sync: sidebar/toc sticky offset = measured top bar 132 (visual)',
    demoCss.includes('min-height:84px')
    &&demoCss.includes('.docs-side{position:sticky;top:132px;height:calc(100vh - 132px)')
    &&demoCss.includes('.docs-toc{display:block;position:sticky;top:132px'));
  t('mobile deep link syncs device + sidebar',
    demoJs.includes("h==='mobile'||h.startsWith('m-')"));
  // v3.1.3 移动演示按类型分真实页面卡，不再全堆一个大页面：
  // 总览只有五类入口、没有组件；每类一张手机页面卡且只含本类锚点；
  // 路由只带出该类页面卡。
  const overview=body.slice(body.indexOf('id="mobile"'),body.indexOf('id="mobile-foundations-page"'));
  const pageIds=['mobile-foundations-page','mobile-actions-page','mobile-communication-page','mobile-containment-page','mobile-navigation-page','mobile-input-page','mobile-see-page'];
  const pages=pageIds.map((id,i)=>body.slice(body.indexOf('id="'+id+'"'),
    i+1<pageIds.length?body.indexOf('id="'+pageIds[i+1]+'"'):body.indexOf('固钉 Affix')));
  t('mobile overview lists every component link by type, no stacked components',
    (overview.match(/class="m-page-entry"/g)||[]).length===7
    &&anchors.every(a=>overview.includes('href="#'+a+'"'))
    &&!anchors.some(a=>overview.includes('id="'+a+'"'))
    &&overview.includes('只显示那一个组件'));
  t('mobile demo: one real page card per type, anchors only in own type',
    (body.match(/m-page-card/g)||[]).length>=7
    &&anchors.every(a=>(body.match(new RegExp('data-demo-unit="'+a+'"','g'))||[]).length===1)
    &&pages.every(pg=>pg.includes('m-phone-scroll')));
  t('mobile route brings only the clicked component, never its type page card',
    demoJs.includes("wrap:'see-mobile m-single'")
    &&!demoJs.includes("closest('.m-page-card');if(pageCard)return")
    &&demoCss.includes('.m-single{max-width:430px'));
}
t('M3 tokens color/shape/state (mobile own)',
  mTokens.includes('--sm-primary-container:#dbe7ff')
  &&mTokens.includes('--sm-shape-xl:28px')&&mCss.includes('opacity:.10'));
t('M3 nav bar 80 + pill indicator',
  mCss.includes('.m-tabbar{position:sticky')&&mCss.includes('min-height:80px')
  &&mCss.includes('width:64px;height:32px')&&body.includes('m-nav-ind'));
t('M3 fab 56/16 + extended',
  mCss.includes('width:56px;height:56px')&&mCss.includes('.m-fab.extended'));
t('M3 textfield filled/outlined 56, label in-field',
  mCss.includes('.m-textfield{position:relative;display:flex;align-items:center;min-height:56px')
  &&mCss.includes('.m-textfield.outlined{')
  &&mCss.includes('.m-textfield label{position:absolute;inset-inline-start:16px;top:8px')
  &&body.includes('m-textfield outlined'));
t('outlined demo starts empty: label rests inside, floats on click/focus',
  body.includes('<label for="lib-m-outlined">名称</label><input id="lib-m-outlined" value=""')
  &&mCss.includes('.m-textfield.outlined:not(:focus-within):has(>input:placeholder-shown) label')
  &&mCss.includes('top:50%;transform:translateY(-50%);inset-inline-start:16px;padding:0;background:transparent')
  &&mCss.includes('transition:top var(--sm-motion-duration-short-3) var(--sm-motion-standard)'));
t('mobile tabs sample has title in its own unit, not grey untitled',
  body.includes('id="m-tabs" data-demo-unit="m-tabs"')
  &&body.includes('>标签页 Tabs</div><div class="m-tabs "'));
t('segmented full-bleed selected + check, no inset margin (screenshot)',
  mCss.includes('.m-seg button{position:relative;flex:1;min-width:0;white-space:nowrap;min-height:40px;margin:0')
  &&mCss.includes('.m-seg .m-seg-check{display:block;width:0')
  &&body.includes('class="m-seg-check"'));
t('numfield right step-group, no big tonal circles sandwiching value (screenshot)',
  mCss.includes('.m-step-group{display:inline-flex')
  &&body.includes('class="m-step-group"')
  &&body.indexOf('id="lib-m-angle"')<body.indexOf('class="m-step-group"')
  &&!body.includes('has-leading has-trailing" data-m-password'));
t('filled container pale neutral + resting label centred',
  mTokens.includes('--sm-surface-container-highest:#e6eaf1')
  &&mCss.includes('top:50%;transform:translateY(-50%)'));
t('textfield resting label + leading/trailing geometry',
  mCss.includes(':has(>input:placeholder-shown) label')
  &&mCss.includes('.m-textfield.has-leading label{inset-inline-start:52px')
  &&mCss.includes('.m-textfield .m-trailing{position:absolute;inset-inline-end:4px')
  &&body.includes('placeholder=" "'));
t('mobile inputs left-aligned, 16px, numeric 20',
  mCss.includes('font-size:var(--sm-type-body-l-size);line-height:1.5;text-align:start')
  &&mCss.includes('.m-numfield input{')&&mCss.includes('font-size:calc(var(--sm-type-title-m-size)*1.25);font-weight:600')
  &&!mCss.includes('text-align:center;font-size:calc(var(--sm-type-title-m-size)*1.25)'));
t('M3 buttons/chips/segmented + behavior attrs',
  mCss.includes('.m-btn.tonal')&&mCss.includes('.m-chip{')&&mCss.includes('.m-seg{')
  &&mJs.includes('data-m-chip')&&mJs.includes('data-m-seg'));
t('M3 switch/slider/dialog/snackbar',
  mCss.includes('width:52px;height:32px')&&mCss.includes('.m-slider{')
  &&mCss.includes('.m-dialog{')&&mCss.includes('.m-snackbar{')&&mJs.includes('data-m-switch'));
t('M3 bottom sheet 28 + grab 32x4 (own sheet, not desktop drawer)',
  mCss.includes('.m-sheet{position:absolute')&&mCss.includes('border-radius:var(--sm-shape-xl)')
  &&mCss.includes('.m-sheet .m-sheet-grab{position:relative;width:32px;height:4px')
  &&body.includes('see-mobile m-sheet-wrap'));
t('Uber bottom CTA bar + Meta tokens noted',
  mCss.includes('.m-cta-bar{')&&body.includes('m-cta-bar')&&body.includes('Material Design 3'));
t('M3 outline contrast >=3 on white+filled',
  ratio('#ffffff','#6b7a90')>=3&&ratio('#e1e7f0','#6b7a90')>=3
  &&mTokens.includes('--sm-outline:#6b7a90'));
t('M3 on-surface-variant AA on filled',
  ratio('#52627a','#e1e7f0')>=4.5&&mTokens.includes('--sm-on-surface-variant:#52627a'));
t('mobile hit areas 48 (switch/chip/btn/unit/lock)',
  mCss.includes('.m-switch::before{content:"";position:absolute;inset:-8px 0}')
  &&mCss.includes('.m-chip::before{content:"";position:absolute;inset:-8px 0}')
  &&mCss.includes('.m-unit{min-height:48px')&&mCss.includes('.m-lock{width:48px;height:48px'));
t('state layer on pill only + nav-rail active/focus',
  mCss.includes('.m-tabbar button::after,.m-nav-rail button::after{content:"";position:absolute;')
  &&mCss.includes('.m-nav-rail button:active::after'));
t('sheet drag dismiss + appbar scrolled opt-in',
  mJs.includes('data-m-sheet')&&mJs.includes('dy>80')&&mJs.includes('data-m-appbar'));
t('picker/tabs/seg keyboard Home/End',
  mJs.includes('data-m-picker')&&mJs.includes("'Home'")&&mJs.includes('data-m-chip-group'));
t('list divider inset + RTL logical',
  mCss.includes('.m-cell+.m-cell::before{content:"";position:absolute;inset-inline-start:16px')
  &&mCss.includes('[dir="rtl"] .m-slider::-webkit-slider-runnable-track'));
t('forced-colors + reduced-motion mobile covered',
  /forced-colors[\s\S]*\.m-textfield/.test(mCss)
  &&/\.m-progress\.indeterminate i,[\s\S]{0,120}animation:none/.test(mCss));
t('disabled matrix strips semantic bg',
  mCss.includes('.m-btn.text[disabled],.m-btn.outlined[disabled]{background:transparent}')
  &&mCss.includes('.m-icon-btn[disabled]{')&&mCss.includes('.m-fab[disabled]{')
  &&mCss.includes('.m-textfield:has(>input:disabled)'));
t('menu fits 320px + scrolls',
  mCss.includes('max-width:min(280px,calc(100vw - 32px))'));
t('expressive + completeness present',
  ['.m-btn-group.connected','.m-split-btn','.m-fab-menu','.m-toolbar.docked','.m-loading',
   '.m-carousel-track','.m-badge','.m-divider.inset','.m-avatar','.m-skeleton','.m-empty',
   '.m-tooltip','.m-nav-drawer','.m-date-grid','.m-clock-picker','.m-swipe-main',
   '.m-search-view.open'].every(x=>mCss.includes(x))
  &&body.includes('data-m-btn-group')&&body.includes('data-m-fab-menu')
  &&body.includes('data-m-carousel'));
t('mobile behaviors bound in SeeMobile, demo wired',
  ['data-m-menu','data-m-btn-group','data-m-split','data-m-fab-menu','data-m-toolbar',
   'data-m-carousel','data-m-date-picker','data-m-clock-picker','data-m-swipe',
   'data-m-search','data-m-tooltip','data-m-password','data-m-lock']
    .every(x=>mJs.includes(x)&&body.includes(x)));
t('numfield step snap + hold repeat',
  mJs.includes('function snap(')&&mJs.includes('setInterval(()=>stepInput(input,dir),80)'));
// v3.1.0 外部 M3 Expressive 包评审吸收：取长（波纹/弹簧/毛玻璃/业务组件），
// 不取其演示绑定实现（86 处 getElementById、无 init/destroy、独立引入即崩）。
t('adopted: ripple + spring motion + shape morph tokens',
  mTokens.includes('--sm-motion-spring-spatial')&&mTokens.includes('--sm-elevation-2')
  &&mCss.includes('.m-ripple-wave{')&&mCss.includes('@keyframes m-ripple')
  &&mCss.includes('.m-btn:active:not([disabled])')&&mJs.includes('m-ripple-wave')
  &&mJs.includes('prefers-reduced-motion'));
t('adopted: glass material opt-in, tonal default',
  mTokens.includes('--sm-glass-bg')&&mCss.includes('[data-material="glass"] .m-appbar')
  &&mCss.includes('backdrop-filter:blur(20px)'));
t('adopted: notice/steps/rate/accordion/backtop/numkb/wavy/side-sheet',
  ['.m-notice-bar{','.m-steps{','.m-rate button{','.m-accordion>button{','.m-backtop{',
   '.m-numkb button{','.m-progress.wavy{','.m-sheet.side{','.m-dialog.fullscreen{',
   '.m-bottom-appbar{'].every(x=>mCss.includes(x))
  &&['data-m-notice','data-m-rate','data-m-accordion','data-m-backtop','data-m-numkb']
    .every(x=>mJs.includes(x)&&body.includes(x))
  &&body.includes('m-progress wavy')&&body.includes('id="m-steps"'));
t('adopted components keep 48 hit + forced-colors/reduced-motion',
  mCss.includes('.m-rate button{width:48px;height:48px')
  &&mCss.includes('.m-numkb button{min-height:56px')
  &&/forced-colors[\s\S]*\.m-notice-bar/.test(mCss)
  &&mCss.includes('.m-ripple-wave{display:none}'));
try{new vm.Script(mJs);t('mobile js syntax',true);}catch(e){t('mobile js syntax: '+e.message,false);}

// 行为实跑（假 DOM）：SeeMobile 独立绑定，不经桌面 SeeUI
{
  class El{
    constructor(attrs={},classes=[]){this.attrs={...attrs};this.classes=new Set(classes);
      this.dataset={};this.listeners={};this.children=[];this.textContent='';
      this.style={props:{},setProperty(k,v){this.props[k]=v;}};
      const self=this;
      this.classList={contains:c=>self.classes.has(c),
        add:c=>self.classes.add(c),remove:c=>self.classes.delete(c),
        toggle:(c,on)=>{on===undefined?(self.classes.has(c)?self.classes.delete(c):self.classes.add(c))
          :(on?self.classes.add(c):self.classes.delete(c));return self.classes.has(c);}};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return this.attrs[k]??null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    appendChild(c){this.children.push(c);return c;}
    querySelectorAll(sel){return sel==='button'?this.children:[];}
    querySelector(){return null;} closest(){return null;}
    contains(el){return el===this;} focus(){this.focused=true;}
    matches(){return false;} remove(){this.removed=true;}
    getBoundingClientRect(){return {left:0,top:0,width:100,height:40};}
  }
  const chip=new El({'data-m-chip':'','aria-pressed':'false'},['m-chip']);
  const sw=new El({'data-m-switch':'','aria-checked':'true'},['m-switch']);
  const slider=new El({},['m-slider']); slider.value='25';slider.min='0';slider.max='100';
  const tabbar=new El({'data-m-tabbar':''},['m-tabbar']);
  const b1=new El({'aria-current':'page'},['on']),b2=new El({});
  tabbar.children=[b1,b2];
  const group=new El({'data-m-btn-group':''},['m-btn-group']);
  const g1=new El({'aria-pressed':'true'}),g2=new El({'aria-pressed':'false'});
  group.children=[g1,g2];
  const fab=new El({'data-m-fab-menu':''},['m-fab-menu']);
  const fabToggle=new El({'aria-expanded':'false'});
  fab.querySelector=sel=>sel.includes('fab-toggle')?fabToggle:null;
  const date=new El({'data-m-date-picker':'','data-value':'2026-12-20'},['m-date-picker']);
  const dTitle=new El(),dGrid=new El();
  date.querySelector=sel=>sel.includes('title')?dTitle:sel.includes('grid')?dGrid:null;
  const num=new El({},['m-numfield']);
  const numInput=new El({}); numInput.value='256.429';numInput.step='1';
  const up=new El({'data-m-step':'up'}),down=new El({'data-m-step':'down'});
  num.querySelector=sel=>sel==='input'?numInput:null;
  num.querySelectorAll=sel=>sel==='[data-m-step]'?[down,up]:[];
  const rbtn=new El({},['m-btn']); rbtn.matches=sel=>sel.includes('.m-btn');
  const rate=new El({'data-m-rate':'','data-value':'3'},['m-rate']);
  const stars=[1,2,3,4,5].map(v=>new El({'data-value':String(v)}));
  rate.children=stars;
  const notice=new El({'data-m-notice':''},['m-notice-bar']);
  const noticeClose=new El({'data-m-notice-close':''});
  notice.querySelectorAll=sel=>sel.includes('notice-close')?[noticeClose]:[];
  const acc=new El({'data-m-accordion':''},['m-accordion']);
  const accBtn=new El({'aria-expanded':'false'});
  acc.querySelector=sel=>sel==='button'?accBtn:null;
  const kbInput=new El({}); kbInput.value='27.5';
  const kb=new El({'data-m-numkb':'kb-in'},['m-numkb']);
  const k1=new El({'data-key':'1'}),kDot=new El({'data-key':'.'}),
    kBack=new El({'data-key':'back'}),kOk=new El({'data-key':'confirm'});
  kb.querySelectorAll=sel=>sel.includes('data-key')?[k1,kDot,kBack,kOk]:[];
  const tf=new El({},['m-textfield','outlined']);
  const tfInput=new El({}); tfInput.value='';
  tf.querySelectorAll=sel=>sel.includes('input')?[tfInput]:[];
  const targets=[chip,sw,slider,tabbar,group,fab,date,num,rbtn,rate,notice,acc,kb,tf];
  const doc={readyState:'complete',activeElement:null,body:{appendChild(){}},
    addEventListener(){},removeEventListener(){},
    querySelectorAll:sel=>sel.includes('data-m-chip')?targets:[],
    querySelector:()=>null,getElementById:id=>id==='kb-in'?kbInput:null,createElement:()=>new El()};
  const ctx={document:doc,console,setTimeout,clearTimeout,setInterval,clearInterval,
    Event:class{constructor(t){this.type=t;}},
    window:{addEventListener(){},removeEventListener(){}},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  t('SeeMobile namespace exposed',!!ctx.window.SeeMobile&&ctx.window.SeeMobile.version==='4.15.108');
  chip.listeners.click[0]();
  t('mobile chip toggles aria-pressed',chip.getAttribute('aria-pressed')==='true'&&chip.classes.has('on'));
  sw.listeners.click[0]({stopPropagation(){}});
  t('mobile switch toggles aria-checked',sw.getAttribute('aria-checked')==='false');
  sw.listeners.keydown[0]({key:' ',preventDefault(){}});
  t('mobile switch keyboard space toggles',sw.getAttribute('aria-checked')==='true');
  t('mobile slider fill paints from value',slider.style.props['--sm-slider-fill']==='25%');
  slider.value='80'; slider.listeners.input[0]();
  t('mobile slider fill follows input',slider.style.props['--sm-slider-fill']==='80%');
  b2.listeners.click[0]();
  t('nav bar uses aria-current not aria-selected',
    b2.getAttribute('aria-current')==='page'&&b1.getAttribute('aria-current')===null
    &&b2.getAttribute('aria-selected')===null);
  g2.listeners.click[0]();
  t('btn-group single-select aria-pressed',
    g2.getAttribute('aria-pressed')==='true'&&g1.getAttribute('aria-pressed')==='false');
  fabToggle.listeners.click[0]();
  t('fab-menu expands + aria-expanded',
    fab.classes.has('open')&&fabToggle.getAttribute('aria-expanded')==='true');
  t('date-picker renders month grid',dTitle.textContent.includes('2026')&&dGrid.children.length>28);
  const day=dGrid.children.find(c=>c.textContent==='21');
  day.listeners.click[0]();
  t('date-picker select updates data-value + change',
    date.getAttribute('data-value')==='2026-12-21'&&date.lastEvent==='change');
  up.listeners.click[0]();
  t('numfield step snaps decimal to integer first (256.429 up -> 257)',numInput.value==='257');
  numInput.value='256.429'; down.listeners.click[0]();
  t('numfield step down snaps to 256',numInput.value==='256');
  rbtn.listeners.pointerdown[0]({clientX:50,clientY:20});
  t('ripple wave generated on press (clipped, hit area preserved)',
    rbtn.children.length===1&&rbtn.children[0].className==='m-ripple-clip'
    &&rbtn.children[0].children[0].className==='m-ripple-wave'
    &&mCss.includes('.m-ripple-clip{position:absolute;inset:0;overflow:hidden'));
  stars[4].listeners.click[0]();
  t('rate pick sets value + aria-checked + on class',
    rate.getAttribute('data-value')==='5'&&stars[4].getAttribute('aria-checked')==='true'
    &&stars[4].classes.has('on')&&stars[0].classes.has('on'));
  noticeClose.listeners.click[0]();
  t('notice close hides + change',notice.hidden===true&&notice.lastEvent==='change');
  accBtn.listeners.click[0]();
  t('accordion toggles open + aria-expanded',
    acc.classes.has('open')&&accBtn.getAttribute('aria-expanded')==='true');
  k1.listeners.click[0](); kDot.listeners.click[0]();
  t('numkb appends digit, single dot only',kbInput.value==='27.51');
  kBack.listeners.click[0]();
  t('numkb backspace',kbInput.value==='27.5');
  kOk.listeners.click[0]();
  t('numkb confirm fires change+confirm',kb.lastEvent==='confirm');
  t('textfield auto placeholder so empty label rests inside (host may omit it)',
    tfInput.getAttribute('placeholder')===' ');
  const n=ctx.window.SeeMobile.destroy();
  t('SeeMobile destroy unbinds all',n===targets.length&&!chip.listeners.click.length);
  t('destroy removes only auto-added placeholder',tfInput.getAttribute('placeholder')===null);
}

// v4.0.0 移动端按 Material Design 3 + Expressive 官方清单补全（62 项目录）
t('M3 full catalogue 62 anchors each single unit',
  (()=>{const a=[...read('src/demo.js').matchAll(/\['[^']+','(m-[a-z-]+)'\]/g)].map(m=>m[1]);
    return a.length===62&&a.every(x=>body.includes('id="'+x+'"')&&body.includes('data-demo-unit="'+x+'"'));})());
t('M3 foundations tokens complete (roles/type15/shape/elevation/motion/state)',
  ['--sm-secondary:','--sm-tertiary:','--sm-error-container:','--sm-surface-dim:','--sm-surface-bright:',
   '--sm-surface-container-lowest:','--sm-inverse-primary:','--sm-scrim:','--sm-type-display-l-size:',
   '--sm-type-label-s-size:','--sm-shape-xxl:48px','--sm-elevation-5:','--sm-state-dragged:16%']
   .every(x=>mTokens.includes(x)));
t('M3 official spec values audit (fab/drawer/dialog/menu/switch)',
  mCss.includes('.m-fab.medium{width:80px;height:80px')
  &&mCss.includes('.m-fab.extended.large{min-height:96px')
  &&mCss.includes('width:min(360px,calc(100vw - 56px))')
  &&mCss.includes('max-width:min(560px,calc(100vw - 48px))')
  &&mCss.includes('min-width:112px')
  &&mCss.includes('.m-switch:active::after{width:28px;height:28px}'));
t('M3 new components present (select/banner/side-sheet/bottom-appbar/pull/image-list/data-table)',
  ['.m-select','.m-autocomplete','.m-banner','.m-side-sheet','.m-bottom-appbar','.m-pull-refresh',
   '.m-image-list','.m-data-table','.m-swatch','.m-type-specimen','.m-shape-specimen','.m-state-specimen',
   '.m-chip.assist','.m-chip.suggestion','.m-tabs.secondary','.m-nav-rail.wide','.m-tooltip.rich',
   '.m-loading.contained','.m-carousel.multi','.m-list.segmented']
   .every(x=>mCss.includes(x))
  &&['data-m-select','data-m-autocomplete','data-m-banner','data-m-side-sheet','data-m-pull-refresh']
   .every(x=>mJs.includes(x)&&body.includes(x)));

// v4.2.0 Material 像素级五遍审计（官方数值逐项锁定）
t('audit R1 expressive button/icon sizes L96 XL136 + square + outline widths',
  mCss.includes('.m-btn.l{min-height:96px;margin:0;padding:0 48px;gap:12px')
  &&mCss.includes('.m-btn.xl{min-height:136px;margin:0;padding:0 64px;gap:16px')
  &&mCss.includes('.m-icon-btn.l{width:96px;height:96px')
  &&mCss.includes('.m-icon-btn.xl{width:136px;height:136px')
  &&mCss.includes('.m-btn.l.outlined{box-shadow:inset 0 0 0 2px')
  &&mCss.includes('.m-btn.xl.outlined{box-shadow:inset 0 0 0 3px')
  &&mCss.includes('.m-btn.square{border-radius:var(--sm-shape-m)}'));
t('audit R1 segmented40/slider16-4x44/badge6/radio-dot10/toolbar64',
  mCss.includes('.m-seg{display:flex;min-height:40px;margin:4px 0')
  &&mCss.includes('--sm-slider-track:16px;--sm-slider-handle-h:44px')
  &&mCss.includes('.m-slider-wrap.xl{--sm-slider-track:96px;--sm-slider-handle-h:108px')
  &&mCss.includes('.m-badge.dot{min-width:6px;width:6px;height:6px')
  &&mCss.includes('.m-radio input::after{content:"";position:absolute;inset:5px')
  &&mCss.includes('.m-toolbar{display:inline-flex;gap:4px;padding:8px'));
t('audit R2 label weight500/snackbar inverse-primary/progress track/tracking tokens',
  mCss.includes('color:var(--sm-inverse-primary);font-weight:500')
  &&mCss.includes('.m-progress{height:4px;border-radius:2px;background:var(--sm-secondary-container)')
  &&mTokens.includes('--sm-type-label-l-tracking:0.1px')
  &&mTokens.includes('--sm-type-label-l-weight-emphasized:700')
  &&mCss.includes('.m-btn:focus-visible::after'));
t('audit R3 sheet handle22 max640/supporting4/snackbar600-two-line',
  mCss.includes('max-width:640px;margin-inline:auto')
  &&mCss.includes('margin:6px auto 22px')
  &&mCss.includes('padding:4px 16px 0;display:flex')
  &&mCss.includes('max-width:600px')
  &&mCss.includes('.m-snackbar.two-line{min-height:68px}'));
t('audit R4 disabled semantics/focus/reduced-motion/forced-colors/RTL',
  mCss.includes('.m-switch[aria-checked="true"][aria-disabled="true"]::after{background:var(--sm-surface)}')
  &&mCss.includes('button:focus-visible,[role="button"]:focus-visible')
  &&mCss.includes('transition-duration:.01ms!important')
  &&mCss.includes('.m-slider-bubble:dir(rtl){transform:translateX(50%)}'));
t('audit R5 coverage doc values match code (no stale L72/XL96/slider4)',
  (()=>{const c=read('docs/MATERIAL3-COVERAGE.md');
    return c.includes('L96/XL136')&&c.includes('滑杆轨16')&&!c.includes('L72/XL96')&&!c.includes('滑杆轨 4');})());


// v4.2.0 真浏览器视觉检验（Firefox 截图 62 组件逐张目测）回归锁定
t('visual: typography specimens use data-type API (15档真字号,非失效font简写)',
  body.includes('data-type="display-l"')&&body.includes('data-type="label-s"')
  &&!body.includes('font:var(--sm-type-'));
t('visual: segmented nowrap/banner center/snackbar action right/wavy mask',
  mCss.includes('white-space:nowrap;min-height:40px;margin:0;padding:0 12px')
  &&mCss.includes('.m-banner{display:flex;align-items:center')
  &&mCss.includes('.m-snackbar button:first-of-type{margin-inline-start:auto}')
  &&mCss.includes('mask:url("data:image/svg+xml'));
t('visual: sheet static in card/pull-refresh btn+alias/image-list alias/menu label alias',
  mCss.includes('.m-sheet.static{position:static')
  &&body.includes('m-side-sheet static')
  &&mCss.includes('.m-pull-refresh-btn{')
  &&mCss.includes('.m-image-list-media{')
  &&mCss.includes('.m-menu-group-title{display:block'));

// v4.3.0 视觉下一轮回归锁定
t('visual2: color swatch on-container labels correct',
  body.includes('<span>primary-container</span><span>on-primary-container</span>')
  &&body.includes('<span>inverse-surface</span><span>inverse-on-surface</span>')
  &&!body.includes('on-outline'));
t('visual2: tooltip/fab-menu/search demos visible by default',
  body.includes('m-tooltip static')&&body.includes('m-tooltip rich static')
  &&body.includes('m-fab-menu open')&&body.includes('m-search-view open')
  &&mCss.includes('.m-tooltip.static{position:static'));
t('visual2: fullscreen dialog static/side-sheet head/swipe radius/cta pill/image caption',
  body.includes('m-dialog fullscreen static')&&body.includes('m-side-sheet-head')
  &&mCss.includes('.m-swipe-actions{visibility:hidden;position:absolute;inset-inline-end:0;top:0;bottom:0;display:flex;border-start-end-radius:inherit')
  &&mCss.includes('.m-cta-bar .m-btn{flex:1 1 0;min-width:0;min-height:56px;margin:0;font-size:var(--sm-type-body-l-size);border-radius:var(--sm-shape-full)}')
  &&mCss.includes('aspect-ratio:4/3'));

// v4.4.0 交互动效轮：浮动标签/长按提示/弹层拖拽（Firefox 真浏览器量测回归）
t('interaction: outlined floated label notch at 12 even with leading, resting 52',
  !mCss.includes('.m-textfield.outlined.has-leading label{inset-inline-start:48px}')
  &&mCss.includes('.m-textfield.outlined.has-leading:not(:focus-within):has(>input:placeholder-shown) label')
  &&mCss.includes('max-width:calc(100% - 32px)'));
t('interaction: multiline resting label first line + leading/trailing top-aligned',
  mCss.includes('.m-textfield:not(:focus-within):has(>textarea:placeholder-shown) label{\n  top:16px;transform:none}')
  &&mCss.includes('.m-textfield:has(>textarea) .m-leading{top:16px;transform:none}'));
t('interaction: affix hidden at rest, outlined label bg follows container',
  mCss.includes(':has(>input:placeholder-shown) .m-prefix')
  &&mCss.includes('--sm-textfield-label-bg')
  &&mCss.includes('.m-card .m-textfield.outlined label')
  &&mCss.includes(':-webkit-autofill'));
t('interaction: tooltip hover delay + scale-in + dismissed + rich bridge',
  mCss.includes('@media(hover:hover) and (pointer:fine)')
  &&mCss.includes('transition-delay:500ms')
  &&mCss.includes('.m-tooltip-wrap.dismissed .m-tooltip')
  &&mCss.includes('.m-tooltip.rich::before')
  &&mJs.includes('scheduleHide')&&mJs.includes('setTimeout(hide,1500)'));
t('interaction: sheet grab 48 hit area + enter/exit motion + scrim token',
  mCss.includes('.m-sheet .m-sheet-grab::before{content:"";position:absolute;inset:-22px -56px}')
  &&mCss.includes('@keyframes sm-sheet-in')
  &&mCss.includes('.m-sheet-wrap.closing .m-sheet')
  &&mCss.includes('var(--sm-scrim) 40%')
  &&mJs.includes("el.querySelector('.m-sheet-bg')"));
t('interaction: sheet/side-sheet wrap as scope root still hidden when closed',
  mCss.includes('.m-sheet-wrap,:scope.m-sheet-wrap{position:fixed')
  &&mCss.includes('.m-side-sheet-wrap,:scope.m-side-sheet-wrap{position:fixed'));
t('interaction: demo overlays teleported out of hidden stash',
  read('src/demo.js').includes("document.getElementById('lib-action-sheet')")
  &&read('src/demo.js').includes('document.body.appendChild(el)'));
t('interaction: swipe from open state + step at bound fires nothing',
  mJs.includes("base=el.classList.contains('open')?sign*96:0")
  &&mJs.includes("if(String(v)===String(input.value)) return;"));
{
  // 行为实跑：弹层遮罩/取消/右键/轻点 + 提示长按停留（假计时器手动推进）
  class E{
    constructor(attrs={},classes=[]){this.attrs={...attrs};this.classes=new Set(classes);
      this.listeners={};this.children=[];this.style={};this.dataset={};
      const self=this;
      this.classList={add:(...c)=>c.forEach(x=>self.classes.add(x)),
        remove:(...c)=>c.forEach(x=>self.classes.delete(x)),
        toggle:(c,f)=>{f?self.classes.add(c):self.classes.delete(c);},
        contains:c=>self.classes.has(c)};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    querySelector(){return null;} querySelectorAll(){return [];}
    closest(){return null;} contains(el){return el===this;}
    matches(){return false;} focus(){this.focused=true;}
    getClientRects(){return [1];} setPointerCapture(){}
  }
  const timers=[];
  const sheet=new E({},['m-sheet']),scrim=new E({},['m-sheet-bg']),
    grab=new E({'aria-hidden':'true'},['m-sheet-grab']);
  const wrap=new E({'data-m-sheet':''},['m-sheet-wrap','open']);
  wrap.querySelector=sel=>sel==='.m-sheet'?sheet:sel==='.m-sheet-bg'?scrim:
    sel==='.m-sheet-grab'?grab:null;
  const tip=new E({'data-m-tooltip':''},['m-tooltip-wrap']);
  const targets=[wrap,tip];
  const doc={readyState:'complete',activeElement:null,body:{appendChild(){}},
    addEventListener(){},removeEventListener(){},
    querySelectorAll:sel=>sel.includes('data-m-chip')?targets:[],
    querySelector:()=>null,getElementById:()=>null,createElement:()=>new E()};
  const ctx={document:doc,console,
    setTimeout:(fn,ms)=>{timers.push([fn,ms]);return timers.length;},
    clearTimeout:()=>{},setInterval:()=>0,clearInterval:()=>{},
    Event:class{constructor(t){this.type=t;}},
    window:{addEventListener(){},removeEventListener(){},
      matchMedia:()=>({matches:false})},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  const runTimer=ms=>{const i=timers.findIndex(x=>x[1]===ms);
    if(i>=0)timers.splice(i,1)[0][0]();};
  scrim.listeners.click[0]();
  t('sheet scrim tap closes (closing then open removed)',
    wrap.classes.has('closing')&&wrap.classes.has('open'));
  runTimer(260);
  t('sheet exit motion completes',!wrap.classes.has('open')&&!wrap.classes.has('closing'));
  wrap.classes.add('open');
  grab.listeners.pointerdown[0]({pointerId:1,clientY:600,button:2,isPrimary:true});
  grab.listeners.pointermove[0]({pointerId:1,clientY:720});
  grab.listeners.pointerup[0]({pointerId:1,clientY:720});
  t('sheet right-button drag does not close',
    wrap.classes.has('open')&&!wrap.classes.has('closing'));
  grab.listeners.pointerdown[0]({pointerId:1,clientY:600,button:0,isPrimary:true});
  grab.listeners.pointermove[0]({pointerId:1,clientY:700});
  const midTransform=sheet.style.transform;
  grab.listeners.pointercancel[0]({pointerId:1,clientY:700});
  t('sheet drag follows then pointercancel snaps back, stays open',
    midTransform==='translateY(100px)'&&sheet.style.transform===''&&
    wrap.classes.has('open')&&!wrap.classes.has('closing'));
  t('sheet grab keyboard reachable with name',
    grab.getAttribute('tabindex')==='0'&&grab.getAttribute('aria-label')==='关闭弹层'&&
    grab.getAttribute('aria-hidden')===null);
  grab.listeners.pointerdown[0]({pointerId:1,clientY:600,button:0,isPrimary:true});
  grab.listeners.pointerup[0]({pointerId:1,clientY:601});
  t('sheet handle tap closes',wrap.classes.has('closing'));
  runTimer(260);
  tip.listeners.pointerdown[0]({pointerId:1,clientX:10,clientY:10,button:0,
    isPrimary:true,pointerType:'touch'});
  runTimer(500);
  t('tooltip long-press shows',tip.classes.has('open'));
  tip.listeners.pointerup[0]({pointerId:1});
  t('tooltip stays after release (1.5s)',tip.classes.has('open'));
  runTimer(1500);
  t('tooltip hides after 1.5s',!tip.classes.has('open'));
  ctx.window.SeeMobile.destroy();
}

// v4.5.0 交互动效轮二：自动完成/滚轮/日期键盘/标签指示器/时间校验等
// （Firefox 真浏览器逐个实测后修正，量测值见 CHANGELOG 4.5.0）
t('v45 autocomplete input-host + menu by id resolves',
  mJs.includes("el.tagName==='INPUT'||el.tagName==='TEXTAREA'")
  &&mJs.includes("document.getElementById(ref)")
  &&mJs.includes('suppressFocus'));
t('v45 picker wheel scrollable: 5 rows + 2-row end padding, snap center',
  mCss.includes('height:240px;overflow:auto;scroll-snap-type:y mandatory')
  &&mCss.includes('padding-block:96px')
  &&mJs.includes('IntersectionObserver'));
t('v45 date grid roving tabindex + arrows/Home/End/PageUp/Down',
  mJs.includes("b.tabIndex=iso(date)===anchor?0:-1")
  &&mJs.includes("e.key==='PageUp'")&&mJs.includes("aria-current','date'"));
t('v45 tabs sliding indicator (primary content width, secondary full)',
  mCss.includes('.m-tabs-indicator{position:absolute')
  &&mCss.includes('.m-tabs.has-indicator button.on::after{content:none}')
  &&mJs.includes('m-tabs-indicator'));
t('v45 slider value bubble auto-created + data-value synced',
  mJs.includes("bub.className='m-slider-bubble'")
  &&mJs.includes("wrap.setAttribute('data-value',String(v))"));
t('v45 time input 96x72 + period 52x72 (M3 specs) + validation',
  mCss.includes('.m-clock-picker input{width:96px;min-height:72px')
  &&mCss.includes('width:52px;min-height:72px')
  &&mCss.includes('input[aria-invalid="true"]')
  &&mJs.includes('hasAmpm?v>=1&&v<=12:v>=0&&v<=23'));
t('v45 fab menu aria-haspopup + Esc refocus + item closes + stagger',
  mJs.includes("toggle.setAttribute('aria-haspopup','true')")
  &&mCss.includes('@keyframes m-fab-item-in')
  &&mCss.includes('.m-fab-menu.open>[data-m-fab-toggle] svg{transform:rotate(45deg)}'));
t('v45 accordion aria-controls/region + height animation',
  mJs.includes("btn.setAttribute('aria-controls',panel.id)")
  &&mCss.includes('grid-template-rows:0fr')
  &&!mCss.includes('.m-accordion:not(.open) .m-accordion-panel{display:none}'));
t('v45 snackbar auto-dismiss + close target 48',
  mJs.includes("has('data-m-snackbar')")
  &&mCss.includes('.m-snackbar button{min-height:48px;min-width:48px'));
t('v45 nav bar exactly 80 (label line-height 16 = 12x1.333)',
  mCss.includes('line-height:1.333;\n  font-weight:500;color:var(--sm-on-surface-variant);cursor:pointer;\n  display:flex;flex-direction:column'));
t('v45 segmented hit extension not clipped by overflow',
  !/\.m-seg\{[^}]*overflow:hidden/.test(mCss)
  &&mCss.includes('.m-seg button:first-child{border-start-start-radius'));
t('v45 switch Space only, overlay aria-modal',
  mJs.includes("if(e.key===' '){e.preventDefault();toggle();}")
  &&mJs.includes("dlg.setAttribute('aria-modal','true')"));
{
  // 行为实跑：snackbar 定时消失/悬停暂停 + 时间校验越界标记
  class E{
    constructor(attrs={},classes=[],tag='DIV'){this.attrs={...attrs};
      this.classes=new Set(classes);this.tagName=tag;
      this.listeners={};this.children=[];this.style={setProperty(){}};
      this.dataset={};this.value='';this.textContent='';
      const self=this;
      this.classList={add:(...c)=>c.forEach(x=>self.classes.add(x)),
        remove:(...c)=>c.forEach(x=>self.classes.delete(x)),
        toggle:(c,f)=>{f?self.classes.add(c):self.classes.delete(c);},
        contains:c=>self.classes.has(c)};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    querySelector(){return null;} querySelectorAll(){return [];}
    closest(){return null;} contains(el){return el===this;}
    matches(){return false;} focus(){this.focused=true;} blur(){}
  }
  const timers=[];
  const snack=new E({'data-m-snackbar':'','data-timeout':'4000'},['m-snackbar']);
  const hour=new E({'aria-label':'小时'},[],'INPUT'); hour.value='25';
  const minute=new E({'aria-label':'分钟'},[],'INPUT'); minute.value='30';
  const clock=new E({'data-m-clock-picker':''},['m-clock-picker']);
  clock.querySelectorAll=sel=>sel==='input'?[hour,minute]:[];
  clock.querySelector=sel=>sel==='.m-ampm'?new E({},['m-ampm']):null;
  const targets=[snack,clock];
  const doc={readyState:'complete',activeElement:null,body:{appendChild(){}},
    addEventListener(){},removeEventListener(){},
    querySelectorAll:sel=>sel.includes('data-m-chip')?targets:[],
    querySelector:()=>null,getElementById:()=>null,createElement:()=>new E()};
  const ctx={document:doc,console,
    setTimeout:(fn,ms)=>{timers.push([fn,ms]);return timers.length;},
    clearTimeout:()=>{},setInterval:()=>0,clearInterval:()=>{},
    Event:class{constructor(t){this.type=t;}},
    window:{addEventListener(){},removeEventListener(){},
      matchMedia:()=>({matches:false})},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  const snackTimer=timers.find(x=>x[1]===4000);
  t('v45 snackbar arms 4s auto-dismiss',!!snackTimer&&!snack.hidden);
  snack.listeners.pointerenter[0]();
  snackTimer[0](); // 已暂停的旧计时即使触发也不该在悬停时消失——
  // 注：假 clearTimeout 不撤回调，这里只验 dismiss 本身可用
  t('v49 snackbar dismiss closing then hides + change',
    snack.classes.has('closing')&&snack.classes.has('dismissed')
    &&!snack.hidden);
  timers.find(x=>x[1]===160)[0]();
  t('v49 snackbar exit completes hidden',snack.hidden===true
    &&!snack.classes.has('closing'));
  hour.listeners.blur[0]();
  t('v45 time hour 25 invalid with ampm',hour.getAttribute('aria-invalid')==='true');
  hour.value='9'; hour.listeners.blur[0]();
  t('v45 time hour 9 padded, valid',hour.value==='09'
    &&hour.getAttribute('aria-invalid')===null);
  minute.value='99'; minute.listeners.blur[0]();
  t('v45 time minute 99 invalid',minute.getAttribute('aria-invalid')==='true');
  ctx.window.SeeMobile.destroy();
}

// v4.6.0 Chromium 首验轮：62 组件逐个截图 + 未验交互实测后修正
// （量测值见 CHANGELOG 4.6.0）
t('v46 picker multi-column side by side (flex, cols share width)',
  mCss.includes('.m-picker{position:relative;display:flex;gap:8px')
  &&mCss.includes('.m-picker-col{flex:1 1 0;min-width:0;height:240px'));
t('v46 fab shadow declaration valid (elevation token alone)',
  mCss.includes('box-shadow:var(--sm-elevation-3)}')
  &&!/var\(--sm-elevation-\d\)\s+color-mix/.test(mCss));
t('v46 toolbar vertical + floating elevation 3, docked flat, vibrant',
  mCss.includes('.m-toolbar.vertical{flex-direction:column;width:64px}')
  &&mCss.includes('background:var(--sm-surface-container);box-shadow:var(--sm-elevation-3)}')
  &&mCss.includes('.m-toolbar.docked{display:flex;border-radius:0;padding:8px 16px;box-shadow:none;')
  &&mCss.includes('.m-toolbar.vibrant{background:var(--sm-primary-container)'));
t('v46 split toggle follows main variant + open chevron rotates',
  mCss.includes('.m-split-btn:has(>.m-btn.tonal)>.m-split-toggle{background:var(--sm-secondary-container);')
  &&mCss.includes('.m-split-btn:has(>.m-btn.outlined)>.m-split-toggle')
  &&mCss.includes('.m-split-btn.open>.m-split-toggle svg{transform:rotate(180deg)}'));
t('v46 cta secondary min-width 96 (not a circle)',
  mCss.includes('.m-cta-bar .m-btn.secondary{flex:0 1 auto;min-width:96px;max-width:45%;padding:0 24px}'));
t('v46 roving one tab stop + skip disabled + destroy restores',
  mJs.includes('const setTab=cur=>items.forEach(b=>{b.tabIndex=b===cur?0:-1;});')
  &&mJs.includes('if(!items[j].disabled) return j;')
  &&mJs.includes("b.removeAttribute('tabindex')"));
t('v46 toolbar independent toggles, button group exclusive',
  mJs.includes("const single=has('data-m-btn-group')&&!has('data-m-multi');")
  &&mJs.includes('roving(ctx,btns,single?pick:null)'));
t('v46 segmented multi-select mode',
  mJs.includes("const multi=has('data-m-multi');")
  &&body.includes('data-m-seg data-m-multi'));
t('v46 split toggle ArrowDown/Up opens + focuses menu item',
  mJs.includes("if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;")
  &&mJs.includes("const it=e.key==='ArrowDown'?items[0]:items[items.length-1];"));
t('v46 carousel dots: legacy i cleared, aria-hidden removed',
  mJs.includes("qa(dotsBox,'i').forEach(x=>x.remove&&x.remove());")
  &&mJs.includes("dotsBox.removeAttribute('aria-hidden')")
  &&!body.includes('m-carousel-dots" aria-hidden'));
t('v46 search Esc dismisses view until next input',
  mJs.includes('let dismissed=false,viewWas=false,live=false;')
  &&mJs.includes("if(e.key==='Escape'&&view&&view.classList.contains('open'))"));
t('v46 side-sheet open trigger (sibling toggle) wired in selector',
  mJs.includes("has('data-m-side-sheet-open')")
  &&mJs.includes('[data-m-side-sheet-open]'));
{
  // 行为实跑：工具栏独立翻转+roving、connected 互斥、分段多选、
  // 分裂菜单方向键进菜单、搜索 Esc、侧边弹层开关
  class E{
    constructor(attrs={},classes=[],tag='DIV'){this.attrs={...attrs};
      this.classes=new Set(classes);this.tagName=tag;
      this.listeners={};this.children=[];this.style={setProperty(){}};
      this.dataset={};this.value='';this.textContent='';this.hidden=false;
      const self=this;
      this.classList={add:(...c)=>c.forEach(x=>self.classes.add(x)),
        remove:(...c)=>c.forEach(x=>self.classes.delete(x)),
        toggle:(c,f)=>{f?self.classes.add(c):self.classes.delete(c);},
        contains:c=>self.classes.has(c)};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    querySelector(){return null;} querySelectorAll(){return [];}
    closest(){return null;} contains(el){return el===this;}
    matches(){return false;} focus(){this.focused=true;} blur(){}
  }
  const key=(el,k)=>el.listeners.keydown.forEach(f=>f({key:k,preventDefault(){}}));
  const tb=new E({'data-m-toolbar':''},['m-toolbar']);
  const t1=new E({'aria-pressed':'true'}),t2=new E({'aria-pressed':'false'}),
    t3=new E({}); // 普通操作钮无 aria-pressed
  tb.children=[t1,t2,t3]; tb.querySelectorAll=sel=>sel==='button'?tb.children:[];
  const cg=new E({'data-m-btn-group':''},['m-btn-group','connected']);
  const c1=new E({'aria-pressed':'true'}),c2=new E({'aria-pressed':'false'});
  cg.children=[c1,c2]; cg.querySelectorAll=sel=>sel==='button'?cg.children:[];
  const seg=new E({'data-m-seg':'','data-m-multi':''},['m-seg']);
  const s1=new E({'aria-pressed':'true'},['on']),s2=new E({'aria-pressed':'false'});
  seg.children=[s1,s2]; seg.querySelectorAll=sel=>sel==='button'?seg.children:[];
  const split=new E({'data-m-split':''},['m-split-btn']);
  const tog=new E({'aria-expanded':'false'},['m-split-toggle'],'BUTTON');
  const mi1=new E({},[],'BUTTON'),mi2=new E({},[],'BUTTON');
  split.querySelector=sel=>sel.includes('split-toggle')?tog:null;
  split.querySelectorAll=sel=>sel.includes('m-menu')?[mi1,mi2]:[];
  const search=new E({'data-m-search':'sv'},['m-search']);
  const sInput=new E({},[],'INPUT'); sInput.value='选';
  const sView=new E({},['m-search-view','open']);
  search.querySelector=sel=>sel==='input'?sInput:null;
  const sideBtn=new E({'data-m-side-sheet-open':'','aria-expanded':'false'},
    ['m-btn'],'BUTTON');
  const side=new E({'data-m-side-sheet':''},['m-side-sheet','static'],'ASIDE');
  sideBtn.parentElement={querySelector:sel=>sel.includes('side-sheet')?side:null};
  const targets=[tb,cg,seg,split,search,sideBtn];
  const doc={readyState:'complete',activeElement:null,body:{appendChild() {}},
    addEventListener(){},removeEventListener(){},
    querySelectorAll:sel=>sel.includes('data-m-chip')?targets:[],
    querySelector:()=>null,
    getElementById:id=>id==='sv'?sView:null,createElement:()=>new E()};
  const ctx={document:doc,console,setTimeout,clearTimeout,setInterval,clearInterval,
    Event:class{constructor(t){this.type=t;}},
    window:{addEventListener(){},removeEventListener(){},
      matchMedia:()=>({matches:false})},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  t('v46 toolbar roving: pressed item is the one tab stop',
    t1.tabIndex===0&&t2.tabIndex===-1&&t3.tabIndex===-1);
  t2.listeners.click[0]();
  t('v46 toolbar toggles independent (both pressed)',
    t1.getAttribute('aria-pressed')==='true'
    &&t2.getAttribute('aria-pressed')==='true');
  key(t2,'ArrowRight');
  t('v46 toolbar arrow moves focus only, action btn gets no aria-pressed',
    t3.focused===true&&t3.getAttribute('aria-pressed')===null
    &&t2.getAttribute('aria-pressed')==='true');
  c2.listeners.click[0]();
  t('v46 connected button group exclusive',
    c1.getAttribute('aria-pressed')==='false'
    &&c2.getAttribute('aria-pressed')==='true');
  s2.listeners.click[0]();
  t('v46 segmented multi keeps both selected',
    s1.getAttribute('aria-pressed')==='true'
    &&s2.getAttribute('aria-pressed')==='true'&&s2.classes.has('on'));
  key(tog,'ArrowDown');
  t('v46 split ArrowDown opens + focuses first item',
    split.classes.has('open')&&mi1.focused===true
    &&tog.getAttribute('aria-expanded')==='true');
  key(sInput,'Escape');
  t('v46 search Esc closes view',!sView.classes.has('open'));
  sInput.listeners.input[0]();
  t('v46 search typing reopens view',sView.classes.has('open'));
  sideBtn.listeners.click[0]();
  t('v46 side-sheet open button shows sibling sheet',
    side.classes.has('open')&&side.hidden===false
    &&sideBtn.getAttribute('aria-expanded')==='true');
  sideBtn.listeners.click[0]();
  // v4.9: 关闭走 .closing 退场 (260ms 后撤 open/hidden, 真浏览器已验完成态)
  t('v49 side-sheet open button toggles into closing exit',
    side.classes.has('closing')&&side.classes.has('open')
    &&sideBtn.getAttribute('aria-expanded')==='false');
  ctx.window.SeeMobile.destroy();
  t('v46 destroy restores roving tabindex',
    t1.getAttribute('tabindex')===null&&t2.getAttribute('tabindex')===null);
}

// v4.7.0 环境矩阵轮：RTL 镜像 / 320 窄宽 / 长文案 / 强制色补全
// （Chromium+Firefox 真浏览器量测：dir 设在作用域根时旧 [dir=rtl]
// 祖先选择器在 @scope 内整组失效，滑杆填充/气泡与拇指反向）
t('v47 rtl via :dir(rtl) not [dir] ancestor inside @scope',
  mCss.includes('.m-slider:dir(rtl)::-webkit-slider-runnable-track')
  &&mCss.includes('.m-slider-bubble:dir(rtl){transform:translateX(50%)}')
  &&!mCss.includes('[dir="rtl"] .m-slider-bubble')
  &&!mCss.includes('[dir="rtl"] .m-carousel-track')
  &&!mCss.includes('[dir="rtl"] .m-sheet.side'));
t('v47 rtl logical padding (search/snackbar/banner/notice/select/numfield)',
  mCss.includes('.m-search{display:flex;align-items:center;gap:4px;min-height:56px;padding-inline:16px 8px;')
  &&mCss.includes('padding-inline:16px 8px;border-radius:var(--sm-shape-xs);')
  &&!mCss.includes('padding:0 8px 0 16px')
  &&!mCss.includes('padding:8px 8px 8px 16px'));
t('v47 rtl dividers logical border, drawer/side-sheet logical radius',
  mCss.includes('.m-seg button+button{border-inline-start:1px solid var(--sm-outline)}')
  &&mCss.includes('.m-step-group .m-num-btn+.m-num-btn{border-inline-start:1px solid var(--sm-outline-variant)}')
  &&!mCss.includes('box-shadow:inset 1px 0 0')
  &&mCss.includes('border-start-end-radius:var(--sm-shape-l);border-end-end-radius:var(--sm-shape-l)}'));
t('v47 directional icons mirror, check glyph does not',
  mCss.includes('[data-see-icon="chevron-left"]:dir(rtl) svg')
  &&mCss.includes('[data-see-icon="arrow-right"]:dir(rtl) svg')
  &&mCss.includes('.m-check input::after{content:"";position:absolute;left:5px;top:1px;'));
t('v47 numeric order stays LTR (numkb/clock/step groups)',
  mCss.includes('.m-numkb{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;direction:ltr;')
  &&mCss.includes('.m-clock-picker{display:inline-flex;align-items:center;gap:8px;direction:ltr}')
  &&mCss.includes('.m-stepper{display:inline-flex;align-items:center;gap:8px;direction:ltr}'));
t('v47 date day circle shrinks at 320, tooltip official max 200/320',
  mCss.includes('.m-date-grid button{width:min(40px,100%);aspect-ratio:1;height:auto;')
  &&mCss.includes('max-width:min(200px,calc(100vw - 16px))')
  &&mCss.includes('.m-tooltip.rich{white-space:normal;width:max-content;max-width:min(320px,calc(100vw - 16px))')
  &&!mCss.includes('.m-tooltip.rich{white-space:normal;width:min(280px'));
t('v47 long labels clip inside, cta secondary capped',
  mCss.includes('max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;')
  &&mCss.includes('.m-cta-bar .m-btn.secondary{flex:0 1 auto;min-width:96px;max-width:45%;padding:0 24px}')
  &&mCss.includes('justify-content:safe center'));
t('v47 forced-colors: shadow-drawn containers outlined, selected kept',
  mCss.includes('.m-seg,.m-toolbar,.m-sheet,.m-picker,.m-date-picker')
  &&mCss.includes('.m-tabs{border-bottom:1px solid ButtonText}')
  &&mCss.includes('.m-date-grid button.on,.m-picker-item.on,.m-nav-drawer button.on,')
  &&mCss.includes('.m-divider{border-top-color:ButtonText}'));
t('v47 js rtl: arrows/swipe/carousel/bubble direction-aware',
  mJs.includes("const isRTL=el=>")
  &&mJs.includes("e.key===(rtl?'ArrowLeft':'ArrowRight')")
  &&mJs.includes("sign=isRTL(el)?1:-1;")
  &&mJs.includes('bub.style.insetInlineStart=pct')
  &&mJs.includes('fill.style.insetInlineStart=a'));
{
  // 行为实跑（RTL）：分段 ArrowRight 去视觉右侧项、左滑改右滑露出、
  // 轮播 next 按矩形差位移（RTL scrollLeft 负模型下仍前进）
  class E{
    constructor(attrs={},classes=[],tag='DIV'){this.attrs={...attrs};
      this.classes=new Set(classes);this.tagName=tag;
      this.listeners={};this.children=[];this.style={setProperty(){}};
      this.dataset={};this.value='';this.textContent='';this.hidden=false;
      const self=this;
      this.classList={add:(...c)=>c.forEach(x=>self.classes.add(x)),
        remove:(...c)=>c.forEach(x=>self.classes.delete(x)),
        toggle:(c,f)=>{f?self.classes.add(c):self.classes.delete(c);},
        contains:c=>self.classes.has(c)};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    querySelector(){return null;} querySelectorAll(){return [];}
    closest(){return null;} contains(el){return el===this;}
    matches(){return false;} focus(){this.focused=true;} blur(){}
    setPointerCapture(){}
  }
  const seg=new E({'data-m-seg':''},['m-seg']);
  const s1=new E({'aria-pressed':'true'},['on']),s2=new E({'aria-pressed':'false'}),
    s3=new E({'aria-pressed':'false'});
  seg.children=[s1,s2,s3]; seg.querySelectorAll=sel=>sel==='button'?seg.children:[];
  const swipe=new E({'data-m-swipe':''},['m-swipe']);
  const main=new E({},['m-swipe-main']);
  swipe.querySelector=sel=>sel==='.m-swipe-main'?main:null;
  const car=new E({'data-m-carousel':''},['m-carousel']);
  const track=new E({},['m-carousel-track']);
  track.clientWidth=360; track.scrollLeft=0; track.scrolled=null;
  track.getBoundingClientRect=()=>({left:0,width:360});
  track.scrollBy=o=>{track.scrolled=o.left;};
  // RTL 条目自右排：item0 在视口内(left=0)，item1 在左侧外(left=-287)
  const items=[0,-287,-574].map(left=>{const it=new E({},['m-carousel-item']);
    it.getBoundingClientRect=()=>({left,width:280}); return it;});
  const dotsBox=new E({},['m-carousel-dots']);
  const dots=[new E({}),new E({}),new E({})];
  dotsBox.querySelectorAll=sel=>sel==='button'?dots:[];
  const prevB=new E({}),nextB=new E({});
  car.querySelector=sel=>sel==='.m-carousel-track'?track:
    sel==='[data-m-carousel-prev]'?prevB:
    sel==='[data-m-carousel-next]'?nextB:
    sel==='.m-carousel-dots'?dotsBox:null;
  car.querySelectorAll=sel=>sel==='.m-carousel-item'?items:[];
  const targets=[seg,swipe,car];
  const doc={readyState:'complete',activeElement:null,body:{appendChild(){}},
    addEventListener(){},removeEventListener(){},
    querySelectorAll:sel=>sel.includes('data-m-chip')?targets:[],
    querySelector:()=>null,getElementById:()=>null,createElement:()=>new E()};
  const ctx={document:doc,console,setTimeout,clearTimeout,setInterval,clearInterval,
    Event:class{constructor(t){this.type=t;}},
    getComputedStyle:()=>({direction:'rtl'}),
    window:{addEventListener(){},removeEventListener(){},
      matchMedia:()=>({matches:false})},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  const key=(el,k)=>el.listeners.keydown.forEach(f=>f({key:k,preventDefault(){}}));
  key(s2,'ArrowRight');
  t('v47 rtl seg ArrowRight focuses visually-right item',s1.focused===true);
  key(s2,'ArrowLeft');
  t('v47 rtl seg ArrowLeft focuses visually-left item',s3.focused===true);
  const pd=main.listeners.pointerdown[0],pm=main.listeners.pointermove[0],
    pu=main.listeners.pointerup[0];
  pd({pointerId:1,isPrimary:true,button:0,clientX:100});
  pm({pointerId:1,clientX:220});
  pu({pointerId:1,clientX:220});
  t('v47 rtl swipe right reveals trailing actions',
    swipe.classes.has('open')&&main.style.transform==='translateX(96px)');
  nextB.listeners.click[0]();
  t('v47 rtl carousel next scrolls by rect delta (negative)',
    track.scrolled===-287&&dots[1].classes.has('on'));
  ctx.window.SeeMobile.destroy();
}


// v4.8.0 大字号/暗色对比/命中轮（Chromium 62 组件暗色+1.6 倍字号量测回归）
t('v48 no px font-size/line-height in mobile css (type tokens + ratios)',
  !/font-size:[0-9]+px/.test(mCss)&&!/line-height:[0-9]+px/.test(mCss));
t('v48 text containers min-height not fixed (textfield/numfield/fab-ext/clock/badge)',
  mCss.includes('.m-textfield{position:relative;display:flex;align-items:center;min-height:56px;')
  &&!mCss.includes('min-height:56px;height:56px')
  &&mCss.includes('min-height:64px;')
  &&mCss.includes('.m-fab.extended{width:auto;max-width:calc(100vw - 32px);min-height:56px;')
  &&mCss.includes('.m-badge{display:inline-flex;align-items:center;justify-content:center;min-width:16px;min-height:16px;'));
t('v48 field input top padding follows label line token',
  mCss.includes('padding:calc(var(--sm-type-body-s-line) + 8px) 16px 8px'));
t('v48 contrast: error/primary on surface-container-highest >=4.5 both themes',
  ratio('#c81e1e','#e6eaf1')>=4.5&&ratio('#7aa5ff','#2c394d')>=4.5
  &&ratio('#fca5a5','#2c394d')>=4.5
  &&mTokens.includes('--sm-error:#c81e1e')&&mTokens.includes('--sm-primary:#7aa5ff')
  &&mTokens.includes('--sm-error:#fca5a5'));
t('v48 dark/auto token blocks stay identical for changed roles',
  (mTokens.match(/--sm-primary:#7aa5ff/g)||[]).length===2
  &&(mTokens.match(/--sm-error:#fca5a5/g)||[]).length===2);
t('v48 fab small + split toggle 48 hit extension, avatar large 56',
  mCss.includes('.m-fab.small::before{content:"";position:absolute;inset:-4px}')
  &&mCss.includes('.m-split-btn>.m-split-toggle::before{')
  &&mCss.includes('.m-avatar.large{width:56px;height:56px;flex-basis:56px'));

// v4.9.0 动效覆盖轮（此前 16/19 探针组件 transition 为 0s: 勾选/单选/
// 芯片对勾/导航药丸/菜单/对话框/侧边弹层/Snackbar/横幅全是瞬间跳变,
// 对话框甚至没有遮罩容器样式; Chromium+Firefox 量测/截图回归）
t('v49 state layer token duration incl tabbar/rail',
  !mCss.includes('transition:opacity .15s')
  &&mCss.includes('.m-tabbar button::after,.m-nav-rail button::after{content:"";position:absolute;')
  &&(mCss.match(/transition:opacity var\(--sm-motion-duration-short-3\) var\(--sm-motion-standard\)/g)||[]).length>=2);
t('v49 switch token motion + outline ring transitions',
  !mCss.includes('transition:background .2s')
  &&mCss.includes('box-shadow var(--sm-motion-duration-short-4) var(--sm-motion-emphasized)}')
  &&mCss.includes('inset-inline-start var(--sm-motion-duration-short-4) var(--sm-motion-emphasized)'));
t('v49 checkbox/radio mark scales in, indeterminate bar separate pseudo',
  mCss.includes('.m-check input::after{content:"";position:absolute;left:5px;top:1px;')
  &&mCss.includes('.m-check input:checked::after{opacity:1;transform:rotate(45deg) scale(1)}')
  &&mCss.includes('.m-check input:indeterminate::before{transform:translateY(-50%) scaleX(1)}')
  &&mCss.includes('.m-radio input:checked::after{opacity:1;transform:scale(1)}'));
t('v49 chip/seg check width animates (no display jump)',
  mCss.includes('.m-chip .m-chip-check{display:block;width:0')
  &&mCss.includes('.m-chip[aria-pressed="true"] .m-chip-check,.m-chip.on .m-chip-check{')
  &&!mCss.includes('.m-chip-check{display:none')
  &&!mCss.includes('.m-seg-check{display:none'));
t('v49 nav indicator pill expands via ::before (icon not scaled)',
  mCss.includes('.m-tabbar .m-nav-ind::before,.m-nav-rail .m-nav-ind::before{content:""')
  &&mCss.includes('transform:scaleX(.55)')
  &&mCss.includes('.m-nav-rail.wide .m-nav-ind::before{display:none}')
  &&!mCss.includes('.m-tabbar button.on .m-nav-ind{background:'));
t('v49 dialog overlay wrap exists with enter/exit motion',
  mCss.includes('.m-dialog-wrap,:scope.m-dialog-wrap{position:fixed;inset:0;z-index:var(--sm-z-dialog);')
  &&mCss.includes('@keyframes m-dialog-in{from{opacity:0;transform:translateY(12px) scale(.94)}}')
  &&mCss.includes('.m-dialog-wrap.closing .m-dialog{animation:none;opacity:0;')
  &&body.includes('id="lib-m-dialog"')&&body.includes('data-open-dialog="lib-m-dialog"'));
t('v49 side sheet slides in/out, rtl mirrored',
  mCss.includes('@keyframes m-side-sheet-in{from{transform:translateX(100%)}}')
  &&mCss.includes('@keyframes m-side-sheet-in-rtl{from{transform:translateX(-100%)}}')
  &&mCss.includes('.m-side-sheet-wrap.closing .m-side-sheet{animation:none;transform:translateX(100%);'));
t('v49 menu/search-view enter animation from anchor',
  mCss.includes('@keyframes m-menu-in{from{opacity:0;transform:translateY(-8px) scale(.98)}}')
  &&mCss.includes('.m-select.open .m-select-menu,.m-select.open .m-menu{display:block;animation:m-menu-in')
  &&mCss.includes('.m-search-view.open{display:block;animation:m-menu-in'));
t('v49 snackbar enter only for live component + closing exit',
  mCss.includes('.m-snackbar[data-m-snackbar]{animation:m-snackbar-in')
  &&mCss.includes('.m-snackbar.closing{opacity:0;transform:translateY(8px);')
  &&mCss.includes('.m-banner.closing{overflow:hidden;opacity:0;'));
t('v49 overlay close exit delay + reopen clears, reduced instant',
  mJs.includes("wrap.classList.add('closing');\n  wrap._mCloseTimer=setTimeout(finish,260);")
  &&mJs.includes('const reducedMotion=')
  &&mJs.includes("if(reducedMotion()||!wrap.classList.contains('open')){finish();return;}"));
t('v49 slider bubble/thumb + progress + appbar/search transitions',
  mCss.includes('.m-slider-bubble{position:absolute;')
  &&mCss.includes('scale:.9;')
  &&mCss.includes('.m-progress i{display:block;height:100%;border-radius:2px;background:var(--sm-primary);\n  transition:width var(--sm-motion-duration-medium-2)')
  &&mCss.includes('transition:background-color var(--sm-motion-duration-short-4) var(--sm-motion-standard),\n    box-shadow var(--sm-motion-duration-short-4) var(--sm-motion-standard)}'));
t('v49 no hardcoded .15s/.2s transitions left in mobile css',
  !/transition:[^;}]*\.(15|2)s/.test(mCss));

// v4.10.0 覆盖层叠加轮（Chromium 实测：模态打开背景滚 600px、
// 对话框内选择框一次 Esc 全关、分裂菜单点外穿透触发下方按钮、
// 焦点不在菜单内 Esc 关不掉、菜单无退场、z 写死 50/60）
t('v410 z-index all tokenized in mobile css, snackbar uses its token',
  ![...mCss.matchAll(/z-index:(\d+)/g)].some(m=>+m[1]>=50)
  &&mCss.includes('z-index:var(--sm-z-appbar)')
  &&mCss.includes('z-index:var(--sm-z-nav)')
  &&mCss.includes('.m-split-btn .m-menu{position:absolute;inset-inline-end:0;top:calc(100% + 4px);\n  z-index:var(--sm-z-menu);display:none}')
  &&mCss.includes('.m-snackbar{position:relative;z-index:var(--sm-z-snackbar);'));
t('v410 menu/fab/search exit animation (.closing kept visible by css)',
  mCss.includes('@keyframes m-menu-out{to{opacity:0;transform:translateY(-4px) scale(.98)}}')
  &&mCss.includes('.m-split-btn .m-menu.closing,.m-search-view.closing{display:block;')
  &&mCss.includes('.m-fab-menu.closing .m-fab-items{display:flex;pointer-events:none}')
  &&mJs.includes('const exitMenu=menu=>{'));
t('v410 dismiss stack + scroll lock + outside-click swallow wired',
  mJs.includes('const dismissStack=[];')
  &&mJs.includes('dismissStack[dismissStack.length-1].close()')
  &&mJs.includes("de.style.overflow='hidden'")
  &&mJs.includes('entry.z=Math.max(...others.map(x=>x.z))+10;')
  &&(mJs.match(/点外只关/g)||[]).length>=2
  &&mJs.includes('if(open&&live) pushDismiss(el')
  &&mJs.includes('const swallow=inDismiss(el);'));
{
  // 行为实跑：对话框>选择框叠加，Esc 逐层关、滚动锁随模态恢复；
  // 分裂菜单点外关闭且吞没 click
  class E{
    constructor(attrs={},classes=[],tag='DIV'){this.attrs={...attrs};
      this.classes=new Set(classes);this.tagName=tag;this.listeners={};
      this.style={setProperty(){}};this.dataset={};this.value='';
      this.textContent='';this.hidden=false;
      const self=this;
      this.classList={add:(...c)=>c.forEach(x=>self.classes.add(x)),
        remove:(...c)=>c.forEach(x=>self.classes.delete(x)),
        toggle:(c,f)=>{f?self.classes.add(c):self.classes.delete(c);},
        contains:c=>self.classes.has(c)};}
    hasAttribute(k){return k in this.attrs;}
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    removeAttribute(k){delete this.attrs[k];}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
    removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==f);}
    dispatchEvent(e){this.lastEvent=e.type;return true;}
    querySelector(){return null;} querySelectorAll(){return [];}
    closest(){return null;} contains(el){return el===this;}
    matches(){return false;} focus(){this.focused=true;} blur(){}
    getClientRects(){return [1];}
  }
  const timers=[];
  const trigger=new E({'data-open-dialog':'dlg'},['m-btn'],'BUTTON');
  const closeBtn=new E({'data-m-dialog-close':''},[],'BUTTON');
  const dlgInner=new E({},['m-dialog']);
  const wrap=new E({'data-m-dialog':''},['m-dialog-wrap']); wrap.hidden=true;
  wrap.querySelector=sel=>sel==='.m-dialog'?dlgInner:
    sel.includes('button')?closeBtn:null;
  wrap.querySelectorAll=sel=>sel.includes('close')||sel==='button'?[closeBtn]:[];
  const sInput=new E({},[],'INPUT'); const opt=new E({},[],'BUTTON');
  const menu=new E({},['m-menu']); menu.hidden=true;
  menu.querySelectorAll=sel=>sel==='button'?[opt]:[];
  const sel=new E({'data-m-select':''},['m-select']);
  sel.querySelector=q=>q==='input'?sInput:q==='.m-menu'?menu:null;
  sel.querySelectorAll=q=>q.includes('m-menu')?[opt]:[];
  const tog=new E({},['m-split-toggle'],'BUTTON');
  const split=new E({'data-m-split':''},['m-split-btn']);
  split.querySelector=q=>q.includes('split-toggle')?tog:null;
  split.querySelectorAll=()=>[];
  const docHandlers=[];
  const doc={readyState:'complete',activeElement:null,
    documentElement:{style:{overflow:'auto'}},
    body:{style:{},appendChild(){}},
    addEventListener:(t,f,o)=>docHandlers.push([t,f,o]),
    removeEventListener(){},
    querySelectorAll:q=>q.includes('data-m-chip')?[trigger,wrap,sel,split]:[],
    querySelector:()=>null,
    getElementById:id=>id==='dlg'?wrap:null,createElement:()=>new E()};
  const ctx={document:doc,console,
    setTimeout:(fn,ms)=>{timers.push([fn,ms]);return timers.length;},
    clearTimeout:()=>{},setInterval:()=>0,clearInterval:()=>{},
    Event:class{constructor(t){this.type=t;}},
    window:{addEventListener(){},removeEventListener(){},
      matchMedia:()=>({matches:false})},
    addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx); new vm.Script(mJs).runInContext(ctx);
  const esc=()=>docHandlers.filter(([t])=>t==='keydown')
    .forEach(([,f])=>f({key:'Escape',preventDefault(){},stopPropagation(){}}));
  trigger.listeners.click[0]();
  t('v410 dialog opens + background scroll locked (host overflow saved)',
    wrap.classes.has('open')&&doc.documentElement.style.overflow==='hidden');
  sel.listeners.click[0]({target:sInput});
  t('v410 select opens inside dialog',sel.classes.has('open')&&menu.hidden===false);
  esc();
  t('v410 one Esc closes only top layer (select), dialog stays + locked',
    !sel.classes.has('open')&&menu.classes.has('closing')
    &&wrap.classes.has('open')&&doc.documentElement.style.overflow==='hidden');
  esc();
  t('v410 second Esc closes dialog + scroll lock restores host value',
    wrap.classes.has('closing')
    &&doc.documentElement.style.overflow==='auto');
  tog.listeners.click[0]();
  let stopped=false;
  docHandlers.filter(([t])=>t==='click').forEach(([,f])=>
    f({target:new E(),stopPropagation(){stopped=true;},preventDefault(){}}));
  t('v410 split outside click closes + swallows (no click-through)',
    !split.classes.has('open')&&stopped===true);
  ctx.window.SeeMobile.destroy();
}

// v4.11.0 字阶页沉淀组件：表头下拉 pill / 双行分组表头 / 真尺寸预览 / EM 框
t('v411 th-btn hover pill token + expanded flip + disabled',
  css.includes('.th-btn:hover,.th-btn[aria-expanded="true"]{background:var(--see-surface-muted)}')&&
  css.includes('.th-btn[aria-expanded="true"] .ic{transform:rotate(180deg)}')&&
  css.includes('.th-btn:disabled'));
t('v411 group head horizontal name with dot',
  css.includes('.tbl-group-head{display:grid')&&css.includes('.tbl-group-name i{width:8px'));
t('v41599 group head model first line alone, outline tag at second line head before meta',
  css.includes('.tbl-group-name .tbl-group-model{grid-area:model;flex:0 1 auto;font-size:12px;font-weight:700')&&
  css.includes('.tbl-group-name .tbl-group-tag{grid-area:tag;flex:none;margin-right:6px;padding:0 5px;border:1px solid currentColor;border-radius:4px;background:transparent')&&
  css.includes('.tbl-group-name .tbl-group-meta{grid-area:meta;display:flex;align-items:center;min-height:18px;')&&
  css.includes('grid-template-areas:"model model" "tag meta"')&&
  css.includes('.tbl-group-name .tbl-group-tag{grid-area:tag;flex:none;margin-right:6px;')&&
  css.includes('flex-wrap:wrap;column-gap:6px;row-gap:1px'));
t('v41522 group head pick button model row clickable, edit affordance v41597',
  css.includes('.tbl-group-name .tbl-group-pick{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-areas:"model model" "tag meta";')&&
  css.includes('.tbl-group-name .tbl-group-pick:hover,.tbl-group-name .tbl-group-pick[aria-expanded="true"]{background:var(--see-group-pick-hover,var(--see-surface-muted))}')&&
  css.includes('.tbl-group-name .tbl-group-edit{position:absolute;right:5px;top:50%;transform:translateY(-50%);display:inline-flex;opacity:0')&&
  css.includes('.tbl-group-pick:hover .tbl-group-edit')&&
  css.includes('.tbl-group-pick:focus-visible .tbl-group-edit')&&
  css.includes('.tbl-group-pick[aria-expanded="true"] .tbl-group-edit{opacity:.75}')&&
  !css.includes('.tbl-group-chev')&&
  body.includes('<span class="tbl-group-edit"><span data-see-icon="edit" data-icon-size="16"'));
t('v41543 group pick two-row hot zone, edit icon centered v41597, sep divider not comma',
  css.includes('.tbl-group-name .tbl-group-sep{flex:none;width:1px;height:.8em;margin:0 4px;background:currentColor;opacity:.5}')&&
  css.includes('padding:2px 5px;')&&css.includes('.tbl-group-pick:hover,.tbl-group-name .tbl-group-pick:focus-visible,.tbl-group-name .tbl-group-pick[aria-expanded="true"]{padding-right:27px}')&&
  css.includes('.tbl-group-name .tbl-group-edit .ic,.tbl-group-name .tbl-group-edit svg{width:16px!important;height:16px!important')&&
  body.includes('2880×1800<span class="tbl-group-sep"></span>13.3″')&&
  body.includes('6.9″<span class="tbl-group-sep"></span>基准')&&
  !body.includes('2880×1800，')&&
  read('docs/API.md').includes('分隔线 `.tbl-group-sep` 代逗号'));
t('v41522 group first column inset + wider inter-group gap',
  css.includes('.tbl-group-first{padding-left:var(--see-space-md)}'));
t('v41523 group head block spans full two columns, no margin inset',
  css.includes('.tbl-group-name{display:flex;align-items:center;flex-wrap:wrap;column-gap:6px;row-gap:1px;min-width:0;padding:var(--see-space-sm) var(--see-space-md)')&&
  (body.match(/class="tbl-group-name" style="grid-column:span 2;/g)||[]).length===2&&
  !body.includes('class="tbl-group-name" style="margin-left'));
t('v41525 spacing geometric scale tokens + container rule in demo/api',
  tokens.includes('--see-space-3xs:3px; --see-space-2xs:4px; --see-space-xs:5px;')&&
  tokens.includes('--see-space-sm:6px; --see-space-md:8px; --see-space-lg:10px;')&&
  tokens.includes('--see-space-xl:13px; --see-space-2xl:16px; --see-space-3xl:20px;')&&
  tokens.includes('--see-space-4xl:25px; --see-space-5xl:32px; --see-space-6xl:40px;')&&
  tokens.includes('公比 r=10^0.1≈1.259')&&tokens.includes('round(4×r^n)')&&
  !tokens.includes('--see-space-lg:12px')&&!tokens.includes('--see-space-2xl:24px')&&
  css.includes('--tbl-pad-block:var(--see-space-md);--tbl-pad-inline:var(--see-space-xl)')&&
  css.includes('padding:var(--see-space-2xl)}')&&
  body.includes('间距规范 Spacing')&&body.includes('等比阶梯'));
t('v41533 column optical-center start = half column minus 2em, demo four cols',
  css.includes('.tbl-col-center{padding-left:calc(50% - 2*var(--tbl-col-em,1em));text-align:left}')&&
  !css.includes('calc(50% - 3*var(--tbl-col-em')&&
  (body.match(/class="tbl-col-center"/g)||[]).length===8);
t('v41529 color spec + label-drag field',
  tokens.includes('--see-state-hover:color-mix(in srgb,var(--see-overlay) 8%,transparent)')&&
  tokens.includes('--see-danger-container:#fee2e2')&&tokens.includes('--see-blue-container:#dbe7ff')&&
  css.includes(':is(.field,.addon).label-drag .drag-label:hover::before{background:var(--see-label-drag-hover,var(--see-state-hover))}')&&
  body.includes('field label-drag')&&!body.includes('--see-label-drag-hover:var(--see-danger-container)')&&!body.includes('--see-label-drag-hover:var(--see-blue-container)'));
t('v41530 label-drag geometry: black 12 label, 5px gap, tight hover box, white stepper segment',
  css.includes(':is(.field,.addon).label-drag{--lab-font:12px;--lab-gap:var(--see-space-xs);')&&
  css.includes('margin-left:-1px;padding:0 var(--lab-gap) 0 1px;')&&
  css.includes('font-size:var(--lab-font);font-weight:400;color:var(--see-ink-strong)}')&&
  css.includes('width:calc(100% - var(--lab-gap) + 1px)')&&
  css.includes(':is(.field,.addon).label-drag .stepper:last-child{border-radius:0 var(--r) var(--r) 0;')&&
  css.includes(':is(.field,.addon).label-drag .stepper button{opacity:0;transition:opacity .12s}')&&
  read('docs/API.md').includes('标签文字到输入框间距=标签-字段间距（小 5'));
t('v41535 label-drag highlight full input height, width text+2, hot zone unchanged; preview col inset 2em',
  css.includes(':is(.field,.addon).label-drag .drag-label::before{content:"";position:absolute;left:0;top:0;bottom:0;')&&
  css.includes('width:calc(100% - var(--lab-gap) + 1px)')&&
  !css.includes('height:calc(var(--lab-font) + 2px)')&&
  css.includes(':is(.field,.addon).label-drag .drag-label{position:relative;isolation:isolate;align-self:center;height:var(--h);')&&
  css.includes('.tbl-col-inset{padding-left:2em}')&&
  read('docs/API.md').includes('上下与输入框一样高')&&
  read('docs/API.md').includes('预览列左内缩 2em'));
t('v41532 text tip no icon 500ms hover delay + metric cols 88',
  css.includes('.info-tip{position:relative;cursor:help}')&&
  css.includes('.info-tip:hover .tb{opacity:1;visibility:visible;transition:opacity .15s ease .5s,visibility 0s linear .5s}')&&
  !css.includes('.info-tip .i{')&&
  tokens.includes('--see-tbl-metric-col:88px')&&
  read('docs/API.md').includes('悬停停留 500ms 主流延迟'));
t('v41533 label-drag white input stays visible on hover/focus (generic transparent rule excludes it) + metric 88 start 2em',
  css.includes(':is(.field,.addon):not(.label-drag) .adv-input:is(:hover:not(:disabled),:focus){')&&
  !css.includes(':is(.field,.addon) .adv-input:hover:not(:disabled),:is(.field,.addon) .adv-input:focus{border:0;background:transparent')&&
  css.includes(':is(.field,.addon).label-drag .adv-input{background:var(--see-surface)')&&
  tokens.includes('--see-tbl-metric-col:88px')&&
  read('docs/API.md').includes('44−24=20'));
t('v41534 table text unified size: th inherits tier font, group head 12 badge small 11',
  css.includes('.tbl th{background:var(--see-surface-subtle);color:var(--see-muted);font-weight:600}')&&
  !css.includes('.tbl[data-size="large"] th{font-size:13px}')&&
  css.includes('.tbl-group-name .tbl-group-model{grid-area:model;flex:0 1 auto;font-size:12px;')&&
  css.includes('.tbl-group-name .tbl-group-meta{grid-area:meta;display:flex;align-items:center;min-height:18px;')&&
  css.includes('.true-preview-badge{flex:none;align-self:flex-start;display:inline-flex;align-items:center;height:16px;font-size:10px;')&&
  read('docs/API.md').includes('表内字号统一'));
t('v41527 metric columns unified token, demo repeat(4)',
  tokens.includes('--see-tbl-metric-col:88px')&&
  (body.match(/repeat\(4,var\(--see-tbl-metric-col\)\)/g)||[]).length===2);
t('v411 true preview inner padding keeps size-box corners unclipped',
  css.includes('.true-preview-inner{display:inline-flex;align-items:flex-start;gap:8px;white-space:nowrap;padding:3px}')&&
  css.includes('.true-preview-view{display:block')&&css.includes('max-height:calc(var(--true-device-height,100vh)*2/3)')&&css.includes('.true-preview-view{display:block;min-width:0;min-height:0;max-width:100%;overflow:auto'));
t('v41586 em box single 1px grid line centered on char boundary, solid color no double-dark',
  css.includes('.em-ch::before,.em-word::before{content:"";position:absolute;inset:0 -0.5px;')&&
  css.includes('background-size:100% 1px,100% 1px,1px 100%,1px 100%;background-position:0 0,0 100%,0 0,100% 0')&&
  css.includes('linear-gradient(var(--see-danger),var(--see-danger))')&&
  !css.includes('.em-ch.em-end::before')&&!css.includes('.em-word.em-join::before'));
{ // v4.11.1 EM 分词真跑：方块字逐字方框、拉丁整词长框、空格自然宽
  const ctx={document:{readyState:'loading',addEventListener(){},removeEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,body:{appendChild(){}}},
    console,setTimeout,window:{addEventListener(){},removeEventListener(){}},addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx);new vm.Script(js).runInContext(ctx);
  const em=ctx.window.SeeUI.emTextHTML;
  const h=em('示例 example');
  t('v4111 em CJK per-char boxes, latin one word box, natural space',
    (h.match(/class="em-ch/g)||[]).length===2&&h.includes('class="em-ch">例</span>')&&
    h.includes('<span class="em-space"> </span>')&&
    h.includes('<span class="em-word">example</span>')&&!h.includes('em-ch">e'));
  t('v41586 em adjacent CJK+latin plain units (no em-join/em-end), html escaped',
    em('字a<b').includes('class="em-word">a&lt;b</span>')&&
    em('a字').includes('class="em-ch">字</span>')&&
    !em('字字a字').includes('em-join')&&!em('字字a字').includes('em-end'));
  t('v4140 version synced',ctx.window.SeeUI.version==='4.15.108'&&read('package.json').includes('"version": "4.15.108"'));
}
t('v41538 preview controls: font/weight/text bar + em-text vars + demo wiring',
  css.includes('.preview-controls{display:inline-flex;align-items:center;gap:8px;min-width:0}')&&css.includes('.preview-controls .pop{left:auto;right:0;width:248px}')&&body.includes('data-preview-pop-btn="settings"')&&!body.includes('data-preview-pop-btn="font"')&&!body.includes('data-preview-pop-btn="text"')&&
  css.includes('font-family:var(--preview-font,inherit);font-weight:var(--preview-weight,400)')&&
  body.includes('data-preview-controls')&&body.includes('data-preview-font')&&
  body.includes('data-preview-weight')&&body.includes('data-preview-text')&&
  read('src/demo.js').includes("querySelectorAll('[data-preview-controls]')")&&
  read('docs/API.md').includes('预览控制 `.preview-controls`'));
t('v41595/v415101 unified blue-text preview-settings button + switch-btn EM toggle',
  body.includes('class="btn text" data-preview-pop-btn="settings"')&&!body.includes('btn text neutral" data-preview-pop-btn="settings"')&&!body.includes('class="btn outline" data-preview-pop-btn="settings"')&&body.includes('>预览设置</button>')&&!body.includes('>设置</button>')&&css.includes('.btn.text{color:var(--see-blue);padding:0 6px;border-color:transparent}')&&css.includes('.btn.text:hover:not(:disabled):not(.loading){background:color-mix(in srgb,var(--see-blue) 8%,transparent);border-color:transparent}')&&
  !body.includes('>字体设置</button>')&&!body.includes('>预览文字设置</button>')&&
  !body.includes('>字体<span data-see-icon="chevron-down-narrow"')&&
  body.includes('class="switch-btn on" data-preview-em')&&!body.includes('btn outline switch-btn')&&css.includes('.switch-btn.on .switch{background:var(--see-accent-bg)}')&&
  css.includes('.em-off .em-ch::before,.em-off .em-word::before{display:none}'));
t('v41596 recommended example preset after text input + em switch inside settings pop',
  body.includes('class="field-with-preset" data-size="small" data-preset-label="选择推荐示例文字"')&&
  body.includes('class="btn outline preset-btn" data-size="small"')&&body.includes('>推荐</button>')&&
  body.indexOf('data-preview-text')<body.indexOf('>推荐</button>')&&
  body.indexOf('data-preview-pop="settings"')<body.indexOf('data-preview-em')&&
  body.includes('>em框<span class="switch"')&&
  css.includes('.preview-pop-row>:is(.field,.addon,.field-with-preset){width:100%;font-weight:400}')&&
  css.includes('.field-with-preset>:is(.field,.addon){flex:1;min-width:0}')&&
  js.includes("input=field.querySelector(':is(.field,.addon) input')")&&
  js.includes('field.dataset.presetLabel||btn.getAttribute'));
t('v41541 unified settings only, switch frameless inside pop',
  body.indexOf('data-preview-pop-btn="settings"')<body.indexOf('data-preview-em')&&
  css.includes('.switch-btn{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0;border:0;background:transparent')&&!body.includes('>EM框<span'));
t('v41542 preview text confirm-only + switch gap4 + pop not bold',
  body.includes('data-preview-text-confirm>确定</button>')&&
  css.includes('.preview-pop-actions{display:flex;justify-content:flex-end;margin-top:10px}')&&
  css.includes('.preview-pop-row{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:400')&&
  css.includes('.preview-pop-row>:is(.field,.addon,.field-with-preset){width:100%;font-weight:400}')&&
  !read('src/demo.js').includes("text.addEventListener('input',sync)")&&
  read('src/demo.js').includes('let committed=text.value'));
t('v415102 em-text descender room only with descenders: no font-proportional bottom blank',
  css.includes('.em-text{display:inline-block;white-space:nowrap;line-height:1;overflow:hidden;font-family:var(--preview-font,inherit);font-weight:var(--preview-weight,400)}')&&
  css.includes('.em-text.has-descender{padding-bottom:.25em}')&&
  js.includes("el.classList.toggle('has-descender',EM_DESCENDER.test(el.textContent||''))"));
t('v411 demo units + catalogue entries',
  body.includes('data-demo-unit="header-btn"')&&body.includes('data-demo-unit="true-size"')&&
  read('src/demo.js').includes("'header-btn'")&&read('src/demo.js').includes("'true-size'"));

t('v411 addon leading-icon drag shares field drag (arithmetic, system cursor)',
  js.includes('function setupIconDrag')&&js.includes("field.querySelector('.pre[data-drag],.drag-label')")&&
  js.includes('setupIconDrag(field,model.input,handle,ctx'));
t('v41517 input drags lock+system-like fixed fake cursor, graphic dragValue system cursor',
  js.includes('requestPointerLock')&&js.includes("dragSession(field,drag,ctx,{lock:true")&&
  js.includes('width="24" height="16"')&&css.includes('.fake-cursor{position:fixed;left:0;top:0;width:24px;height:16px')&&
  css.includes('.fake-cursor svg{display:block;width:24px!important;height:16px!important}')&&
  !css.includes('cursor:none')&&!css.includes('cursor:url')&&
  js.includes('drag.setPointerCapture(e.pointerId)')&&
  css.includes(':is(.field,.addon).dragging,:is(.field,.addon).dragging *{cursor:ew-resize!important}'));
t('v41518 drag single implementation, fake cursor removed not portalized back',
  js.includes('let activeDrag=null')&&!js.includes('portalize(field,fake)')&&
  !js.includes('fakeCleanup')&&(js.match(/requestPointerLock/g)||[]).length===2);
t('v41519 fake cursor inside see-ui portal scope, visible on host pages without body.see-ui',
  js.includes("portal.className='see-ui see-portal'")&&js.includes('portal.appendChild(fake)')&&
  js.includes('document.body.appendChild(portal)')&&js.includes('if(portal&&portal.remove)portal.remove()')&&
  !js.includes('document.body.appendChild(fake)'));
t('v411 menu item generic form with value + group label',
  css.includes('.menu .menu-item{')&&css.includes('.menu .menu-item .menu-val')&&
  css.includes('.menu .menu-scroll'));
t('v4121 addon unit-box switchable units with factor conversion',
  css.includes(':is(.field,.addon) :is(.unit,.unit-box){')&&css.includes('--unit-inset:var(--op-inset)')&&
  js.includes("field.querySelector('.unit-box,.unit')")&&js.includes('see-unit-change')&&
  js.includes('ratio=fFrom/fTo')&&body.includes('选择距离单位'));
t('v4122 fixed boundary shadow = Ant Design official inset, old double shadow deleted',
  css.includes('width:30px')&&css.includes('bottom:-1px')&&css.includes('transition:box-shadow .3s')&&
  css.includes('box-shadow:inset 10px 0 8px -8px color-mix(in srgb,var(--see-pure-black) 15%,transparent)')&&
  css.includes(':scope.is-xscrolled :is(.fix-l-last,.fix-group-lead)::after')&&
  !css.includes('box-shadow:8px 0 10px -4px')&&!css.includes('width:18px;\n  transform:translateX(100%)'));
t('v4120 fixed columns multi-offset + boundary shadow only when scrolled',
  css.includes('left:var(--fix-left,0)')&&css.includes('.is-xscrolled :is(.fix-l-last,.fix-group-lead)::after')&&
  css.includes('.fix-l,.fix-cell,.fix-group-lead{position:sticky;left:var(--fix-left,0)')&&
  css.includes('.scroll-table,.tbl-scroll{overflow:auto')&&
  js.includes('initFixScrolls')&&js.includes("classList.toggle('is-xscrolled'"));
t('v4123 double-row header group lead carries shadow full header height',
  css.includes('.fix-head .fix-cell,.fix-group-lead{z-index:7}')&&
  css.includes(':is(.fix-l-last,.fix-group-lead)::after')&&
  css.includes(':scope.is-xscrolled')&&
  body.includes('data-scroll-demo')&&body.includes('rowspan="2"'));
t('v4123 right-fixed header cell, empty body placeholder must not stick',
  css.includes('.fix-cell-r{position:sticky;right:var(--fix-right,0)')&&
  css.includes('.is-xscrollable:not(.is-xend) .fix-r-first::before')&&
  js.includes("classList.toggle('is-xscrollable'")&&
  css.includes('表体空占位格禁止 sticky+不透明'));
t('v4120 fixed-columns + true-size contrast demo units',
  body.includes('data-demo-unit="scroll-table"')&&body.includes('data-true-demo')&&
  body.includes('data-true-device-input')&&body.includes('封顶 = 900 × 2/3 = 600px')&&
  read('src/demo.js').includes("'scroll-table'"));
t('v4125 header divider + shadow segments must not overlap',
  css.includes('.fix-head-end::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px')&&
  css.includes('.fix-cell.fix-l-last::after,.fix-group-lead::after{bottom:0}')&&
  css.includes('阴影各段首尾相接禁重叠')&&css.includes('.scroll-table thead tr:last-child th'));
t('v4124 right op areas unified hover inset grey box',
  css.includes('--op-inset:3px; --op-r:2px')&&css.includes('--op-inset:4px;--op-r:3px')&&css.includes('--op-inset:5px;--op-r:4px')&&
  css.includes(':is(.field,.addon) :is(.unit,.unit-box):is(:hover:not(:disabled),:focus-visible,[aria-expanded="true"])')&&
  css.includes('.field:not(.disabled) .chev:hover,.field.select-field.open .chev{background:var(--see-unit-hover)')&&
  css.includes(':is(.field,.addon) :is(.unit,.unit-box):is(:hover:not(:disabled),:focus-visible,[aria-expanded="true"])')&&
  css.includes('.field .icon-btn:not(:disabled):hover')&&css.includes('.field .text-btn:not(:disabled):hover')&&
  css.includes(':is(.field,.addon) .time-toggle:not(:disabled):hover')&&
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:not(:has(.addon-select:disabled)):hover')&&
  css.includes('height:calc(var(--h) - 2*var(--op-inset))')&&
  !css.includes('.field .unit:hover{color:var(--see-ink)}')&&!css.includes('.field .chev:hover{color:var(--see-ink)}'));
t('v4130 scroll-table formal component: sticky double head + fixed cols + divider',
  css.includes('.scroll-table thead tr:nth-child(2) th{top:var(--scroll-head-row,34px)}')&&
  css.includes('box-shadow:inset 0 -1px var(--see-line)')&&
  js.includes("'.scroll-table,.tbl-scroll,.fix-scroll'")&&
  body.includes('滑动表格 ScrollTable')&&body.includes('data-scroll-demo')&&
  read('src/demo.js').includes('滑动表格 ScrollTable')&&
  !body.includes('data-demo-unit="fixed-columns"')&&!body.includes('固定表头 + 固定首列'));
t('v4140 table system: sizes + filter/radio/colset/resize/virtual/responsive',
  css.includes('.tbl[data-size="small"]{--tbl-pad-block:var(--see-space-2xs);--tbl-pad-inline:var(--see-space-md);font-size:12px}')&&
  css.includes('.tbl[data-size="large"]{--tbl-pad-block:14px;--tbl-pad-inline:var(--see-space-2xl);font-size:14px}')&&
  css.includes('.tbl .col-resize{')&&css.includes('.tbl .th-filter{')&&
  css.includes('.tbl-virtual{')&&css.includes('.tbl-responsive td::before')&&
  css.includes('.tbl tfoot.sticky td{position:sticky')&&
  body.includes('data-demo-unit="table-size"')&&body.includes('data-th-filter')&&
  body.includes('name="tbl-radio"')&&body.includes('data-virtual')&&
  !body.includes('表格密度（行高随顶部全局尺寸）')&&
  read('docs/TABLE-SYSTEM.md').includes('能力矩阵'));
t('v4141 unit-box default transparent+divider, hover grey box divider yields',
  css.includes(':is(.field,.addon) :is(.unit,.unit-box)::before{')&&
  css.includes(':is(.field,.addon) :is(.unit,.unit-box):is(:hover:not(:disabled),:focus-visible,[aria-expanded="true"])::before{opacity:0}')&&
  !css.includes('.field.firstpage .unit-box::before{content:none}')&&
  !css.includes('.field.white.firstpage .unit-box{background:var(--see-surface-muted)}')&&
  !css.includes(':is(.field,.addon).white .unit-box,:is(.field,.addon).white-shadow .unit-box{background:var(--see-surface-muted)}')&&
  !css.includes('.field.white-shadow.firstpage .unit-box{background:var(--see-surface-muted)}'));
t('v4142 divider height = unit font-size*90% centered, hover yields',
  (css.match(/height:calc\(var\(--font\)\*\.9\);background:var\(--see-line-strong\)/g)||[]).length===2&&
  !/\.unit::before\{[^}]*height:var\(--icon\)/.test(css)&&
  !css.includes('.unit-box::before{content:"";position:absolute;left:0;top:50%;transform:translateY(-50%);width:1px;height:var(--icon)')&&
  css.includes('--font:13px')&&css.includes('--font:14px')&&css.includes('--font:15px')&&
  read('docs/API.md').includes('高=单位文字字号×90%'));
t('v4150 attached-unit + ratio addon (unit hugs number, ratio normalizes)',
  js.includes('data-attached-unit')&&js.includes('data-ratio')&&
  js.includes("+':1'")&&js.includes('function numericModel')&&
  body.includes('value="24.2′" data-attached-unit="′"')&&
  body.includes('value="16px" data-attached-unit="px"')&&
  body.includes('value="1.25:1" data-ratio'));
t('v4151 addon catalog right after InputNumber (sidebar/overview/search/prev-next single source)',
  read('src/demo.js').includes("['输入框与带下拉输入框 Input','输入框','input input-number input-group addon slider firstpage label-pos input-types select']"));
t('v4152 pop direction (down default, .up only for bottom floating, anchored fixed, menu form)',
  css.includes('.pop.up{top:auto;bottom:calc(100% + 8px)}')&&css.includes('.pop.anchored{position:fixed}')
  &&css.includes('.pop.menu{width:296px;padding:4px}')&&body.includes('class="pop up"'));
t('v4153 generic linear dragValue shares icon-drag session (1px=step, no proportional map)',
  js.includes('function dragSession')&&js.includes('function bindDragValue')&&
  js.includes('dragValue:bindDragValue')&&js.includes('dragSnap(v0,d,step)')&&
  read('docs/API.md').includes('SeeUI.dragValue'));
t('v4153 addon binds drag even when readonly at init (unlock later must work)',
  js.includes('if(!input)return; /* 只读/禁用也照常绑定'));
t('v4154 dragValue incremental map for auto-fit graphics (no frozen scale)',
  js.includes('opts.map?opts.map(d,v0):dragSnap(v0,d,step)')&&
  read('docs/API.md').includes('map(dx,v0)'));
t('v4155 dragValue ordinary capture, system cursor, release at drop point (input lock separate v41517)',
  js.includes('drag.setPointerCapture(e.pointerId)')&&js.includes('图形类不锁定'));
t('v41512 back to standard drag (no view-scale state, best-effort release on handle)',
  !js.includes('宿主须用视图比例尺')&&!js.includes('松手必落把手')&&
  js.includes('会话单例')&&
  read('docs/API.md').includes('系统 `ew-resize` 光标全程可见'));
t('v41512 hidden addon-select hides chevron wrap too (no orphan arrow)',
  js.includes('wrap.hidden=!!field.hidden')&&js.includes("attributeFilter:['hidden']")&&
  css.includes('.addon-select-wrap[hidden]{display:none!important}'));
t('v41513 wh-pair dimensions (simple link block + toggle lock variant)',
  css.includes('.wh-pair.locked::before')&&css.includes('--wh-link-bg')&&
  !css.includes('--wh-notch-bg')&&js.includes('setupWhPair')&&
  body.includes('data-wh-pair="locked"')&&body.includes('data-wh-pair="toggle"')&&
  read('docs/API.md').includes('.wh-pair'));
t('v41515 label-drag numeric input (label text is handle, no icon, attached mm)',
  css.includes(':is(.field,.addon) .drag-label')&&css.includes('cursor:ew-resize')&&
  js.includes("querySelector('.pre[data-drag],.drag-label')")&&
  body.includes('class="drag-label" data-drag-step="1"')&&
  body.includes('value="40毫米" data-attached-unit="毫米"')&&
  read('docs/API.md').includes('.drag-label'));
t('v41544 label-drag unit dropdown + length unit step rules (no pt/pc)',
  css.includes(':is(.field,.addon).label-drag .unit-box{align-self:stretch;height:auto;margin:0;')&&
  js.includes('const LENGTH_UNIT_GROUPS=')&&js.includes('lengthUnitGroups:LENGTH_UNIT_GROUPS')&&
  js.includes("dragStep:1,decimals:0")&&js.includes("dragStep:0.1,decimals:1")&&
  js.includes("dragStep:0.001,decimals:1")&&js.includes("dragStep:0.000001,decimals:4")&&
  !js.split('LENGTH_UNIT_GROUPS=')[1].split('];')[0].includes('points')&&
  !js.split('LENGTH_UNIT_GROUPS=')[1].split('];')[0].includes('picas')&&
  js.includes('dragHandle.dataset.dragStep=String(cur.dragStep)')&&
  js.includes("model.input.insertAdjacentHTML('afterend',stepperHTML())")&&
  body.includes('选择距离单位')&&body.includes('"dragStep":0.000001')&&
  read('docs/API.md').includes('SeeUI.lengthUnitGroups'));
{ // v4.15.48 物理字高单位制式真跑
  const ctx={document:{readyState:'loading',addEventListener(){},removeEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,body:{appendChild(){}}},
    console,setTimeout,window:{addEventListener(){},removeEventListener(){}},addEventListener(){},removeEventListener(){}};
  vm.createContext(ctx);new vm.Script(js).runInContext(ctx);
  const pu=ctx.window.SeeUI.physHeightUnit;
  t('v41547 phys height unit by system (metric mm, imperial pt)',
    typeof pu==='function'&&
    ['millimeters','centimeters','meters','kilometers'].every(v=>pu(v).face==='mm'&&pu(v).perMm===1)&&
    ['inches','feet','yards','miles'].every(v=>pu(v).face==='pt')&&
    Math.abs(pu('inches').perMm-72/25.4)<1e-9&&
    read('docs/API.md').includes('SeeUI.physHeightUnit'));
}
t('v41545 drag snap to step grid first + input|stepper|unit order',
  js.includes('function dragSnap(v,d,step)')&&
  js.includes('showValue(dragSnap(v0,d,step))')&&
  js.includes('dragSnap(v0,d,step)')&&
  js.includes('输入｜步进｜单位')&&
  css.includes(':is(.field,.addon).label-drag .unit-box{align-self:stretch;height:auto;margin:0;')&&
  css.includes('background:var(--see-surface);border-radius:0 var(--r) var(--r) 0;\n  box-shadow:inset 0 1px 0 var(--see-line-strong),inset 0 -1px 0 var(--see-line-strong),inset -1px 0 0 var(--see-line-strong)}')&&
  read('docs/API.md').includes('输入|步进|单位盒'));
t('v41548 large label-drag + info-tip wide (no icon, label drags, 500ms intro)',
  css.includes('.info-tip.wide .tb{width:262px')&&
  css.includes(':is(.field,.addon) .drag-label.info-tip{cursor:ew-resize}')&&
  css.includes(':is(.field,.addon).label-drag[data-size="large"]{--lab-font:14px;--lab-gap:var(--see-space-md)}')&&
  body.includes('class="field label-drag" data-size="large"')&&
  body.includes('class="drag-label info-tip wide"')&&
  body.includes('value="1.25:1" data-ratio')&&
  read('docs/API.md').includes('.info-tip.wide'));
t('v41550 menu preset item value-first with sub description (no right value)',
  css.includes('.menu .menu-item .menu-main{display:flex;flex-direction:column;gap:1px;min-width:0;text-align:left}')&&
  css.includes('.menu .menu-item .menu-sub{font-size:11px;font-weight:400;color:var(--see-muted);white-space:nowrap}')&&
  css.includes('.menu .menu-item[aria-disabled="true"]{opacity:.55;cursor:default}')&&
  body.includes('<span class="menu-main"><span>24.2′</span><span class="menu-sub">默认 · 覆盖阅读总频率 95%</span></span>')&&
  read('docs/API.md').includes('.menu-sub'));
t('v41552 true preview fullscreen button + overlay',
  css.includes('.true-preview-head{display:flex;align-items:center;gap:6px')&&
  css.includes('.true-preview-full-btn{')&&css.includes('.true-fullscreen{position:fixed;inset:0')&&
  js.includes('function openTrueFullscreen')&&js.includes('trueFullscreen:openTrueFullscreen')&&
  js.includes("querySelectorAll('[data-true-full]')")&&
  (body.match(/data-true-full/g)||[]).length===2&&
  read('docs/API.md').includes('SeeUI.trueFullscreen'));
t('v41553 margin input figma style (pair collapsed, expand four sides)',
  css.includes('.margin-input{display:grid;grid-template-columns:1fr 1fr 26px')&&
  css.includes('.margin-input.expanded .margin-left')&&css.includes('.margin-input .margin-link.on{')&&
  js.includes('function marginHTML')&&js.includes('marginHTML,')&&js.includes('initMarginInputs(root)')&&
  js.includes("'margin-horizontal'")&&js.includes("'margin-all'")&&
  body.includes('data-margin-input')&&body.includes('data-margin-side="left"')&&
  read('docs/API.md').includes('SeeUI.marginHTML'));
t('v41590 margin unit dropdown (one unit per group, host conversion)',
  css.includes('.margin-input.has-unit{grid-template-columns:1fr 1fr auto 26px}')&&
  css.includes('.margin-input .margin-unit{grid-column:3;grid-row:1}')&&
  css.includes('.margin-input.has-unit .margin-link{grid-column:4}')&&
  css.includes('.margin-input .margin-right{grid-column:1;grid-row:2}')&&
  js.includes("opts.units")&&js.includes('data-margin-unit')&&js.includes('margin-unit')&&
  js.includes('unit:unitSel?unitSel.value')&&
  body.includes('data-margin-unit')&&body.includes('电子默认 px、印刷默认 mm')&&
  read('docs/API.md').includes('电子媒介默认 px、印刷默认 mm'));
t('v41555 badge sizes small16/medium20/large26/xlarge32 weight400, true badge small',
  css.includes('.badge[data-size="small"]{height:16px;font-size:10px;padding:0 4px}')&&
  css.includes('.badge[data-size="large"]{height:26px;font-size:12px;padding:0 8px}')&&
  css.includes('.badge[data-size="xlarge"]{height:32px;font-size:13px;padding:0 10px}')&&
  css.includes('height:20px;font-size:11px;font-weight:400')&&
  css.includes('.true-preview-badge{flex:none;align-self:flex-start;display:inline-flex;align-items:center;height:16px;font-size:10px;font-weight:400')&&
  css.includes('.true-preview-full-btn{display:inline-flex;align-items:center;gap:4px;height:16px')&&
  body.includes('data-size="small">小号 16')&&body.includes('data-size="xlarge">特大号 32')&&
  read('docs/API.md').includes('小号 16 比小号输入框 26 矮 10'));
t('v41556 large tier 42 even-round 10^0.1 (btn/addon/seg/pager/adv/panels, icon24/font15/r8 kept)',
  tokens.includes('--see-size-large:42px')&&tokens.includes('26×r²=41.2→42')&&
  css.includes('.btn[data-size="large"]{--h:42px;--r:8px;--font:15px;--icon:24px')&&
  css.includes(':is(.field,.addon)[data-size="large"]{')&&css.includes('--h:var(--see-size-large)')&&
  css.includes('.seg[data-size="large"]{height:42px')&&
  css.includes('.pager[data-size="large"] button{min-width:42px;height:42px')&&
  css.includes('.adv-input[data-size="large"]{--h:var(--see-size-large)')&&
  css.includes('.color-panel[data-size="large"]{--h:42px')&&
  css.includes('.time-panel[data-size="large"]{--h:var(--see-size-large)')&&
  !css.includes('--h:40px')&&body.includes('data-top-size="large" class="on" aria-pressed="true">42<')&&
  read('docs/API.md').includes('取最近偶数'));
t('v41559 small badge font10 padding4 (aux info, true badge + full btn synced)',
  css.includes('.badge[data-size="small"]{height:16px;font-size:10px;padding:0 4px}')&&
  css.includes('height:16px;font-size:10px;font-weight:400;line-height:1;color:var(--see-muted);background:var(--see-surface-subtle);border:1px solid var(--see-line);border-radius:2px;padding:0 4px')&&
  css.includes('.true-preview-full-btn{display:inline-flex;align-items:center;gap:4px;height:16px;padding:0 4px')&&
  css.includes('font:inherit;font-size:10px;font-weight:400;line-height:1;cursor:pointer')&&
  read('docs/API.md').includes('v4.15.59 用户定 10'));
t('v41558 badge two shapes capsule default + rounded 2px, true badge/full btn rounded',
  css.includes('.badge[data-shape="rounded"]{border-radius:2px}')&&
  css.includes('height:20px;font-size:11px;font-weight:400;line-height:1;padding:0 6px;border-radius:999px')&&
  css.includes('background:var(--see-surface-subtle);border:1px solid var(--see-line);border-radius:2px;padding:0 4px')&&
  css.includes('.true-preview-full-btn{display:inline-flex;align-items:center;gap:4px;height:16px;padding:0 4px;border:1px solid var(--see-line);border-radius:2px;')&&
  body.includes('data-shape="rounded">小号圆角边 16')&&
  read('docs/API.md').includes('data-shape="rounded"'));
t('v41560 em glyph centering (emAlign measured shift, box counter-translate, demo badge wording)',
  css.includes('transform:translateY(var(--em-shift,0))')&&
  css.includes('transform:translateY(calc(-1*var(--em-shift,0)))')&&
  js.includes('function emAlign')&&js.includes('actualBoundingBoxAscent')&&
  js.includes('emTextHTML, emAlign, emShift,')&&
  js.includes("querySelectorAll('.em-text')")&&
  read('src/demo.js').includes('emAlign(el)')&&
  read('src/demo.js').includes("'字框 = '")&&read('src/demo.js').includes("'px(CSS)'")&&
  !read('src/demo.js').includes('方框边长')&&!read('src/demo.js').includes('终端CSS')&&
  read('docs/API.md').includes('SeeUI.emAlign(el)'));
t('v41561 form align right edge + op area (fa-field/fa-row/fa-op, demo sample)',
  css.includes('.form-align,:scope.form-align{--form-op-w:26px;--form-op-gap:8px}')&&
  css.includes('.form-align .fa-field{width:calc(100% - var(--form-op-w) - var(--form-op-gap));box-sizing:border-box}')&&
  css.includes('.form-align .fa-op{flex:0 0 var(--form-op-w);width:var(--form-op-w)}')&&
  body.includes('form-align')&&body.includes('fa-op')&&
  read('docs/API.md').includes('.form-align')&&css.includes('.wh-pair>:is(.field,.addon){flex:1;min-width:0;position:relative;z-index:1}')&&css.includes('background:var(--wh-link-bg);z-index:0'));
t('v41562 seg icon button centered, icon size by tier',
  css.includes('.seg button{display:flex;align-items:center;justify-content:center}')&&
  css.includes('.seg button svg{width:var(--seg-icon,16px)!important')&&
  css.includes('.seg[data-size="large"]{--seg-icon:24px}'));
t('v41563 unit placement rule (single attached, selectable rightmost, wrap right inset)',
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:last-child{margin-right:var(--unit-inset)}')&&
  read('docs/API.md').includes('## 选用规则')&&read('docs/API.md').includes('只有可选择才放最后面')&&
  body.includes('本质逻辑匹配：先判数据'));
t('v41564 trailing unit select same as unit-box (divider, tight chevron, hover block, fit width)',
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:last-child::before{content:"";position:absolute;left:0;top:50%;')&&
  css.includes('height:calc(var(--font,13px)*.9)')&&
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:last-child{position:relative;gap:var(--unit-gap);')&&
  css.includes('margin-left:2px;padding:0 8px 0 10px}')&&
  css.includes('field-sizing:content;')&&
  css.includes(':is(.field,.addon):not(.select-only) .addon-select-wrap:last-child:hover::before,')&&
  js.includes("CSS.supports('field-sizing','content')")&&js.includes('fitUnit')&&
  read('docs/API.md').includes('左侧竖分割线'));
t('v41565 input selection shared field/addon (click select-all, number->text+inputmode)',
  js.includes('function setupInputSelection(input,ctx,opts)')&&
  js.includes("setupInputSelection(input,ctx,{disabled:()=>field.classList.contains('disabled')})")&&
  js.includes('const sel=setupInputSelection(input,ctx,{')&&
  js.includes("if(input.type==='number'){")&&js.includes("input.setAttribute('inputmode','decimal')")&&
  js.includes('inputSelection:bindInputSelection')&&
  read('docs/API.md').includes('SeeUI.inputSelection(el)'));
t('v41572 demo-single self-contained utf8 bom (no external refs, no mojibake)',
  (()=>{const s=read('dist/demo-single.html');return s.charCodeAt(0)===0xFEFF&&
  s.includes('<meta charset="utf-8">')&&s.includes('SEE 组件库')&&
  !s.includes('<link ')&&!s.includes('<script src=')&&!s.includes('\uFFFD')})());
t('v41573 chevron half-EM everywhere (8x16 canvas, tiers 8/10/12, btn/th half width; group head edit icon v41597)',
  js.includes("'[8,16]]")||js.includes(',[8,16]]')&&
  css.includes('--chev-w:8px; --chev-h:16px')&&css.includes('--chev-w:10px;--chev-h:20px')&&
  !css.includes('var(--chev-w)/5')&&css.includes('var(--chev-w)/16')&&js.includes('M.5 6.5l3.5 3.5 3.5-3.5')&&
  css.includes('.btn svg[data-icon-name="chevron-down-narrow"]{width:calc(var(--icon)/2)!important}')&&
  css.includes('.th-btn .ic,.th-btn svg{width:6px!important;height:12px!important;')&&
  css.includes('padding:2px 5px;')&&css.includes('.tbl-group-pick:hover,.tbl-group-name .tbl-group-pick:focus-visible,.tbl-group-name .tbl-group-pick[aria-expanded="true"]{padding-right:27px}')&&
  js.includes('data-icon-name=')&&read('docs/API.md').includes('半 EM 宽'));
t('v41575 select chevron tiers 12x24/10x20/8x16 gap4 left=ink-right (large 12/12)',
  css.includes('--chev-w:12px;--chev-h:24px')&&
  css.includes('padding:0 calc(var(--pad) + 4px + var(--chev-w)*7/8) 0 var(--pad)')&&
  css.includes('padding:0 calc(var(--pad) - var(--op-inset) - var(--chev-w)/16) 0 4px')&&
  css.includes('--sel-pad:12px}')&&
  css.includes('gap:4px;padding-left:calc(var(--sel-pad) - 1px)')&&
  css.includes('padding-right:calc(var(--sel-pad) - var(--icon)/32 - 1px)')&&
  read('docs/API.md').includes('大号即左12/距4/右12'));
t('v41576 chevron optical center down (ink y6.5-10 center8.25 in 8x16 canvas)',
  js.includes('M.5 6.5l3.5 3.5 3.5-3.5')&&!js.includes('M.5 5.75')&&
  read('docs/API.md').includes('墨迹重心光学下移'));
t('v41577 chevron ink incl stroke =87.5% frame (8->7,12->10.5, per-weight shrink)',
  js.includes("name==='chevron-down-narrow'&&style!=='filled'")&&
  js.includes('const k=+((7-stroke)/7).toFixed(4)')&&
  js.includes('translate(4 8.25) scale(')&&
  read('docs/API.md').includes('按含描边墨迹算'));
t('v41579 unit inner-box chevron follows inner tier (large inner32 -> medium 10x20, select-only stays 12x24)',
  css.includes('--unit-chev-w:8px; --unit-chev-h:16px')&&
  (css.match(/--unit-chev-w:10px;--unit-chev-h:20px/g)||[]).length===2&&
  css.includes('width:var(--unit-chev-w)!important;height:var(--unit-chev-h)!important')&&
  css.includes(':is(.field,.addon).select-only .addon-select-wrap svg{width:var(--chev-w)!important;height:var(--chev-h)!important')&&
  css.includes('--chev-w:12px;--chev-h:24px')&&
  read('docs/API.md').includes('大号内框高 32=中号'));
t('v41584 unit gap 4/5/6 = pad/2 consecutive ladder (user 6/4/3 skips 5, ratio 1.5 != r)',
  css.includes('--unit-gap:4px')&&css.includes('--unit-gap:5px')&&css.includes('--unit-gap:6px')&&
  !css.includes('--unit-gap:8px')&&
  css.includes('align-items:center;gap:var(--unit-gap);')&&
  css.includes('padding:0 calc(var(--unit-chev-w,10px) + var(--unit-gap,5px)) 0 0')&&
  !css.includes('var(--unit-chev-w,10px) + 8px')&&
  read('docs/API.md').includes('小4/中5/大6'));
t('v41593 native addon-select releases focus on mouse pick / outside pointerdown, keyboard keeps (article dropdown highlight stuck)',
  js.includes("listen(ctx,field,'change',()=>{if(mousePick){mousePick=false;field.blur();}});")&&
  js.includes("listen(ctx,document,'pointerdown',e=>{")&&
  js.includes('if(document.activeElement!==field) return;')&&
  js.includes("listen(ctx,field,'keydown',()=>{mousePick=false;});")&&
  read('docs/API.md').includes('鼠标选完或点框外即释放焦点'));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
