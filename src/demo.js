/* SEE UI 演示脚本：仅组件库演示页使用，宿主页面不要引入。
   核心已包 IIFE，演示也只经 SeeUI 出口取函数/图标注册表，不吃全局。 */
const {iconSVG,fieldHTML,selectHTML,labeledHTML,emTextHTML,emAlign,icons:ICONS,iconWeights:ICON_WEIGHTS,iconGlyphStrokes:ICON_GLYPH_STROKES,setLocked:setFieldLocked}=window.SeeUI;
const ICON_MAP=Object.fromEntries(ICONS.map(i=>[i[0],i]));
/* 演示区：每种类型只摆一行，尺寸由顶部全局变量统一控制，不再小/中/大各摆一份 */
function buildMainGrids(){
  const size='large';
  document.getElementById('grid-main').insertAdjacentHTML('beforeend',
    '<div data-demo-unit="input-number">'+fieldHTML(size,'text','文本','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'number','160','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'plain-unit','80','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'double','80','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'preset','100%','')+'</div>'
    + '<div class="hd" data-demo-unit="input-number">带图标 · 纯输入</div>'
    + '<div class="hd" data-demo-unit="input-number">带图标 · 数字步进（默认基础型）</div>'
    + '<div class="hd" data-demo-unit="input-number">带图标 · 带选项</div>'
    + '<div class="hd" data-demo-unit="input-number">带图标 · 双选项</div>'
    + '<div class="hd" data-demo-unit="input-number">带图标 · 旁下拉选常用值</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'icon-text','文本','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'icon-number','160','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'unit','80','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'icon-double','80','')+'</div>'
    + '<div data-demo-unit="input-number">'+fieldHTML(size,'icon-preset','100%','')+'</div>');
  document.getElementById('grid-slider').insertAdjacentHTML('beforeend',
    '<div data-demo-unit="slider">'+fieldHTML(size,'slider','50%','')+'</div>');
  document.getElementById('grid-firstpage').insertAdjacentHTML('beforeend',
    '<div data-demo-unit="firstpage">'+fieldHTML(size,'firstpage','274.873','')+'</div>');
  const gridLabel = document.getElementById('grid-label');
  if(gridLabel){
    gridLabel.insertAdjacentHTML('beforeend',
      '<div class="rowlab" data-demo-unit="label-pos">输入框</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'top','行高',fieldHTML(size,'icon','160%',''),{required:true})+'</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'left','行高',fieldHTML(size,'icon','160%',''),{required:true})+'</div>'
      + '<div class="rowlab" data-demo-unit="label-pos">下拉</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'top','字重',selectHTML(size,'','single','选项一'))+'</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'left','字重',selectHTML(size,'','single','选项一'))+'</div>'
      + '<div class="rowlab" data-demo-unit="label-pos">首页面型</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'top','视角',fieldHTML(size,'firstpage','274.873',''),{lock:true})+'</div>'
      + '<div data-demo-unit="label-pos">'+labeledHTML(size,'left','视角',fieldHTML(size,'firstpage','274.873',''),{lock:true,locked:true})+'</div>');
  }
  /* 状态只演示不可用：默认/移入/操作在上方输入框上直接可见，不重复摆行 */
  document.querySelector('[data-mount="disabled"]').innerHTML =
    fieldHTML(size,'icon','34%','');
  document.querySelector('[data-mount="disabled"] .field').classList.add('disabled');
}
if(document.getElementById('grid-main'))buildMainGrids();
let applyGlobalStyleSize=null;
/* ---------- 全局工具条 + 预览舞台 ----------
   舞台组件在行为绑定（下方 .field 循环、开关/分段绑定）之前生成，
   因此拖图标回位、步进、单位弹框、下拉、勾选/开关/分段都是真实交互。
   样式/尺寸在顶部导航（改现有节点，不重渲染、不清输入值）；
   样式只改组件本身（输入框/按钮/卡片等），页面框架固定不变、仅演示框底随白阴影变灰；
   状态只改舞台。 */
(function buildGlobalPreview(){
  const stage=document.getElementById('gt-stage');
  const grid=document.getElementById('gt-grid');
  if(!stage||!grid) return;
  const S='large', V='white-shadow';
  const cell=(inner,err)=>'<div class="gt-cell">'+inner
    +(err?'<div class="gt-err">'+err+'</div>':'')+'</div>';
  grid.innerHTML =
      cell(labeledHTML(S,'top','行高',fieldHTML(S,'icon','160%',V),{required:true}),'请输入 0–300 之间的百分比')
    + cell(labeledHTML(S,'top','字重',selectHTML(S,V,'single','选项一')),'请选择一项')
    + cell(labeledHTML(S,'top','视角',fieldHTML(S,'firstpage','274.873',V),{lock:true}))
    + cell(labeledHTML(S,'top','段间距',fieldHTML(S,'unit','80',V)))
    + cell(labeledHTML(S,'top','不透明度',fieldHTML(S,'slider','50%',V)))
    + cell('<div class="labeled" data-size="'+S+'"><span class="lab">按钮</span>'
        +'<div class="gt-row">'
        +'<button type="button" class="btn primary white-ctx" data-size="'+S+'">确定</button>'
        +'<button type="button" class="btn secondary white-ctx" data-size="'+S+'">次要</button>'
        +'<button type="button" class="btn outline white-ctx" data-size="'+S+'">线框</button>'
        +'<button type="button" class="btn text white-ctx" data-size="'+S+'">文字</button>'
        +'</div></div>')
    + cell('<div class="labeled" data-size="'+S+'"><span class="lab">选择</span>'
        +'<div class="gt-row">'
        +'<label class="chk white" data-size="'+S+'"><input type="checkbox" checked>已选</label>'
        +'<button type="button" class="switch on white" data-size="'+S+'" role="switch" aria-checked="true" aria-label="开关"></button>'
        +'<div class="seg white" data-size="'+S+'" role="group" aria-label="分段选择">'
        +'<button type="button" class="on" aria-pressed="true">左</button>'
        +'<button type="button" aria-pressed="false">中</button>'
        +'<button type="button" aria-pressed="false">右</button></div>'
        +'</div></div>');
  const cur={env:'white-shadow',size:'large',state:'default'};
  const note=document.getElementById('gt-note');
  const ENV_LAB={grey:'灰底',white:'描边','white-shadow':'白阴影'};
  const SIZE_LAB={small:'26',medium:'32',large:'42'};
  const STATE_LAB={default:'Default',hover:'Hover',focus:'Focus',disabled:'Disabled',error:'Error'};
  function apply(){
    stage.dataset.state=cur.state;
    const dis=cur.state==='disabled', err=cur.state==='error';
    stage.setAttribute('aria-disabled',dis?'true':'false');
    stage.querySelectorAll('.field').forEach(f=>{
      f.classList.toggle('white',cur.env==='white');
      f.classList.toggle('white-shadow',cur.env==='white-shadow');
      f.classList.toggle('disabled',dis);
      f.classList.toggle('error',err);
      f.dataset.size=cur.size;
      if(f.dataset.type==='select'){
        f.dataset.state=err?'error':'';
        const b=f.querySelector('.select-btn');
        if(b){ err?b.setAttribute('aria-invalid','true'):b.removeAttribute('aria-invalid'); }
        if(dis||err) f.classList.remove('open');
      }
      if(dis||err){ const um=f.querySelector('.unit-menu'); if(um) um.classList.remove('open');
        const ub=f.querySelector('.unit'); if(ub) ub.setAttribute('aria-expanded','false'); }
      f.querySelectorAll('input,button').forEach(el=>{ el.disabled=dis; });
    });
    stage.querySelectorAll('.labeled,.btn,.chk,.switch,.seg')
      .forEach(el=>{ el.dataset.size=cur.size; });
    stage.querySelectorAll('.btn').forEach(b=>{
      b.classList.toggle('white-ctx',cur.env!=='white-shadow');
      b.classList.toggle('white-shadow',cur.env==='white-shadow'); b.disabled=dis;
    });
    stage.querySelectorAll('.chk,.switch,.seg').forEach(el=>{
      el.classList.toggle('white',cur.env==='white');
      el.classList.toggle('white-shadow',cur.env==='white-shadow');
    });
    stage.querySelectorAll('.chk input,.switch,.seg button')
      .forEach(el=>{ el.disabled=dis; });
    if(note) note.textContent=ENV_LAB[cur.env]+' · '+SIZE_LAB[cur.size]+' · '
      +STATE_LAB[cur.state]+'｜样式只改组件、页面框架固定（仅演示框底随白阴影变灰）；尺寸/主题在顶部导航；状态只作用于此舞台';
    document.querySelectorAll('[data-top-env],[data-top-size],[data-gt-state]')
      .forEach(b=>{
        const on=b.dataset.topEnv===cur.env||b.dataset.topSize===cur.size
          ||b.dataset.gtState===cur.state;
        b.classList.toggle('on',on);
        b.setAttribute('aria-pressed',on?'true':'false');
      });
  }
  /* 样式只改组件：所有字段/按钮/选择/表面组件统一切换，不只舞台；
     页面框架（顶栏/侧栏/主区）固定一份，绝不随样式变；唯一例外是
     demo.css 里演示框底色随白阴影变灰（纯白组件在白底看不清）。
     按钮的 white-ctx 是按钮自身在灰底/描边样式下的次/线框外观，不是外框。
     后生成节点由 MutationObserver 补应用。 */
  function applyEnvTo(rootEl){
    const q=sel=>{const out=[];if(rootEl.matches&&rootEl.matches(sel))out.push(rootEl);
      if(rootEl.querySelectorAll)out.push(...rootEl.querySelectorAll(sel));return out;};
    q('.field:not(.label-drag)').forEach(f=>{f.classList.toggle('white',cur.env==='white');
      f.classList.toggle('white-shadow',cur.env==='white-shadow');});
    q('.btn').forEach(b=>{b.classList.toggle('white-ctx',cur.env!=='white-shadow');
      b.classList.toggle('white-shadow',cur.env==='white-shadow');});
    /* 标签拖无外框：标签在白框外，样式类不加到其容器（v4.15.69
       用户截图框外套框）；输入组合内层 adv-input 是段不是独立框，
       样式类只加容器，内层不重复加。 */
    q('.chk,.switch,.seg,.pager,.chip,.toggle-group,.people-pick,.seg-mini,.backtop,.float-actions button,.btn-group,.btn-split,.badge').forEach(el=>{
      el.classList.toggle('white',cur.env==='white');
      el.classList.toggle('white-shadow',cur.env==='white-shadow');});
    q('.adv-input,.tag-input,.otp,.tbl-search,.tbl-select').forEach(el=>{
      if(el.classList.contains('adv-input')&&el.closest('.field,.addon'))return;
      el.classList.toggle('white',cur.env==='white');
      el.classList.toggle('white-shadow',cur.env==='white-shadow');});
  }
  function applyEnvironment(){
    document.body.dataset.env=cur.env;
    applyEnvTo(document);
  }
  /* 尺寸作用于全页：所有带 data-size 的组件（字段/按钮/勾选/开关/分段/标签/
     分页/表格/表单文本）统一改档；无 data-size 的同类组件补上当前档，
     避免个别样板停在默认中档。后生成节点由同一观察器补应用。
     表格密度、图标预览尺寸是组件自身的局部控制，之后仍可单独改，
     下次切全局尺寸时再统一。 */
  const SIZE_SEL='.field,.btn,.chk,.switch,.seg,.labeled,.pager,.tbl,.adv-input,.btn-group,.btn-split,[data-size]';
  function applySizeTo(rootEl){
    /* 超小号 xsmall 是按钮专有档，不随全局尺寸改档 */
    q2(rootEl,SIZE_SEL).forEach(el=>{ if(el.dataset.size==='xsmall')return; if(el.dataset.size!==cur.size) el.dataset.size=cur.size; });
  }
  function q2(rootEl,sel){const out=[];if(rootEl.matches&&rootEl.matches(sel))out.push(rootEl);
    if(rootEl.querySelectorAll)out.push(...rootEl.querySelectorAll(sel));return out;}
  function applySize(){
    document.body.dataset.size=cur.size;
    applySizeTo(document);
    /* 局部尺寸控制与全局同步显示：表格密度 seg、图标预览 seg（16/20/24） */
    document.querySelectorAll('[data-density]').forEach(b=>{
      const on=b.dataset.density===cur.size;
      b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');});
    const ip=document.querySelector('[data-icon-preview="'
      +({small:16,medium:20,large:24}[cur.size])+'"]');
    if(ip&&!ip.classList.contains('on')) ip.click();
  }
  applyGlobalStyleSize=()=>{applyEnvironment();applySize();};
  new MutationObserver(muts=>{muts.forEach(m=>m.addedNodes.forEach(n=>{
    if(n.nodeType===1){applyEnvTo(n);applySizeTo(n);}}));})
    .observe(document.body,{childList:true,subtree:true});
  document.querySelector('.top-controls').addEventListener('click',e=>{
    const b=e.target.closest('[data-top-env],[data-top-size]'); if(!b) return;
    if(b.dataset.topEnv){cur.env=b.dataset.topEnv; apply(); applyEnvironment();}
    else {cur.size=b.dataset.topSize; apply(); applySize();}
  });
  document.querySelector('.gt-bar').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.gtState) cur.state=b.dataset.gtState;
    else return;
    apply();
  });
  apply();
})();
/* lab-lock toggle：标签旁锁按钮点按切换锁定态 */
document.addEventListener('click', e=>{
  const b=e.target.closest('.lab-lock'); if(!b) return;
  const on=b.classList.toggle('on');
  b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', on?'已锁定，点击解锁':'未锁定，点击锁定');
  b.innerHTML=iconSVG(on?'lock':'unlock',{weight:400});
  const field=b.closest('.labeled')?.querySelector('.field')
    || b.closest('.label-row')?.nextElementSibling;
  if(field) setFieldLocked(field,on);
});

/* 选择框演示区：每种类型一行，尺寸随顶部全局变量 */
(function(){
  const size='large';
  function chkRow(size){
    return '<div class="choice-row">'
      +'<label class="chk" data-size="'+size+'"><input type="checkbox">未选</label>'
      +'<label class="chk" data-size="'+size+'"><input type="checkbox" checked>已选</label>'
      +'<label class="chk" data-size="'+size+'"><input type="checkbox" data-indeterminate="1">半选</label>'
      +'<label class="chk" data-size="'+size+'"><input type="checkbox" checked disabled>禁用</label></div>';
  }
  function radioRow(size){
    const name='radio-demo';
    return '<div class="choice-row">'
      +'<label class="chk" data-size="'+size+'"><input type="radio" name="'+name+'">未选</label>'
      +'<label class="chk" data-size="'+size+'"><input type="radio" name="'+name+'" checked>已选</label>'
      +'<label class="chk" data-size="'+size+'"><input type="radio" name="'+name+'" disabled>禁用</label></div>';
  }
  function switchRow(size){
    return '<div class="choice-row">'
      +'<button type="button" class="switch" data-size="'+size+'" role="switch" aria-checked="false" aria-label="关"></button>'
      +'<button type="button" class="switch on" data-size="'+size+'" role="switch" aria-checked="true" aria-label="开"></button>'
      +'<button type="button" class="switch on" data-size="'+size+'" role="switch" aria-checked="true" aria-label="禁用" disabled></button></div>';
  }
  function segRadioHTML(size){
    return '<div class="seg" data-size="'+size+'" role="radiogroup" aria-label="分段单选">'
      +'<label class="on"><input type="radio" name="seg-radio-demo" checked>电子媒介</label>'
      +'<label><input type="radio" name="seg-radio-demo">印刷媒介</label></div>';
  }
  function segHTML(size,disabled){
    return '<div class="seg'+(disabled?' disabled':'')+'" data-size="'+size+'" role="group" aria-label="分段选择">'
      +'<button type="button" class="on" aria-pressed="true"'+(disabled?' disabled':'')+'>左</button>'
      +'<button type="button" aria-pressed="false"'+(disabled?' disabled':'')+'>中</button>'
      +'<button type="button" aria-pressed="false"'+(disabled?' disabled':'')+'>右</button></div>';
  }
  function build(id){
    const g=document.getElementById(id); if(!g) return;
    const row=(label,cell,unit)=>'<div class="rowlab" data-demo-unit="'+unit+'">'+label+'</div><div data-demo-unit="'+unit+'">'+cell+'</div>';
    g.insertAdjacentHTML('beforeend',
      row('下拉单选',selectHTML(size,'','single','选项一'),'select')
      +row('带图标下拉',selectHTML(size,'','icon','左对齐'),'select')
      +row('可搜索下拉',selectHTML(size,'','search','选项二'),'select')
      +row('多选下拉',selectHTML(size,'','multi','已选 2 项'),'select')
      +row('下拉状态','<div class="choice-row">'
        +selectHTML(size,'','single','选项一','disabled')
        +selectHTML(size,'','single','选项一','error')
        +selectHTML(size,'','single','请选择','placeholder')+'</div>','select')
      +row('勾选',chkRow(size),'checkbox')
      +row('单选',radioRow(size),'radio')
      +row('开关',switchRow(size),'switch')
      +row('分段选择',segHTML(size,false),'segmented')
      +row('分段状态',segHTML(size,true),'segmented')
      +row('分段单选',segRadioHTML(size),'segmented')
      +row('勾选组','<div class="choice-row" role="group" aria-label="勾选组">'
        +'<label class="chk" data-size="'+size+'"><input type="checkbox" checked>选项一</label>'
        +'<label class="chk" data-size="'+size+'"><input type="checkbox">选项二</label>'
        +'<label class="chk" data-size="'+size+'"><input type="checkbox">选项三</label></div>','checkbox-group')
      +row('单选按钮组','<span class="btn-group" role="radiogroup" aria-label="单选按钮组">'
        +'<button type="button" class="btn outline on" data-size="'+size+'" aria-pressed="true">选项一</button>'
        +'<button type="button" class="btn outline" data-size="'+size+'" aria-pressed="false">选项二</button>'
        +'<button type="button" class="btn outline" data-size="'+size+'" aria-pressed="false">选项三</button></span>','radio-group')
    );
  }
  build('grid-select');
  document.querySelectorAll('[data-indeterminate]').forEach(i=>{ i.indeterminate=true; });
})();

/* 常用类型（输入框区内） */
(function(){
 const g=document.getElementById('grid-common'); if(!g) return;
 const eye=iconSVG('eye',{weight:400});
 const search=iconSVG('search',{weight:400});
 const rows=[
  ['基础文本','<div class="field" data-size="SIZE"><input value="普通文本" aria-label="基础文本"></div>'],
  ['搜索','<div class="field" data-size="SIZE"><span class="drag" style="cursor:default">'+search+'</span><input placeholder="搜索…"></div>'],
  ['密码','<div class="field" data-size="SIZE"><input type="password" value="123456"><button type="button" class="icon-btn pw-toggle" aria-label="显示密码" aria-pressed="false">'+eye+'</button></div>'],
  ['前后缀','<div class="field" data-size="SIZE"><span class="affix">¥</span><input value="100"><span class="affix suffix">元</span></div>'],
  ['日期/时间','<div class="field" data-size="SIZE"><input type="date" value="2026-12-19"></div>'],
  ['颜色','<div class="field color-field" data-size="SIZE" data-color-picker data-value="#244594"><button type="button" class="color-trigger" aria-label="选择颜色"><span class="color-chip"><i></i></span></button><input class="color-hex" value="#244594" aria-label="颜色十六进制值"><span class="color-alpha-wrap"><input class="color-alpha" value="100" inputmode="numeric" aria-label="透明度"><span aria-hidden="true">%</span></span></div>'],
  ['只读/复制','<div class="field readonly" data-size="SIZE"><input value="只读内容" readonly><button type="button" class="text-btn copy-btn">复制</button></div>'],
  ['错误状态','<div><div class="field error" data-size="SIZE"><input value="abc"></div><div class="err">请输入数字</div></div>'],
 ];
 rows.forEach(([lab,tpl])=>{
   const unit='input'+(['搜索','密码','日期/时间','颜色'].includes(lab)?' input-types':'');
   g.insertAdjacentHTML('beforeend','<div class="rowlab" data-demo-unit="'+unit+'">'+lab+'</div><div data-demo-unit="'+unit+'">'+tpl.replaceAll('SIZE','large')+'</div>');
 });
 const extra =
  '<div class="rowlab" data-demo-unit="input textarea">多行文本</div><div data-demo-unit="input textarea"><div class="field textarea"><textarea>多行文本…</textarea></div></div>';
 g.insertAdjacentHTML('beforeend',extra);

 /* 密码显隐由核心 SeeUI.init 绑定（图标 eye/eye-off 同步切换），演示不再重复绑 */
 document.querySelectorAll('.copy-btn').forEach(b=>b.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(b.previousElementSibling.value);ok=true;}catch(e){}b.textContent=ok?'已复制':'复制失败';setTimeout(()=>b.textContent='复制',1200);});
 document.querySelectorAll('.switch').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on')?'true':'false');});
 document.querySelectorAll('.seg').forEach(seg=>seg.addEventListener('change',e=>{const l=e.target.closest('label');if(!l)return;seg.querySelectorAll('label').forEach(x=>x.classList.toggle('on',x===l));}));
 document.querySelectorAll('.seg').forEach(seg=>seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;seg.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});}));
 /* 颜色选择器由核心 SeeUI.init 绑定（Figma 式面板），演示不再重复绑 */
})();

/* 按钮整套：每种类型一行，尺寸随顶部全局变量 */
(function(){
 const plus=iconSVG('plus',{weight:500});
 const trash=iconSVG('trash',{weight:500});
 const chev=iconSVG('chevron-down-narrow',{weight:500,class:'chev-ic'});
 function build(){
  const B=(cls,size,label,extra='')=>'<button type="button" class="btn '+cls+'" data-size="'+size+'" '+extra+'>'+label+'</button>';
  let out='';
  const size='large';
  out+='<div class="rowlab">按钮</div><div class="btn-row">'
   +B('primary',size,'确定')+B('secondary',size,'取消')+B('outline',size,'线框')
   +B('text',size,'文字按钮')+B('text neutral',size,'中性文字')
   +B('danger',size,'删除')+B('danger-outline',size,'危险线框')+B('text danger-text',size,'危险文字')
   +'</div>';
  out+='<div class="rowlab">图标按钮</div><div class="btn-row">'
   +B('primary',size,plus+'新建')+B('outline',size,plus+'添加')+B('secondary',size,trash+'删除')
   +B('icon-only secondary',size,plus,'aria-label="添加" title="添加"')
   +B('icon-only outline',size,trash,'aria-label="删除" title="删除"')
   +B('icon-only primary',size,plus,'aria-label="新建" title="新建"')
   +B('icon-only text',size,plus,'aria-label="添加" title="添加"')
   +'</div>';
  out+='<div class="rowlab">状态</div><div class="btn-row">'
   +B('primary',size,'默认')+B('primary',size,'不可用','disabled')
   +B('secondary',size,'不可用','disabled')+B('outline',size,'不可用','disabled')
   +B('text',size,'不可用','disabled')+B('danger',size,'不可用','disabled')
   +B('icon-only secondary',size,plus,'disabled aria-label="添加"')
   +B('icon-only secondary on',size,plus,'aria-pressed="true" aria-label="已展开" title="已展开（开关态）"')
   +'</div>';
  out+='<div class="rowlab">加载中</div><div class="btn-row">'
   +B('primary loading',size,'<span class="spinner" aria-hidden="true"></span>保存中…','aria-busy="true" aria-disabled="true" tabindex="-1"')
   +B('outline loading',size,'<span class="spinner" aria-hidden="true"></span>加载中…','aria-busy="true" aria-disabled="true" tabindex="-1"')
   +B('icon-only primary loading',size,'<span class="spinner" aria-hidden="true"></span>','aria-busy="true" aria-label="加载中" tabindex="-1"')
   +'</div>';
  out+='<div class="rowlab">组合</div><div class="btn-row">'
   +'<span class="btn-group" role="group" aria-label="对齐">'
   +B('outline on',size,'左','aria-pressed="true"')+B('outline',size,'中','aria-pressed="false"')+B('outline',size,'右','aria-pressed="false"')
   +'</span>'
   +'<span class="btn-split">'+B('primary',size,'保存')+B('primary',size,chev,'aria-label="更多保存选项" aria-haspopup="menu"')+'</span>'
   +'<span class="btn-split">'+B('outline',size,'导出')+B('outline',size,chev,'aria-label="更多导出选项" aria-haspopup="menu"')+'</span>'
   +'</div>';
  out+='<div class="rowlab">超小号</div><div class="btn-row">'
   +B('primary','xsmall','确定')+B('outline','xsmall','线框')+B('outline','xsmall',plus+'添加')
   +B('icon-only outline','xsmall',plus,'aria-label="添加" title="添加"')
   +B('secondary','xsmall','不可用','disabled')
   +'</div>';
  out+='<div class="rowlab">整行</div><div style="max-width:320px">'
   +B('primary block',size,'整行主按钮')+'</div>';
  return out;
 }
 const g=document.getElementById('grid-buttons'); if(g) g.innerHTML=build();
 document.querySelectorAll('.btn-group').forEach(gr=>gr.addEventListener('click',e=>{
   const b=e.target.closest('button'); if(!b||b.disabled) return;
   gr.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});
 }));
})();

/* 分类组件：每类一个模板（tpl-general/layout/navigation/entry/display/feedback/other），
   数据录入另拆 tpl-inputs 承载全部输入类型、集中在「输入框」一区；
   克隆到对应面板，样式随顶部切换；顺序与侧栏/总览 CATS 一致，事件统一委托 */
(function(){
 document.querySelectorAll('[data-tpl]').forEach(host=>{
   const tpl=document.getElementById(host.dataset.tpl);
   if(tpl) host.appendChild(tpl.content.cloneNode(true));
 });
 const modal=document.getElementById('lib-modal');
 const drawer=document.getElementById('lib-drawer');
 const sheet=document.getElementById('lib-sheet');
 const toasts=document.getElementById('lib-toasts');
 /* 覆盖层不在任何演示单元内，路由会把它们留在隐藏 stash 里，
    点「打开」只加 .open 却看不见。初始化时移到 body，关闭态
    靠各自 display:none 隐藏，不挡页面。 */
 [modal,drawer,sheet,toasts,document.getElementById('lib-action-sheet'),
   document.getElementById('lib-m-dialog')]
   .forEach(el=>{if(el)document.body.appendChild(el);});
 function toast(msg,cls){
   const t=document.createElement('div');
   t.className='toast'+(cls?' '+cls:''); t.textContent=msg;
   toasts.appendChild(t); setTimeout(()=>t.remove(),2600);
 }
 document.addEventListener('click',e=>{
   const tab=e.target.closest('.tabs button:not(:disabled)');
   if(tab){tab.parentElement.querySelectorAll('button').forEach(b=>{
     b.classList.toggle('on',b===tab);b.setAttribute('aria-selected',b===tab?'true':'false');
     b.tabIndex=b===tab?0:-1;});return;}
   const pg=e.target.closest('.pager button:not(:disabled)');
   if(pg && /^[0-9]+$/.test(pg.textContent.trim())){
     pg.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===pg));return;}
   const star=e.target.closest('.rate button');
   if(star){const bs=[...star.parentElement.children];const i=bs.indexOf(star);
     bs.forEach((b,j)=>{b.classList.toggle('on',j<=i);b.setAttribute('aria-checked',j===i?'true':'false');b.innerHTML=iconSVG('star',{size:20,weight:400,style:j<=i?'filled':'outline'});});return;}
   const tagX=e.target.closest('.tag button');
   if(tagX){tagX.closest('.tag').remove();return;}
   const alertX=e.target.closest('.alert .x');
   if(alertX){alertX.closest('.alert').remove();return;}
   const popBtn=e.target.closest('[data-pop]');
   document.querySelectorAll('.pop.open').forEach(p=>{
     if(!popBtn || p!==popBtn.nextElementSibling){
       p.classList.remove('open');
       const b=p.previousElementSibling; if(b) b.setAttribute('aria-expanded','false');}});
   if(popBtn){const p=popBtn.nextElementSibling;const open=p.classList.toggle('open');
     popBtn.setAttribute('aria-expanded',open?'true':'false');return;}
   const openDlg=(wrap,sel)=>{wrap._trigger=e.target.closest('button');wrap.classList.add('open');
     const f=wrap.querySelector(sel); if(f) f.focus();};
   const closeDlg=wrap=>{wrap.classList.remove('open');
     if(wrap._trigger&&wrap._trigger.isConnected) wrap._trigger.focus(); wrap._trigger=null;};
   if(e.target.closest('[data-open-modal]')){openDlg(modal,'[data-close]');return;}
   if(e.target.closest('[data-close]')||e.target===modal){closeDlg(modal);return;}
   if(e.target.closest('[data-open-drawer]')){openDlg(drawer,'[data-close-drawer]');return;}
   if(e.target.closest('[data-close-drawer]')){closeDlg(drawer);return;}
   if(e.target.closest('[data-open-sheet]')){openDlg(sheet,'[data-close-sheet]');return;}
   if(e.target.closest('[data-close-sheet]')){closeDlg(sheet);return;}
   const smBtn=e.target.closest('[data-settings-menu]');
   document.querySelectorAll('.settings-menu.open').forEach(m=>{
     if(!smBtn||m!==smBtn.nextElementSibling){m.classList.remove('open');
       const b=m.previousElementSibling;if(b)b.setAttribute('aria-expanded','false');}});
   if(smBtn){const m=smBtn.nextElementSibling;const open=m.classList.toggle('open');
     smBtn.setAttribute('aria-expanded',open?'true':'false');return;}
   const ok=e.target.closest('[data-toast]');
   if(ok){toast(ok.dataset.toast,'ok');return;}
   const err=e.target.closest('[data-toast-err]');
   if(err){toast(err.dataset.toastErr,'err2');return;}
 });
 document.addEventListener('keydown',e=>{
   const wrap=modal.classList.contains('open')?modal:drawer.classList.contains('open')?drawer:sheet.classList.contains('open')?sheet:null;
   if(e.key==='Tab'&&wrap){ /* 焦点困在弹框/抽屉内，aria-modal 才成立 */
     const items=[...wrap.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex]:not([tabindex="-1"])')]
       .filter(el=>el.offsetParent!==null);
     if(items.length){const first=items[0],last=items[items.length-1];
       if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
       else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
     return;
   }
   if(e.key!=='Escape')return;
   [modal,drawer,sheet].forEach(w=>{if(w.classList.contains('open')){w.classList.remove('open');
     if(w._trigger&&w._trigger.isConnected)w._trigger.focus();w._trigger=null;}});
   document.querySelectorAll('.pop.open').forEach(p=>{p.classList.remove('open');
     const b=p.previousElementSibling; if(b)b.setAttribute('aria-expanded','false');});
   document.querySelectorAll('.dd-menu.open').forEach(m=>{m.classList.remove('open');
     const b=m.previousElementSibling; if(b)b.setAttribute('aria-expanded','false');});
   document.querySelectorAll('[data-ctx-menu].open').forEach(m=>m.classList.remove('open'));
 });
})();

/* 表格全状态 + 图表：模板各克隆一份，样式随顶部切换，事件委托 */
(function(){
 const tt=document.getElementById('table-template');
 document.querySelectorAll('[data-tables]').forEach(h=>{if(tt)h.appendChild(tt.content.cloneNode(true));});
 const ct=document.getElementById('chart-template');
 document.querySelectorAll('[data-charts]').forEach(h=>{if(ct)h.appendChild(ct.content.cloneNode(true));});

 function mainRows(root){return [...root.querySelectorAll('tbody tr[data-row]')];}
 function detailOf(row){const n=row.nextElementSibling;return n&&n.classList.contains('tbl-detail')?n:null;}
 function applyTable(root){
   const q=(root.querySelector('[data-search]').value||'').trim();
   const f=root.querySelector('[data-filter].on').dataset.filter;
   const size=+root.querySelector('[data-page-size]').value;
   let page=+root.dataset.page||1;
   const matched=mainRows(root).filter(r=>
     (f==='全部'||r.dataset.status===f)&&(!q||r.dataset.name.includes(q)));
   const pages=Math.max(1,Math.ceil(matched.length/size));
   if(page>pages)page=pages; root.dataset.page=page;
   const visible=new Set(matched.slice((page-1)*size,page*size));
   mainRows(root).forEach(r=>{
     const show=visible.has(r); r.hidden=!show;
     const d=detailOf(r); if(d&&!show)d.hidden=true;
   });
   root.querySelector('[data-page-info]').textContent=
     '共 '+matched.length+' 条 · 第 '+page+' / '+pages+' 页';
   const pager=root.querySelector('[data-pager]');
   pager.innerHTML='<button type="button" data-page-btn="prev" '+(page<=1?'disabled':'')+' aria-label="上一页">'+iconSVG('chevron-left',{size:16,weight:400})+'</button>'
     +Array.from({length:pages},(_,i)=>'<button type="button" data-page-btn="'+(i+1)+'" class="'+(i+1===page?'on':'')+'">'+(i+1)+'</button>').join('')
     +'<button type="button" data-page-btn="next" '+(page>=pages?'disabled':'')+' aria-label="下一页">'+iconSVG('chevron-right',{size:16,weight:400})+'</button>';
   updateSelection(root);
   const total=mainRows(root).reduce((sum,r)=>sum+(+r.querySelector('[data-sort-val]').dataset.sortVal||0),0);
   root.querySelector('[data-total]').textContent=total.toLocaleString('zh-CN');
 }
 function updateSelection(root){
   const checks=mainRows(root).filter(r=>!r.hidden).map(r=>r.querySelector('.row-check'));
   const checked=checks.filter(c=>c.checked);
   const all=root.querySelector('[data-check-all]');
   all.checked=checks.length>0&&checked.length===checks.length;
   all.indeterminate=checked.length>0&&checked.length<checks.length;
   mainRows(root).forEach(r=>r.classList.toggle('sel',r.querySelector('.row-check').checked));
   const bulk=root.querySelector('[data-bulk]');
   bulk.classList.toggle('show',checked.length>0);
   root.querySelector('[data-bulk-text]').textContent='已选 '+checked.length+' 项';
 }
 document.querySelectorAll('[data-main-table]').forEach(root=>{mainRows(root).forEach((r,i)=>r.dataset.orig=i);applyTable(root);});
 /* 表格尺寸样品：三档切换/单选/表头筛选/列显隐/列宽拖动/虚拟滚动 */
 document.querySelectorAll('[data-table-size-demo]').forEach(root=>{
   const tbl=root.querySelector('[data-size-table]');
   root.addEventListener('click',e=>{
     const sz=e.target.closest('[data-tbl-size]');
     if(sz){root.querySelectorAll('[data-tbl-size]').forEach(b=>b.classList.toggle('on',b===sz));tbl.dataset.size=sz.dataset.tblSize;return;}
     const fb=e.target.closest('[data-th-filter]');
     if(fb){const m=root.querySelector('[data-filter-menu]');m.hidden=!m.hidden;fb.setAttribute('aria-expanded',!m.hidden);return;}
     const fv=e.target.closest('[data-filter-val]');
     if(fv){root.querySelectorAll('[data-filter-val]').forEach(b=>b.classList.toggle('on',b===fv));
       root.querySelector('[data-th-filter]').classList.toggle('on',fv.dataset.filterVal!=='全部');
       tbl.querySelectorAll('tbody tr').forEach(r=>r.hidden=fv.dataset.filterVal!=='全部'&&r.dataset.status!==fv.dataset.filterVal);
       root.querySelector('[data-filter-menu]').hidden=true;}
   });
   root.addEventListener('change',e=>{
     if(e.target.matches('[name="tbl-radio"]'))tbl.querySelectorAll('tbody tr').forEach(r=>r.classList.toggle('sel',r.contains(e.target)&&e.target.checked));
     const tg=e.target.closest('[data-col-toggle]');
     if(tg)root.querySelectorAll('[data-col="'+tg.dataset.colToggle+'"]').forEach(c=>c.classList.toggle('col-hidden',!tg.checked));
   });
   root.querySelectorAll('[data-col-resize]').forEach(h=>h.addEventListener('pointerdown',e=>{
     const th=h.closest('th'),x0=e.clientX,w0=th.offsetWidth;h.setPointerCapture(e.pointerId);
     const move=ev=>{th.style.width=Math.max(80,w0+ev.clientX-x0)+'px';};
     const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);};
     h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);e.preventDefault();
   }));
   const v=root.querySelector('[data-virtual]'),vb=root.querySelector('[data-virtual-body]'),RH=27,TOTAL=1000;
   const renderV=()=>{const start=Math.max(0,Math.floor(v.scrollTop/RH)-2),end=Math.min(TOTAL,start+16);
     vb.innerHTML='<tr><td colspan="2" style="height:'+(start*RH)+'px;padding:0;border:0"></td></tr>'
      +Array.from({length:end-start},(_,i)=>'<tr style="height:'+RH+'px"><td>第 '+(start+i+1)+' 行</td><td class="num">'+((start+i+1)*10)+'</td></tr>').join('')
      +'<tr><td colspan="2" style="height:'+((TOTAL-end)*RH)+'px;padding:0;border:0"></td></tr>';};
   v.addEventListener('scroll',renderV);renderV();
 });

 function startEdit(cell){
   if(cell.querySelector('input'))return;
   const old=cell.textContent.trim();
   cell.innerHTML='<input class="cell-edit" value="'+old.replace(/"/g,'&quot;')+'" aria-label="编辑备注">';
   const input=cell.querySelector('input'); input.focus(); input.select();
   let done=false;
   const finish=save=>{if(done)return;done=true;cell.textContent=save?(input.value.trim()||old):old;};
   input?.addEventListener('keydown',e=>{
     if(e.key==='Enter')finish(true);
     if(e.key==='Escape')finish(false);
     e.stopPropagation();
   });
   input.addEventListener('blur',()=>finish(true));
 }
 function sortBy(root,th){
   const key=th.dataset.sort;
   const cur=th.getAttribute('aria-sort');
   const next=cur==='ascending'?'descending':cur==='descending'?'none':'ascending';
   root.querySelectorAll('th.sortable').forEach(h=>{
     h.setAttribute('aria-sort','none');h.querySelector('.sort-ic').innerHTML=iconSVG('sort',{size:16,weight:500});});
   th.setAttribute('aria-sort',next);
   th.querySelector('.sort-ic').innerHTML=iconSVG(next==='ascending'?'arrow-up':next==='descending'?'arrow-down':'sort',{size:16,weight:500});
   if(next==='none'){const tb=root.querySelector('tbody');
     mainRows(root).sort((a,b)=>a.dataset.orig-b.dataset.orig)
       .forEach(r=>{tb.appendChild(r);const d=detailOf(r);if(d)tb.appendChild(d);});
     applyTable(root);return;}
   const dir=next==='ascending'?1:-1;
   const tbody=root.querySelector('tbody');
   const rows=mainRows(root).sort((a,b)=>{
     if(key==='value')return dir*((+a.querySelector('[data-sort-val]').dataset.sortVal)-(+b.querySelector('[data-sort-val]').dataset.sortVal));
     return dir*a.dataset.name.localeCompare(b.dataset.name,'zh-CN');
   });
   rows.forEach(r=>{tbody.appendChild(r);const d=detailOf(r);if(d)tbody.appendChild(d);});
   applyTable(root);
 }

 document.addEventListener('click',e=>{
   const root=e.target.closest('[data-main-table]');
   if(root){
     const chip=e.target.closest('[data-filter]');
     if(chip){root.querySelectorAll('[data-filter]').forEach(c=>c.classList.toggle('on',c===chip));
       root.dataset.page=1;applyTable(root);return;}
     const dens=e.target.closest('[data-density]');
     if(dens){root.querySelectorAll('[data-density]').forEach(b=>b.classList.toggle('on',b===dens));
       root.querySelector('[data-table]').dataset.size=dens.dataset.density;return;}
     const th=e.target.closest('th.sortable');
     if(th){sortBy(root,th);return;}
     const exp=e.target.closest('[data-expand]');
     if(exp){const d=detailOf(exp.closest('tr'));const open=d.hidden;
       d.hidden=!open;exp.classList.toggle('open',open);exp.setAttribute('aria-expanded',open);return;}
     const edit=e.target.closest('[data-edit]');
     if(edit){startEdit(edit.closest('tr').querySelector('.editable'));return;}
     const del=e.target.closest('[data-del]');
     if(del){const r=del.closest('tr');const d=detailOf(r);if(d)d.remove();r.remove();applyTable(root);return;}
     if(e.target.closest('[data-add-row]')){
       const tbody=root.querySelector('tbody');const n=(+root.dataset.addSeq||0)+1;root.dataset.addSeq=n;
       const tr=document.createElement('tr');
       tr.dataset.row='';tr.dataset.orig=1000+n;tr.dataset.status='待处理';tr.dataset.name='新区域'+n;
       tr.innerHTML='<td><input type="checkbox" class="tbl-check row-check" aria-label="选择新区域'+n+'"></td>'
        +'<td><button type="button" class="icon-act expand-btn" data-expand aria-expanded="false">'+iconSVG('chevron-right',{size:16,weight:400})+'</button></td>'
        +'<td><div class="cell-main"><span class="avatar sm">新</span><span>新区域'+n+'<div class="cell-sub">刚新增</div></span></div></td>'
        +'<td data-col="status"><span class="badge amber"><span class="dot"></span>待处理</span></td>'
        +'<td class="num" data-sort-val="100">100</td>'
        +'<td><span class="mini-progress"><i style="width:10%"></i></span>10%</td>'
        +'<td class="num trend-up">'+iconSVG('arrow-up',{size:16,weight:500})+' +0.0%</td><td class="editable" title="双击编辑备注">新备注</td>'
        +'<td><button type="button" class="icon-act" data-edit>编辑</button><button type="button" class="icon-act danger" data-del>删除</button></td>';
       const det=document.createElement('tr');det.className='tbl-detail';det.hidden=true;
       det.innerHTML='<td colspan="9">新区域'+n+'详情。</td>';
       tbody.append(tr,det);
       if(!root.querySelector('[data-toggle-col]').checked)
         tr.querySelector('[data-col="status"]').classList.add('col-hidden');
       root.dataset.page=999;applyTable(root);return;}
     const pg=e.target.closest('[data-page-btn]');
     if(pg&&!pg.disabled){const cur=+root.dataset.page||1;
       root.dataset.page=pg.dataset.pageBtn==='prev'?cur-1:pg.dataset.pageBtn==='next'?cur+1:+pg.dataset.pageBtn;
       applyTable(root);return;}
     if(e.target.closest('[data-bulk-clear]')){
       mainRows(root).forEach(r=>r.querySelector('.row-check').checked=false);updateSelection(root);return;}
     if(e.target.closest('[data-bulk-export]')){
       const n=mainRows(root).filter(r=>r.querySelector('.row-check').checked).length;
       root.querySelector('[data-bulk-text]').textContent='已选 '+n+' 项 · 已导出（演示）';return;}
   }
   const tree=e.target.closest('[data-tree-toggle]');
   if(tree){const open=tree.getAttribute('aria-expanded')!=='true';
     tree.setAttribute('aria-expanded',open);tree.classList.toggle('open',open);
     tree.closest('table').querySelectorAll('[data-tree-child]').forEach(r=>r.hidden=!open);return;}
   const act=e.target.closest('[data-state-action]');
   if(act){const item=act.closest('.lib-item');const msg=item&&item.querySelector('[data-state-msg]');
     const root=act.closest('[data-main-table]');
     if(root&&act.dataset.stateAction.includes('清除')){const q=root.querySelector('[data-search]');if(q)q.value='';
       root.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('on',b.dataset.filter==='全部'));
       root.dataset.page=1;applyTable(root);}
     if(msg){msg.textContent=act.dataset.stateAction;
       if(act.dataset.stateAction.includes('重新加载'))setTimeout(()=>{msg.textContent='已恢复（演示）';},600);}
     else act.textContent=act.dataset.stateAction;return;}
   const legend=e.target.closest('[data-legend]');
   if(legend){const card=legend.closest('[data-chart]');const off=legend.classList.toggle('off');
     card.querySelectorAll('[data-series="'+legend.dataset.legend+'"]')
       .forEach(g=>g.classList.toggle('series-off',off));return;}
   const mode=e.target.closest('[data-mode-btn]');
   if(mode){const card=mode.closest('[data-chart]');
     card.querySelectorAll('[data-mode-btn]').forEach(b=>b.classList.toggle('on',b===mode));
     card.querySelectorAll('[data-chart-mode]').forEach(g=>g.toggleAttribute('hidden',g.dataset.chartMode!==mode.dataset.modeBtn));return;}
 });
 document.addEventListener('input',e=>{
   const root=e.target.closest('[data-main-table]'); if(!root)return;
   if(e.target.matches('[data-search]')){root.dataset.page=1;applyTable(root);}
 });
 document.addEventListener('change',e=>{
   const root=e.target.closest('[data-main-table]'); if(!root)return;
   if(e.target.matches('[data-page-size]')){root.dataset.page=1;applyTable(root);return;}
   if(e.target.matches('[data-check-all]')){
     mainRows(root).filter(r=>!r.hidden).forEach(r=>r.querySelector('.row-check').checked=e.target.checked);
     updateSelection(root);return;}
   if(e.target.matches('.row-check')){updateSelection(root);return;}
   if(e.target.matches('[data-toggle-col]')){
     root.querySelectorAll('[data-col="status"]').forEach(c=>c.classList.toggle('col-hidden',!e.target.checked));return;}
 });
 document.addEventListener('dblclick',e=>{
   const cell=e.target.closest('[data-main-table] td.editable');
   if(cell)startEdit(cell);
 });
 document.addEventListener('keydown',e=>{
   const th=e.target.closest&&e.target.closest('[data-main-table] th.sortable');
   if(th&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sortBy(th.closest('[data-main-table]'),th);}
 });
})();


/* 进阶录入行为（模板已在分类克隆阶段统一克隆）：事件委托 */
(function(){
 /* 日历：2026-12，1日周二，范围10-16，今天19 */
 document.querySelectorAll('[data-calendar]').forEach(cal=>{
   let year=2026,month=11; /* 0 基：2026-12，范围 10-16，今天 19（仅该月） */
   const grid=cal.querySelector('[data-cal-days]'),head=cal.querySelector('[data-cal-head]');
   const render=()=>{
     head.textContent=year+' 年 '+(month+1)+' 月';
     const first=(new Date(year,month,1).getDay()+6)%7; /* 周一为首列 */
     const days=new Date(year,month+1,0).getDate();
     const prevDays=new Date(year,month,0).getDate();
     let html='';
     for(let i=first-1;i>=0;i--)html+='<button type="button" class="dim" disabled>'+(prevDays-i)+'</button>';
     for(let d=1;d<=days;d++){
       const cur=year===2026&&month===11;
       const cls=cur&&d===19?'today':cur&&(d===10||d===16)?'on':cur&&d>10&&d<16?'range':'';
       html+='<button type="button" class="'+cls+'" data-day="'+d+'">'+d+'</button>';
     }
     grid.innerHTML=html;
   };
   cal.querySelector('[data-cal-prev]').addEventListener('click',()=>{month--;if(month<0){month=11;year--;}render();});
   cal.querySelector('[data-cal-next]').addEventListener('click',()=>{month++;if(month>11){month=0;year++;}render();});
   cal._calLabel=()=>year+' 年 '+(month+1)+' 月';
   render();
 });
 /* 虚拟列表演示数据 */
 document.querySelectorAll('[data-vlist]').forEach(v=>{
   let html='';for(let i=1;i<=100;i++)html+='<div>列表项 '+i+'<span>#'+i+'</span></div>';
   v.innerHTML=html;
 });
 /* 轮播 */
 const slides=[['第一张','var(--see-chart-1)'],['第二张','var(--see-chart-2)'],['第三张','var(--see-chart-3)']];
 document.querySelectorAll('[data-carousel]').forEach(c=>{
   c.dataset.i=0;
   c.querySelector('[data-car-dots]').innerHTML=slides.map((s,i)=>'<button type="button" data-dot="'+i+'" class="'+(i===0?'on':'')+'" aria-label="第'+(i+1)+'张"></button>').join('');
 });
 function carShow(c,i){
   i=(i+slides.length)%slides.length;c.dataset.i=i;
   c.style.background=slides[i][1];
   c.querySelector('[data-car-title]').textContent=slides[i][0];
   c.querySelectorAll('[data-dot]').forEach((d,j)=>d.classList.toggle('on',j===i));
 }
 document.addEventListener('click',e=>{
   const toastBtn=e.target.closest('[data-adv-toast]');
   if(toastBtn){const t=document.createElement('div');t.className='toast ok';t.textContent=toastBtn.dataset.advToast;
     const host=document.getElementById('lib-toasts');if(host){host.appendChild(t);setTimeout(()=>t.remove(),2600);}return;}
   const cas=e.target.closest('[data-cas]');
   if(cas){const root=cas.closest('[data-cascader]');
     cas.closest('ul').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===cas));
     const path=[...root.querySelectorAll('ul')].map(ul=>{const on=ul.querySelector('button.on');return on?on.textContent.trim():'';}).filter(Boolean);
     root.parentElement.querySelector('[data-cas-path]').textContent='已选：'+path.join(' / ');return;}
   const move=e.target.closest('[data-move]');
   if(move){const root=move.closest('[data-transfer]');
     const from=root.querySelector(move.dataset.move==='right'?'[data-from]':'[data-to]');
     const to=root.querySelector(move.dataset.move==='right'?'[data-to]':'[data-from]');
     [...from.querySelectorAll('label')].filter(l=>l.querySelector('input').checked)
       .forEach(l=>{l.querySelector('input').checked=false;to.appendChild(l);});return;}
   const day=e.target.closest('[data-day]');
   if(day){const cal=day.closest('[data-calendar]');
     cal.querySelectorAll('[data-day]').forEach(b=>b.classList.remove('on','range'));
     day.classList.add('on');
     cal.querySelector('[data-cal-text]').textContent='已选：'+(cal._calLabel?cal._calLabel():'')+' '+day.dataset.day+' 日';return;}
   const nav=e.target.closest('[data-side-nav] button,[data-top-nav] button');
   if(nav){nav.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===nav);if(b===nav)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});return;}
   const car=e.target.closest('[data-car]');
   if(car){const c=car.closest('[data-carousel]');carShow(c,+c.dataset.i+ +car.dataset.car);return;}
   const dot=e.target.closest('[data-dot]');
   if(dot){carShow(dot.closest('[data-carousel]'),+dot.dataset.dot);return;}
   const gal=e.target.closest('[data-gallery] button');
   if(gal){gal.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===gal);b.setAttribute('aria-pressed',b===gal?'true':'false');});
     gal.closest('.lib-item').querySelector('[data-gallery-text]').textContent='预览：'+gal.textContent+'（点选切换）';return;}
   const rm=e.target.closest('[data-file-remove]');
   if(rm){rm.closest('.file-item').remove();return;}
   if(e.target.closest('[data-backtop]')){window.scrollTo({top:0,behavior:'smooth'});return;}
   const cp=e.target.closest('[data-copy-code]');
   if(cp){(async()=>{let ok=false;try{await navigator.clipboard.writeText('const size = 32; // medium\nfield.height = size;');ok=true;}catch(e){}
     cp.textContent=ok?'已复制':'复制失败';setTimeout(()=>cp.textContent='复制',1200);})();return;}
   const acItem=e.target.closest('[data-ac-list] button');
   if(acItem){const item=acItem.closest('.lib-item');
     acItem.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===acItem));
     item.querySelector('[data-ac]').value=acItem.textContent.replace(/组件|提及/g,'').trim();return;}
 });
 document.addEventListener('input',e=>{
   if(e.target.matches('[data-ac]')){
     const list=e.target.closest('.lib-item').querySelector('[data-ac-list]');
     const q=e.target.value.trim();
     list.querySelectorAll('button').forEach(b=>{b.style.display=!q||b.textContent.includes(q)?'':'none';});return;}
   if(e.target.matches('[data-cmdk-input]')){
     const list=e.target.closest('[data-cmdk]').querySelector('[data-cmdk-list]');
     const q=e.target.value.trim();
     list.querySelectorAll('.item').forEach(it=>{it.style.display=!q||it.textContent.includes(q)?'':'none';});return;}
   if(e.target.matches('[data-count]')){
     e.target.parentElement.querySelector('[data-count-text]').textContent=e.target.value.length+' / 100';return;}
   if(e.target.matches('[data-pwd]')){
     const v=e.target.value;let s=0;
     if(v.length>=6)s++;if(/[a-zA-Z]/.test(v)&&/\d/.test(v))s++;if(v.length>=10&&/[^a-zA-Z0-9]/.test(v))s++;
     const meter=e.target.parentElement.querySelector('[data-pwd-meter]');
     [...meter.children].forEach((bar,i)=>{bar.className=i<s?'on'+s:'';});
     e.target.parentElement.querySelector('[data-pwd-text]').textContent='强度：'+(['弱','弱','中','强'][s]||'弱');return;}
 });
 document.addEventListener('keydown',e=>{
   const otp=e.target.closest&&e.target.closest('[data-otp] input');
   if(otp){
     const inputs=[...otp.parentElement.children];const i=inputs.indexOf(otp);
     if(e.key==='Backspace'&&!otp.value&&i>0){inputs[i-1].focus();inputs[i-1].select();}
     return;}
   const tagIn=e.target.closest&&e.target.closest('[data-tag-input] input');
   if(tagIn&&e.key==='Enter'){
     e.preventDefault();const v=tagIn.value.trim();if(!v)return;
     const tag=document.createElement('span');tag.className='tag';
     tag.textContent=v;
     const x=document.createElement('button');x.type='button';x.innerHTML=iconSVG('close',{size:16,weight:400});
     x.setAttribute('aria-label','移除'+v);tag.appendChild(x);
     tagIn.before(tag);tagIn.value='';return;}
 });
 document.addEventListener('input',e=>{
   const otp=e.target.closest&&e.target.closest('[data-otp] input');
   if(otp){otp.value=otp.value.replace(/\D/g,'').slice(-1);
     if(otp.value){const inputs=[...otp.parentElement.children];const i=inputs.indexOf(otp);
       if(i<inputs.length-1)inputs[i+1].focus();}}
 });
 document.addEventListener('paste',e=>{
   const otp=e.target.closest&&e.target.closest('[data-otp] input'); if(!otp)return;
   const digits=((e.clipboardData||{}).getData('text')||'').replace(/\D/g,''); if(!digits)return;
   e.preventDefault();const inputs=[...otp.parentElement.children];let i=inputs.indexOf(otp);
   [...digits].forEach(d=>{if(i<inputs.length)inputs[i++].value=d;});
   inputs[Math.min(i,inputs.length-1)].focus();
 });
})();


/* 分类目录 + 全局查找（七大类，与演示区分类顺序一致） */
(function(){

 /* ---- 图标系统：占位填充 + 用法样板 + 可搜索目录 ---- */
 (function(){
   document.querySelectorAll('[data-em-text]').forEach(el=>{el.innerHTML=emTextHTML(el.dataset.emText);emAlign(el);});
   document.querySelectorAll('[data-preview-controls]').forEach(ctl=>{
     const host=ctl.closest('[data-true-demo]')||document;
     const font=ctl.querySelector('[data-preview-font]'),weight=ctl.querySelector('[data-preview-weight]'),text=ctl.querySelector('[data-preview-text]');
     let committed=text.value;
     const sync=()=>{host.querySelectorAll('[data-em-text]').forEach(el=>{
       el.style.setProperty('--preview-font',font.value);
       el.style.setProperty('--preview-weight',weight.value);
       el.innerHTML=emTextHTML(committed.trim()||'示例');emAlign(el);});};
     [font,weight].forEach(el=>el.addEventListener('change',sync));
     /* 示例文字不实时生效（v4.15.42）：点「确定」/Enter 才变，点外部/Esc 放弃草稿 */
     const confirmText=()=>{committed=text.value;sync();closePops();
       ctl.querySelectorAll('[data-preview-pop-btn]').forEach(b=>b.setAttribute('aria-expanded','false'));};
     const confirmBtn=ctl.querySelector('[data-preview-text-confirm]');
     if(confirmBtn)confirmBtn.addEventListener('click',e=>{e.stopPropagation();confirmText();});
     text.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();confirmText();}});
     sync();
     const closePops=()=>{ctl.querySelectorAll('.pop.open').forEach(p=>p.classList.remove('open'));text.value=committed;};
     ctl.querySelectorAll('[data-preview-pop-btn]').forEach(btn=>btn.addEventListener('click',e=>{
       e.stopPropagation();const pop=ctl.querySelector('[data-preview-pop="'+btn.dataset.previewPopBtn+'"]');
       const willOpen=!pop.classList.contains('open');closePops();
       ctl.querySelectorAll('[data-preview-pop-btn]').forEach(b=>b.setAttribute('aria-expanded','false'));
       if(willOpen){pop.classList.add('open');btn.setAttribute('aria-expanded','true');
         const f=pop.querySelector('select,input');if(f)f.focus();}}));
     document.addEventListener('click',e=>{if(!ctl.contains(e.target))closePops();});
     document.addEventListener('keydown',e=>{if(e.key==='Escape')closePops();});
     const emBtn=ctl.querySelector('[data-preview-em]');
     if(emBtn)emBtn.addEventListener('click',()=>{const on=!emBtn.classList.contains('on');
       emBtn.classList.toggle('on',on);emBtn.setAttribute('aria-checked',String(on));
       host.classList.toggle('em-off',!on);});
   });
   document.querySelectorAll('[data-true-demo]').forEach(host=>{
     const input=host.querySelector('[data-true-device-input]'),cap=host.querySelector('[data-true-cap]');
     const sync=()=>{const h=Math.max(300,+input.value||900);host.style.setProperty('--true-device-height',h+'px');
       if(cap)cap.textContent='封顶 = '+h+' × 2/3 = '+Math.round(h*2/3)+'px';
       host.querySelectorAll('[data-true-badge]').forEach(b=>{const px=+b.dataset.trueBadge;
         const over=1.25*px+33>h*2/3;
         b.textContent='字框 = '+(px*25.4/96).toFixed(2)+' mm = '+(px*72/96).toFixed(2)+' pt = '+px+'px(CSS)'+(over?' · 格内滚动':'');});};
     if(input)input.addEventListener('input',sync);sync();
   });
   document.querySelectorAll('[data-see-icon]').forEach(el=>{
     el.innerHTML=iconSVG(el.dataset.seeIcon,{
       size:+el.dataset.iconSize||16,
       style:el.dataset.iconStyle||'outline',
       weight:+el.dataset.iconWeight||400});
   });
   document.querySelectorAll('[data-icon-usage]').forEach(host=>{
     host.innerHTML='<div class="field" data-size="large">'
       +'<span class="drag" style="cursor:default" aria-hidden="true">'
       +iconSVG('search',{size:24,weight:400})+'</span>'
       +'<input value="搜索关键词" readonly tabindex="-1" aria-label="图标用法样板">'
       +'<span class="icon-btn" style="cursor:default" aria-hidden="true">'
       +iconSVG('close',{size:24,weight:400})+'</span></div>'
     +'<div class="lib-row">'
     +'<button type="button" class="btn outline" data-size="large">'
     +iconSVG('plus',{size:24,weight:500})+'新建</button>'
     +'<button type="button" class="btn primary" data-size="large">'
     +iconSVG('check',{size:24,weight:500})+'保存</button>'
     +'<button type="button" class="btn icon-only secondary" data-size="large" aria-label="已收藏" title="已收藏（实心）">'
     +iconSVG('star',{size:24,style:'filled',weight:500})+'</button>'
     +'<span style="font-size:13px;color:var(--see-muted)">文字同基线 '
     +iconSVG('info',{size:16,weight:400})+' 说明</span></div>';
   });

   const weightsHost=document.querySelector('[data-icon-weights]');
   if(weightsHost) weightsHost.innerHTML=[400,500,700,900].map(w=>{
     const sw=ICON_WEIGHTS[w];
     const actual=[16,20,24].map(sz=>+(sw*sz/24).toFixed(2)).join(' / ');
     const use={400:'正文 Regular、输入框、菜单',500:'按钮 Medium、列表标题',700:'标题 Bold、选中强调',900:'大标题、极强调（或直接实心）'}[w];
     return '<tr><td><b>'+w+'</b></td><td class="num">约'+ICON_GLYPH_STROKES[w]+'</td><td class="num">'+sw+'</td><td class="num">'+actual+'px</td><td>'+use+'</td>'
       +'<td><span style="font-weight:'+w+';font-size:15px">'
       +iconSVG('settings',{size:20,weight:w})+' 设置 Settings '
       +iconSVG('search',{size:20,weight:w})+' 搜索</span></td></tr>';
   }).join('');
   const section=document.getElementById('icon-system');
   const catalog=document.getElementById('icon-catalog');
   const catsEl=document.getElementById('icon-cats');
   const searchEl=document.getElementById('icon-search');
   const emptyEl=document.getElementById('icon-empty');
   const statusEl=document.getElementById('icon-status');
   const construction=document.querySelector('[data-icon-construction]');
   if(!section||!catalog) return;
   let style='outline',size=20,weight=400,cat='全部',query='';
   const cats=['全部',...new Set(ICONS.map(i=>i[2]))];
   catsEl.innerHTML=cats.map(c=>{
     const n=c==='全部'?ICONS.length:ICONS.filter(i=>i[2]===c).length;
     return '<button type="button" class="chip'+(c===cat?' on':'')
       +'" data-icon-cat="'+c+'" aria-pressed="'+(c===cat)+'">'+c+' '+n+'</button>';
   }).join('');
   function renderConstruction(){
     if(construction) construction.innerHTML=
       iconSVG('settings',{size:168,style:style,weight:weight})+'<span class="baseline"></span>';
   }
   function render(){
     const q=query.trim().toLowerCase();
     const list=ICONS.filter(i=>(cat==='全部'||i[2]===cat)
       &&(!q||(i[0]+' '+i[1]+' '+i[2]+' '+i[3]).toLowerCase().includes(q)));
     catalog.innerHTML=list.map(i=>
       '<button type="button" class="icon-card" data-icon-name="'+i[0]+'" title="复制 '
       +i[1]+' '+(style==='filled'?'实心':'线框 '+weight)+' '+size+' SVG">'
       +iconSVG(i[0],{size:size,style:style,weight:weight})
       +'<b>'+i[1]+'</b><span>'+i[0]+'</span></button>').join('');
     emptyEl.style.display=list.length?'none':'block';
     statusEl.textContent='共 '+list.length+' 个 · '+(style==='filled'?'实心':'线框 · 字重 '+weight)
       +' · em '+size+' · 点任意图标复制 SVG 代码。';
     renderConstruction();
   }
   catsEl.addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-cat]'); if(!b) return;
     cat=b.dataset.iconCat;
     catsEl.querySelectorAll('[data-icon-cat]').forEach(x=>{
       x.classList.toggle('on',x===b);
       x.setAttribute('aria-pressed',x===b?'true':'false');});
     render();
   });
   searchEl.addEventListener('input',()=>{query=searchEl.value;render();});
   section.querySelector('[data-icon-style-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-style]'); if(!b) return;
     style=b.dataset.iconStyle;b.parentElement.querySelectorAll('[data-icon-style]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));render();
   });
   section.querySelector('[data-icon-weight-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-weight]'); if(!b) return;
     weight=+b.dataset.iconWeight;b.parentElement.querySelectorAll('[data-icon-weight]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));render();
   });
   section.querySelector('[data-icon-size-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-preview]'); if(!b) return;
     size=+b.dataset.iconPreview;b.parentElement.querySelectorAll('[data-icon-preview]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));render();
   });
   catalog.addEventListener('click',async e=>{
     const card=e.target.closest('[data-icon-name]'); if(!card) return;
     const name=card.dataset.iconName;
     const code=iconSVG(name,{size:size,style:style,weight:weight,standalone:true});
     let ok=false;
     try{ await navigator.clipboard.writeText(code); ok=true; }
     catch(err){
       const ta=document.createElement('textarea');
       ta.value=code; ta.style.position='fixed'; ta.style.opacity='0';
       document.body.appendChild(ta); ta.select();
       try{ ok=document.execCommand('copy'); }catch(e2){}
       ta.remove();
     }
     catalog.querySelectorAll('.icon-card').forEach(c=>c.classList.toggle('copied',c===card));
     const item=ICON_MAP[name];
     statusEl.textContent=ok
       ? '已复制「'+item[1]+' '+name+'」'+(style==='filled'?'实心':'线框 '+weight)+' em '+size+' 的 SVG。'
       : '复制失败，请手动取代码：'+code;
   });
   render();
 })();
 document.addEventListener('click',e=>{
   const fl=e.target.closest('[data-float]');
   if(fl){const a=fl.parentElement.querySelector('[data-float-actions]');const open=a.classList.toggle('open');fl.setAttribute('aria-expanded',open);fl.innerHTML=iconSVG(open?'close':'plus',{size:20,weight:500});return;}
   const dd=e.target.closest('[data-dropdown]');
   document.querySelectorAll('.dd-menu.open').forEach(m=>{if(!dd||m!==dd.nextElementSibling){m.classList.remove('open');const b=m.previousElementSibling;if(b)b.setAttribute('aria-expanded','false');}});
   if(dd){const m=dd.nextElementSibling;const open=m.classList.toggle('open');dd.setAttribute('aria-expanded',open);return;}
   const ts=e.target.closest('[data-treeselect]');
   if(ts){const panel=ts.parentElement.querySelector('[data-tree-panel]');panel.hidden=!panel.hidden;ts.setAttribute('aria-expanded',!panel.hidden);return;}
   const pick=e.target.closest('[data-tree-pick]');
   if(pick){const item=pick.closest('.lib-item');item.querySelectorAll('[data-tree-pick]').forEach(x=>{x.classList.toggle('on',x===pick);x.setAttribute('aria-pressed',x===pick?'true':'false');});
     item.querySelector('[data-treeselect]').innerHTML=pick.textContent+' '+iconSVG('chevron-down-narrow',{weight:400});item.querySelector('[data-tree-panel]').hidden=true;return;}
   const tn=e.target.closest('[data-tour-next]');
   if(tn){const box=tn.closest('.tour-box');const step=+(box.dataset.step||1);
     if(step>=3){box.querySelector('.tour-pop').hidden=true;box.dataset.step=0;return;}
     box.dataset.step=step+1;
     box.querySelector('[data-tour-title]').textContent='第 '+(step+1)+' 步：'+(step===1?'再看这里':'最后确认');
     box.querySelector('[data-tour-text]').textContent=step===1?'这里可以调整参数。':'点完成结束引导。';
     tn.textContent=step===2?'完成':'下一步';return;}
   const skip=e.target.closest('[data-tour-skip]');
   if(skip){skip.closest('.tour-pop').hidden=true;return;}
   const img=e.target.closest('[data-image]');
   if(img){img.classList.toggle('zoom');return;}
   const bn=e.target.closest('[data-bottom-nav] button');
   if(bn){bn.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===bn);if(b===bn)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});return;}
   const th=e.target.closest('[data-theme]');
   if(th){const demo=th.closest('.lib-item').querySelector('[data-theme-demo]');demo.style.background=th.dataset.theme;demo.style.borderColor=th.dataset.theme;return;}
 });
 /* Splitter 拖动 */
 document.querySelectorAll('[data-splitter]').forEach(sp=>{
   const bar=sp.querySelector('[data-split-bar]'),pane=sp.querySelector('[data-pane]');
   const setPct=pct=>{pct=Math.min(80,Math.max(15,pct));pane.style.flex='0 0 '+pct+'%';
     bar.setAttribute('aria-valuenow',Math.round(pct));};
   bar.setAttribute('aria-valuemin','15');bar.setAttribute('aria-valuemax','80');bar.setAttribute('aria-valuenow','42');
   bar.addEventListener('pointerdown',ev=>{ev.preventDefault();bar.setPointerCapture(ev.pointerId);
     const move=e2=>{const r=sp.getBoundingClientRect();setPct((e2.clientX-r.left)/r.width*100);};
     const up=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',up);bar.removeEventListener('pointercancel',up);};
     bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);});
   bar.addEventListener('keydown',ev=>{if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
     ev.preventDefault();const cur=parseFloat(pane.style.flexBasis)||42;setPct(cur+(ev.key==='ArrowRight'?4:-4));});
 });


 /* 多库独有补项交互 */
 document.querySelectorAll('[data-infinite]').forEach(box=>{
   let n=0;const add=()=>{for(let i=0;i<8;i++){n++;const d=document.createElement('div');
     d.innerHTML='列表项 '+n+'<span>#'+n+'</span>';box.appendChild(d);}};
   add();add();
   box.addEventListener('scroll',()=>{if(box.scrollTop+box.clientHeight>=box.scrollHeight-24)add();});
 });
 document.addEventListener('click',e=>{
   const like=e.target.closest('[data-like]');
   if(like){like.innerHTML=iconSVG('heart',{size:16,style:'filled',weight:400})+' 已赞 13';like.style.color='var(--see-danger)';return;}
   const add=e.target.closest('[data-dyn-add]');
   if(add){const row=document.createElement('div');row.className='dyn-row';
     row.innerHTML='<input class="adv-input" placeholder="新的一项" aria-label="动态输入项"><button type="button" class="btn outline" data-size="medium" data-dyn-del>删除</button>';
     add.before(row);row.querySelector('input').focus();return;}
   const del=e.target.closest('[data-dyn-del]');
   if(del){const root=del.closest('[data-dynamic]');
     if(root.querySelectorAll('.dyn-row').length>1)del.closest('.dyn-row').remove();return;}
   const play=e.target.closest('[data-num-play]');
   if(play){const el=play.closest('.lib-item').querySelector('[data-num-anim]');
     const t0=performance.now(),target=12860;
     const tick=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(target*(1-Math.pow(1-k,3))).toLocaleString('zh-CN');
       if(k<1)requestAnimationFrame(tick);};
     requestAnimationFrame(tick);return;}
   const eb=e.target.closest('[data-ellipsis-btn]');
   if(eb){const box=eb.closest('.ellipsis-box');const open=box.classList.toggle('open');
     box.querySelector('[data-ellipsis]').style.display=open?'':'-webkit-box';
     box.querySelector('[data-ellipsis]').style.webkitLineClamp=open?'':'2';
     box.querySelector('[data-ellipsis]').style.webkitBoxOrient='vertical';
     box.querySelector('[data-ellipsis]').style.overflow=open?'visible':'hidden';
     eb.textContent=open?'收起':'展开';return;}
   const mb=e.target.closest('[data-menubar] button');
   if(mb){mb.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===mb);b.setAttribute('aria-pressed',b===mb?'true':'false');});return;}
   const tg=e.target.closest('[data-toggle-group] button');
   if(tg){tg.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===tg);b.setAttribute('aria-pressed',b===tg);});return;}
   const pp=e.target.closest('[data-people] button');
   if(pp){const on=pp.classList.toggle('on');pp.setAttribute('aria-pressed',on?'true':'false');const nm=pp.dataset.name||pp.textContent.trim();pp.dataset.name=nm;pp.innerHTML=nm+(on?' '+iconSVG('check',{size:16,weight:700}):'');return;}
   const tile=e.target.closest('[data-tiles] .tile');
   if(tile){tile.parentElement.querySelectorAll('.tile').forEach(t=>{t.classList.toggle('on',t===tile);t.setAttribute('aria-pressed',t===tile?'true':'false');});return;}
   if(!e.target.closest('[data-context]'))
     document.querySelectorAll('[data-ctx-menu].open').forEach(m=>m.classList.remove('open'));
 });
 document.querySelectorAll('[data-ellipsis]').forEach(el=>{
   el.style.display='-webkit-box';el.style.webkitLineClamp='2';el.style.webkitBoxOrient='vertical';el.style.overflow='hidden';});
 document.addEventListener('contextmenu',e=>{
   const area=e.target.closest('[data-context]');if(!area)return;
   e.preventDefault();const menu=area.querySelector('[data-ctx-menu]');const r=area.getBoundingClientRect();
   menu.style.left=Math.min(e.clientX-r.left,r.width-160)+'px';
   menu.style.top=(e.clientY-r.top)+'px';menu.classList.add('open');
 });

 /* ---- 目录数据：[分类, 英文, 演示区锚点, [[名称, 查找词],...]] ----
    顺序即演示区顺序：侧栏、总览卡片、样板区三处同序，同类放在一起。
    第三项是演示单元键（data-demo-unit）：点左侧哪一项，右侧只显示
    那一个单元；共用一张卡/一整区的条目靠单元键拆开，绝不整卡整区带出。 */
 const CATS=[
  ['通用','General','cat-general',[['按钮 Button','按钮','button'],['图标 Icon','图标 Icon','icon'],['排版 Typography','排版 Typography'],['悬浮按钮 FloatButton','悬浮按钮'],['评论 Comment','评论 Comment'],['页头 PageHeader','页头 PageHeader'],['复合按钮 CompoundButton','复合按钮'],['设计令牌 Tokens','设计令牌','tokens']]],
  ['布局','Layout','cat-layout',[['布局 Layout','布局 Layout','layout'],['弹性 Flex','弹性','flex'],['栅格 Grid','栅格','grid'],['间距 Space','弹性','space'],['分割面板 Splitter','分割面板'],['瀑布流 Masonry','瀑布流'],['卡片 Card','卡片 Card']]],
  ['导航','Navigation','cat-navigation',[['顶部导航','顶部导航','top-nav'],['锚点 Anchor','顶部导航','anchor'],['回到顶部','顶部导航','backtop'],['面包屑 Breadcrumb','面包屑','breadcrumb'],['分割线 Divider','面包屑','divider'],['下拉菜单 Dropdown','下拉菜单'],['菜单 Menu','菜单 Menu'],['分页 Pagination','分页 Pagination'],['步骤条 Steps','步骤条'],['标签页 Tabs','标签页'],['侧边导航 Sidebar','侧边导航'],['固钉 Affix','固钉'],['应用栏 AppBar','应用栏','appbar'],['底部导航','底部导航','bottom-nav'],['菜单栏 Menubar','菜单栏','menubar'],['命令栏 CommandBar','菜单栏','command-bar']]],
  ['数据录入','Data Entry','cat-entry',[['输入框与带下拉输入框 Input','输入框','input input-number input-group addon slider firstpage label-pos input-types select'],['多行文本 Textarea','常用类型','textarea'],['表单 Form','表单 Form'],['自动完成 AutoComplete','自动完成','autocomplete'],['提及 Mentions','自动完成','mention'],['标签输入','标签输入'],['验证码 OTP','验证码'],['密码强度','密码强度','password-strength'],['时间选择 TimePicker','时间选择','time-picker'],['双滑杆/刻度','时间选择','dual-slider'],['颜色选择 ColorPicker','时间选择','color-picker'],['动态输入 DynamicInput','动态输入'],['可清除 Clearable','可清除','clearable'],['搜索按钮 Search','搜索按钮','search-button'],['数字范围 Range','数字范围','range'],['金额格式化 Amount','金额格式化','amount'],['日期时间 DateTime','日期时间'],['掩码 Mask','掩码','mask'],['自适应多行 AutoResize','自适应多行'],['勾选 Checkbox','选择框','checkbox'],['单选 Radio','选择框','radio'],['开关 Switch','选择框','switch'],['分段 Segmented','选择框','segmented'],['勾选组 CheckboxGroup','勾选组','checkbox-group'],['单选按钮组 RadioGroup','单选按钮组','radio-group'],['级联 Cascader','级联选择'],['树选择 TreeSelect','树选择'],['穿梭框 Transfer','穿梭框'],['日历/日期范围','日历 Calendar'],['评分 Rate','评分 Rate','rate'],['上传 Upload','评分 Rate','upload'],['文件列表','文件列表'],['人员选择 PeoplePicker','人员卡','people-picker'],['开关按钮组 ToggleGroup','开关按钮组','toggle-group']]],
  ['数据展示','Data Display','cat-display',[['表格 Table','主表格','table'],['表格尺寸 TableSize','表格尺寸','table-size'],['滑动表格 ScrollTable','滑动表格','scroll-table'],['表头下拉 HeaderBtn','表头下拉','header-btn'],['真尺寸预览 TrueSize','真尺寸预览','true-size'],['图表 Chart','指标卡','chart'],['列表 List','列表 List'],['头像 Avatar','头像 Avatar'],['徽标 Badge','徽标 Badge','badge'],['标签 Tag','徽标 Badge','tag'],['轮播 Carousel','轮播'],['图片画廊 Gallery','图片画廊'],['折叠面板 Collapse','折叠面板'],['描述列表 Descriptions','描述列表'],['图片 Image','图片 Image'],['文字提示 Tooltip','文字提示','tooltip'],['气泡卡片 Popover','文字提示','popover'],['二维码 QRCode','二维码'],['统计 Statistic','统计数值'],['时间轴 Timeline','时间轴'],['新手引导 Tour','新手引导'],['树形 Tree','树形 Tree'],['看板 Kanban','看板'],['虚拟列表','虚拟列表'],['数字动画','数字动画'],['跑马灯 Marquee','跑马灯'],['纵横比 AspectRatio','纵横比'],['结构列表','结构列表'],['文本省略 Ellipsis','文本省略']]],
  ['反馈','Feedback','cat-feedback',[['警告 Alert','警告提示'],['弹框 Modal','弹框 / 抽屉','modal'],['抽屉 Drawer','弹框 / 抽屉','drawer'],['轻提示 Toast','弹框 / 抽屉','toast'],['全局提示 Message','全局提示'],['通知 Notification','通知 Notification'],['气泡确认 Popconfirm','气泡确认'],['进度 Progress','进度条'],['结果 Result','结果页'],['骨架屏 Skeleton','骨架屏','skeleton'],['空状态 Empty','骨架屏','empty'],['加载 Spin','加载中 Spin'],['水印 Watermark','加载遮罩','watermark'],['倒计时','加载遮罩','countdown'],['异常页 403/404/500','异常页']]],
  ['其他进阶','Other','cat-other',[['命令面板','命令面板'],['代码块 Code','代码块','code'],['链接 Link','代码块','link'],['快捷键 kbd','代码块','kbd'],['主题配置 ConfigProvider','主题配置'],['边框光效 BorderBeam','边框光效','border-beam'],['应用外壳 App','边框光效','app-shell'],['日志 Log','日志 Log'],['无限滚动','无限滚动','infinite-scroll'],['右键菜单 ContextMenu','右键菜单'],['悬停卡 HoverCard','悬停卡']]]
 ];
 /* ---- 移动端目录：与桌面目录是两套。顶部切「移动端」时左侧整套
    换成下面这份（指南 + 七类移动组件，按 M3 官方分组），桌面分类一项都不留；
    切回桌面端再整套换回。条目锚点是移动样板内的真实组件节点。 ---- */
 const MOBILE_CATS=[
  ['基础规范','Foundations',[['颜色 Color','m-color'],['排版 Typography','m-typography'],['形状 Shape','m-shape'],['动效 Motion','m-motion'],['状态 States','m-states']]],
  ['操作','Actions',[['按钮 Buttons','m-buttons'],['图标按钮 IconButtons','m-icon-buttons'],['按钮组 ButtonGroup','m-button-group'],['分裂按钮 SplitButton','m-split'],['悬浮按钮 FAB','m-fab'],['扩展悬浮按钮 ExtendedFAB','m-fab-extended'],['悬浮按钮菜单 FABMenu','m-fab-menu'],['分段按钮 Segmented','m-segmented'],['工具栏 Toolbar','m-toolbar']]],
  ['沟通','Communication',[['徽标 Badge','m-badge'],['横幅 Banner','m-banner'],['Snackbar','m-snackbar'],['提示 Tooltip','m-tooltip'],['进度 Progress','m-progress'],['加载 Loading','m-loading'],['下拉刷新 PullRefresh','m-pull-refresh']]],
  ['容器','Containment',[['卡片 Card','m-card'],['轮播 Carousel','m-carousel'],['列表 List','m-list'],['分隔线 Divider','m-divider'],['对话框 Dialog','m-dialog'],['底部弹层 BottomSheet','m-bottom-sheet'],['侧边弹层 SideSheet','m-side-sheet'],['图片列表 ImageList','m-image-list'],['数据表格 DataTable','m-data-table']]],
  ['导航','Navigation',[['顶栏 AppBar','m-appbar'],['底部应用栏 BottomAppBar','m-bottom-appbar'],['搜索 Search','m-search'],['导航栏 NavigationBar','m-tabbar'],['导航轨 NavigationRail','m-nav-rail'],['导航抽屉 NavigationDrawer','m-nav-drawer'],['标签页 Tabs','m-tabs'],['菜单 Menu','m-menu']]],
  ['选择与输入','Selection & Input',[['文本框 TextField','m-textfield'],['选择框 Select','m-select'],['自动完成 Autocomplete','m-autocomplete'],['芯片 Chips','m-chips'],['勾选 Checkbox','m-checkbox'],['单选 Radio','m-radio'],['开关 Switch','m-switch'],['滑杆 Slider','m-slider'],['日期 DatePicker','m-date'],['时间 TimePicker','m-time'],['滚轮选择 Picker','m-picker']]],
  ['SEE 扩展','SEE Extensions',[['数值行 NumField','m-numfield'],['步进 Stepper','m-stepper'],['数字键盘 NumberKeyboard','m-numkb'],['评分 Rate','m-rate'],['通告栏 NoticeBar','m-notice'],['步骤条 Steps','m-steps'],['折叠面板 Accordion','m-accordion'],['左滑操作 Swipe','m-swipe'],['骨架 Skeleton','m-skeleton'],['空状态 Empty','m-empty'],['回到顶部 BackTop','m-backtop'],['底部操作条 CTA','m-cta'],['头像 Avatar','m-avatar']]]
 ];
 /* ---- 查找索引：分区标题 + 每个组件条目 + 生成行标签 ---- */
 const index=[];const sideItems=[];const mobileSideItems=[];
 function addIndex(el,title,cat){
   if(!el||!title)return;
   if(!el.id)el.id='find-'+index.length;
   index.push({el,title:title.trim(),cat:cat||'',key:(title+' '+(cat||'')).toLowerCase()});
 }
 document.querySelectorAll('h2[id],h3[id]').forEach(h=>addIndex(h,h.textContent,'分区'));
 document.querySelectorAll('.lib-item').forEach(item=>{
   const lab=item.querySelector('.lib-lab');
   if(lab)addIndex(item,lab.textContent,'组件');
 });
 document.querySelectorAll('.rowlab').forEach(lab=>{
   const t=lab.textContent.trim();if(t)addIndex(lab.nextElementSibling||lab,t,'输入/按钮');
 });
 /* 移动条目进搜索索引（排在桌面条目之后，同名时桌面目录查找不被抢） */
 MOBILE_CATS.forEach(([cat,en,items])=>items.forEach(([name,anchor])=>{
   const el=document.getElementById(anchor);if(!el)return;
   index.push({el,title:name,cat:'移动端 · '+cat,mobile:true,anchor,
     key:(name+' 移动端 mobile '+cat+' '+en).toLowerCase()});
 }));
 function jump(entry){if(entry.btn){goToComponent(entry.btn.dataset.term,entry.btn);return;}
   if(entry.mobileAnchor){const page=mobilePages().find(pg=>pg.hash===entry.mobileAnchor);if(page)routePage(page);return;}
   routeToEntry(entry);}
 function findByTerm(term){
   const t=term.toLowerCase();
   return index.find(e=>e.title.toLowerCase().includes(t))||index.find(e=>e.key.includes(t));
 }
 /* ---- 文档目录：左侧分类 + 总览卡片（点击跳到组件） ---- */
 const sideGroups=document.getElementById('side-groups');
 const overviewGroups=document.getElementById('overview-groups');
 const countEl=document.getElementById('dir-count');
  function setActiveSide(btn){
   sideItems.forEach(b=>b.classList.toggle('on',b===btn));
   document.querySelector('[data-side-overview]')?.classList.toggle('on',!btn);
   if(btn)btn.scrollIntoView({block:'nearest'});
 }
 function goToComponent(term,btn){const entry=findByTerm(term);if(entry)routeToEntry(entry,btn&&btn.dataset.name,btn&&btn.dataset.cat,btn||sideItems.find(b=>b.dataset.term===term));}
 let total=0;
 CATS.forEach(([cat,en,slug,items])=>{
   total+=items.length;
   const sideCat=document.createElement('div');sideCat.className='side-cat';
   sideCat.innerHTML='<a href="#directory" aria-label="'+cat+'（回总览选组件）"><b>'+cat+'</b></a><span class="side-count">'+items.length+'</span><button type="button" class="side-toggle" aria-expanded="true" aria-label="折叠'+cat+'目录">'+iconSVG('chevron-down-narrow',{weight:400})+'</button>';sideGroups.appendChild(sideCat);
   const section=document.createElement('section');section.className='overview-cat';section.dataset.cat=cat;
   section.innerHTML='<h2>'+cat+'<span>'+items.length+'</span></h2>';
   const grid=document.createElement('div');grid.className='overview-grid';
   items.forEach(([name,term,unit])=>{
     const side=document.createElement('button');side.type='button';side.className='side-item';
     side.textContent=name;side.dataset.term=term;side.dataset.name=name;side.dataset.cat=cat;side.dataset.en=en;
     if(unit)side.dataset.unit=unit;
     side.addEventListener('click',()=>goToComponent(term,side));
     sideGroups.appendChild(side);sideItems.push(side);
     const card=document.createElement('button');card.type='button';card.className='overview-card';
     card.dataset.term=term;if(unit)card.dataset.unit=unit;card.dataset.search=(name+' '+cat+' '+en).toLowerCase();
     card.innerHTML='<div class="card-title">'+name+'</div><div class="card-meta">'+cat+' · '+en+'</div>';
     card.setAttribute('aria-label','查看'+name);
     card.addEventListener('click',()=>goToComponent(term,side));
     grid.appendChild(card);
   });
   section.appendChild(grid);overviewGroups.appendChild(section);
 });
 countEl.textContent='共 '+total+' 个组件入口 · '+CATS.length+' 大类 · 左侧目录可折叠，总览卡片与左侧一一对应，点哪一项右侧只显示那一个组件';
 sideGroups.querySelectorAll('.side-toggle').forEach(btn=>btn.addEventListener('click',()=>{
   const cat=btn.closest('.side-cat').querySelector('b').textContent;
   const open=btn.getAttribute('aria-expanded')!=='true';
   btn.setAttribute('aria-expanded',open?'true':'false');btn.innerHTML=iconSVG(open?'chevron-down-narrow':'chevron-right',{size:16,weight:400});
   sideItems.forEach(b=>{if(b.dataset.cat===cat)b.hidden=!open;});
 }));
 document.querySelector('[data-side-overview]').addEventListener('click',()=>setActiveSide(null));
 /* ---- 移动端左侧目录（与桌面目录并列两套，设备切换时整套互换） ---- */
 const sideGroupsMobile=document.getElementById('side-groups-mobile');
 MOBILE_CATS.forEach(([cat,en,items])=>{
   const sideCat=document.createElement('div');sideCat.className='side-cat';
   sideCat.innerHTML='<a href="#mobile" aria-label="移动端'+cat+'（回总览选组件）"><b>'+cat+'</b></a><span class="side-count">'+items.length+'</span><button type="button" class="side-toggle" aria-expanded="true" aria-label="折叠移动端'+cat+'目录">'+iconSVG('chevron-down-narrow',{weight:400})+'</button>';
   sideGroupsMobile.appendChild(sideCat);
   items.forEach(([name,anchor])=>{
     const side=document.createElement('button');side.type='button';side.className='side-item';
     side.textContent=name;side.dataset.mobileAnchor=anchor;side.dataset.name=name;side.dataset.cat=cat;side.dataset.en=en;
     side.addEventListener('click',()=>{const page=mobilePages().find(pg=>pg.hash===anchor);if(page)routePage(page);});
     sideGroupsMobile.appendChild(side);mobileSideItems.push(side);
   });
 });
 sideGroupsMobile.querySelectorAll('.side-toggle').forEach(btn=>btn.addEventListener('click',()=>{
   const cat=btn.closest('.side-cat').querySelector('b').textContent;
   const open=btn.getAttribute('aria-expanded')!=='true';
   btn.setAttribute('aria-expanded',open?'true':'false');btn.innerHTML=iconSVG(open?'chevron-down-narrow':'chevron-right',{size:16,weight:400});
   mobileSideItems.forEach(b=>{if(b.dataset.cat===cat)b.hidden=!open;});
 }));
 /* 搜索索引只用目录条目：搜到哪一项，点开右侧就只显示那一个组件，
    不再按分区标题/整卡标题跳进整区整卡。 */
 const searchIndex=[
   ...sideItems.map(b=>({title:b.dataset.name,cat:b.dataset.cat,btn:b,
     key:(b.dataset.name+' '+b.dataset.cat+' '+b.dataset.en+' '+b.dataset.term).toLowerCase()})),
   ...mobileSideItems.map(b=>({title:b.dataset.name,cat:'移动端 · '+b.dataset.cat,mobileAnchor:b.dataset.mobileAnchor,
     key:(b.dataset.name+' 移动端 mobile '+b.dataset.cat+' '+b.dataset.en).toLowerCase()}))];
 /* ---- 顶部搜索：即时结果 + 键盘 ---- */
 const input=document.getElementById('finder-search');
 const results=document.getElementById('finder-results');
 let cur=-1,shown=[];
 function render(){
   const q=input.value.trim().toLowerCase();
   if(!q){results.classList.remove('open');results.innerHTML='';shown=[];
     input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');return;}
   shown=[];
   searchIndex.forEach(e=>{if(e.key.includes(q))shown.push(e);});
   shown=shown.slice(0,12);cur=shown.length?0:-1;
   const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
   results.innerHTML=shown.length
     ? shown.map((e,i)=>'<div role="option" id="finder-opt-'+i+'" aria-selected="'+(i===0)+'" data-i="'+i+'" class="finder-opt'+(i===0?' on':'')+'"><span>'+esc(e.title)+'</span><span class="cat">'+esc(e.cat)+'</span></div>').join('')
     : '<div class="none">没找到，换个词试试（如 表格、按钮、QRCode）</div>';
   results.classList.add('open');
   input.setAttribute('aria-expanded','true');
   if(shown.length)input.setAttribute('aria-activedescendant','finder-opt-0');
   else input.removeAttribute('aria-activedescendant');
   results.querySelectorAll('.finder-opt').forEach(b=>b.addEventListener('click',()=>{
     jump(shown[+b.dataset.i]);results.classList.remove('open');
     input.setAttribute('aria-expanded','false');}));
 }
 input?.addEventListener('input',render);
 input?.addEventListener('focus',render);
 input?.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();if(!shown.length)return;
     cur=(cur+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;
     results.querySelectorAll('.finder-opt').forEach((b,i)=>{b.classList.toggle('on',i===cur);
       b.setAttribute('aria-selected',i===cur?'true':'false');});
     input.setAttribute('aria-activedescendant','finder-opt-'+cur);
   }else if(e.key==='Enter'){
     e.preventDefault();if(shown[cur]){jump(shown[cur]);results.classList.remove('open');
       input.setAttribute('aria-expanded','false');}
   }else if(e.key==='Escape'){results.classList.remove('open');
     input.setAttribute('aria-expanded','false');input.blur();}
 });
 document.addEventListener('click',e=>{
   if(!e.target.closest('.finder')){results.classList.remove('open');
     input.setAttribute('aria-expanded','false');}
 });
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select();}
 });
 /* ---- 组件卡统一解剖（参照成熟库：标题+说明 / 演示 / 代码）+ 右侧本页目录 ----
    lib-lab 拆为标题与说明（括号/间隔号后为说明）；每卡加「代码」开关，
    展示去掉标题后的样板 HTML 并可复制；不改组件本身与交互。 */
 document.querySelectorAll('.lib-item').forEach(item=>{
   const lab=item.querySelector(':scope > .lib-lab');if(!lab||item.dataset.anatomy)return;
   item.dataset.anatomy='1';
   const raw=lab.textContent.trim();
   const m=raw.match(/^(.*?)(?:（(.+)）| · (.+))$/);
   const title=m?m[1].trim():raw, desc=m?(m[2]||m[3]||'').trim():'';
   const head=document.createElement('div');head.className='lib-head';
   const tt=document.createElement('div');tt.className='lib-title';
   const h=document.createElement('h3');h.textContent=title;tt.appendChild(h);
   if(desc){const p=document.createElement('p');p.className='lib-desc';p.textContent=desc;tt.appendChild(p);}
   const btn=document.createElement('button');btn.type='button';btn.className='lib-code-btn';
   btn.textContent='代码';btn.setAttribute('aria-expanded','false');
   btn.setAttribute('aria-label','查看'+title+'代码');
   head.append(tt,btn);lab.replaceWith(head);
   const panel=document.createElement('div');panel.className='lib-code';panel.hidden=true;
   const clone=item.cloneNode(true);
   clone.querySelectorAll('.lib-head,.lib-code').forEach(n=>n.remove());
   clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   let code=clone.innerHTML.trim().replace(/></g,'>\n<');
   if(code.length>2400)code=code.slice(0,2400)+'\n<!-- …样板较长，完整结构见演示源码 -->';
   const pre=document.createElement('pre');pre.textContent=code;
   const copy=document.createElement('button');copy.type='button';copy.className='lib-code-btn';
   copy.textContent='复制';
   copy.addEventListener('click',async()=>{
     try{await navigator.clipboard.writeText(code);copy.textContent='已复制';}
     catch(e){copy.textContent='复制失败';}
     setTimeout(()=>copy.textContent='复制',1600);});
   panel.append(copy,pre);item.appendChild(panel);
   btn.addEventListener('click',()=>{
     panel.hidden=!panel.hidden;
     btn.setAttribute('aria-expanded',panel.hidden?'false':'true');
     btn.textContent=panel.hidden?'代码':'收起';});
 });
 /* ---- v2 文档站路由：一组件一页（参照 Ant Design/Material/Carbon 详细文档页）----
    旧长页堆叠弃用：全部样板节点收在隐藏 stash 中，打开某页时把该组件的
    真实节点移入演示区（不克隆、不重渲染，交互与输入值保留），离开时原位放回。
    每页固定解剖：面包屑 / 标题 / 导语 / 何时使用 / 代码演示 / API / 无障碍 / 上下页。 */
 const CAT_WHEN={
  '通用':'所有页面的基础件。先用它解决触发、标识与排版问题，不要为单个页面另造一套。',
  '布局':'先定页面骨架与区域关系，再往里放组件；密集数据用行，离散内容才用卡片。',
  '导航':'用户需要知道自己在哪、能去哪、怎么回来时使用；同一层级只保留一套导航。',
  '数据录入':'需要用户填写或选择时使用。标签在上、状态齐全、错误说明紧贴字段；能选就不要让用户打字。',
  '数据展示':'把数据读清楚时使用：先给结论与关键数字，再给明细；空、加载、错误状态与正常态同等重要。',
  '反馈':'操作后必须给明确回音时使用：轻反馈用提示，阻断决策才用弹框。',
  '其他进阶':'通用组件覆盖不了的进阶场景才用；先确认基础组件真的不够，再引入。',
  '指南':'先看总览与原则，再进具体组件页；样式只改组件、页面框架固定，尺寸、主题在顶部切换。'};
 const MOBILE_WHEN={
  '指南':'移动端是独立组件库：左侧目录整套是移动组件，按 Material Design 3（含 Expressive）规范，触控目标 ≥48、间隔 ≥8，桌面样式与尺寸变量不作用于它。',
  '基础规范':'先定令牌再做组件：颜色成对使用容器色与 on- 色，排版、形状、动效与状态层整套引用令牌，不在组件里写死数值。',
  '操作':'触发动作时使用：一个区域只放一个主操作，成组操作用按钮组或分裂按钮，FAB 只给页面级主动作。',
  '沟通':'把状态说清楚时使用：轻回音用 Snackbar，持续提醒用横幅，进度与加载说明正在发生什么，状态不只靠颜色。',
  '容器':'盛放内容时使用：列表与表格读数据，卡片与轮播给重点，阻断任务才用对话框，短任务用底部或侧边弹层。',
  '导航':'用户需要知道在哪、能去哪、怎么回来时使用；一级入口 3–5 个用导航栏，宽度够时换导航轨，更多收进抽屉。',
  '选择与输入':'需要填写或选择时使用：标签静息在框内、点击浮起，字号 ≥16 防 iOS 聚焦缩放；能选就不要让用户打字，错误说明紧贴字段。',
  'SEE 扩展':'M3 之外为本产品补的移动组件：数值用 −/+ 触控钮先取整再逐格，空与骨架状态与正常态同等重要。'};
 let docMoved=[];let docWraps=[];let docHidden=[];
 function docRestore(){
   docHidden.forEach(el=>el.removeAttribute('hidden'));docHidden=[];
   docMoved.forEach(({node,ph})=>{if(ph.parentNode)ph.parentNode.insertBefore(node,ph);ph.remove();});docMoved=[];
   docWraps.forEach(w=>w.remove());docWraps=[];
 }
 /* 点左侧哪一项，右侧只显示那一个组件：
    - 有演示单元键的条目只搬 data-demo-unit 标记的节点（同卡多组件、
      输入/选择整区、移动整类页面卡都靠它拆开，绝不整卡整区带出）；
    - 无单元键的条目本身就是一张单组件卡，只搬那张卡；
    - 总览/Playground/说明是指南页，只搬它自己。 */
 function unitNodes(unit){const seen=new Set(),out=[];String(unit).split(' ').forEach(u=>document.querySelectorAll('[data-demo-unit~="'+u+'"]').forEach(n=>{if(!seen.has(n)){seen.add(n);out.push(n);}}));return out;}
 function docCollect(page){
   const el=page.entry&&page.entry.el;
   if(page.mobileOverview)return {nodes:[el]};
   if(page.mobile){
     const nodes=unitNodes(page.hash);
     return {nodes:nodes.length?nodes:[el],wrap:'see-mobile m-single',mobileWrap:true};
   }
   if(el&&el.id==='global-preview'){const bar=el.nextElementSibling;return {nodes:[bar,bar.nextElementSibling]};}
   if(el&&(el.id==='directory'||el.id==='notes'))return {nodes:[el]};
   if(page.unit){
     const nodes=unitNodes(page.unit);
     if(nodes.length){
       if(nodes.every(n=>n.classList.contains('lib-item')))
         return {nodes,wrap:nodes.length>1?'panel lib-grid':null};
       if(nodes.length===1&&(nodes[0].classList.contains('btn-panel')||nodes[0].classList.contains('icon-system')))
         return {nodes};
       const rows=nodes.some(n=>n.classList.contains('rowlab'));
       const wrap=page.unit.includes(' ')?'doc-only doc-only-stack':page.unit==='label-pos'?'doc-only doc-only-rows-3'
         :page.unit==='input-number'?'doc-only doc-only-cols4'
         :rows?'doc-only doc-only-rows':'doc-only doc-only-stack';
       return {nodes,wrap};
     }
   }
   const item=el&&el.closest&&el.closest('.lib-item');
   return {nodes:[item||el]};
 }
 function docApi(name,cat,mobile){
   if(mobile)return '<table class="doc-api"><thead><tr><th>属性</th><th>取值</th><th>默认</th><th>说明</th></tr></thead><tbody>'
     +[['作用域','.see-mobile','—','移动组件只在 .see-mobile 内生效，不引用桌面类与令牌'],
       ['SeeMobile.init(root)','元素 / 省略为整页','—','绑定芯片、分段、开关、滑杆、数值行、弹层等行为；destroy(root) 解绑'],
       ['触控几何','目标 ≥48 · 间隔 ≥8','—','Material Design 3 定版数值，无 hover 依赖，按下态反馈'],
       ['主题','data-theme="dark" / "auto"','浅色','与桌面共用顶部主题切换，令牌整套换暗色']]
      .map(r=>'<tr>'+r.map((c,i)=>'<td'+(i===0?' class="doc-api-name"':'')+'>'+c+'</td>').join('')+'</tr>').join('')
     +'</tbody></table><p class="doc-note">完整参数与边界见 docs/API.md 移动端一节。</p>';
   const rows=[['data-size','small / medium / large','—','尺寸档位 26 / 32 / 42，圆角 4 / 6 / 8；顶部全局尺寸统一切换'],
    ['样式类','（默认灰底）/ .white 描边 / .white-shadow 白阴影','—','一个核心派生三种样式；只改组件本身，页面框架固定'],
    ['disabled','.disabled 或 disabled 属性','false','底色不变、只灰字，移入与点击都无反应'],
    ['aria-*','aria-label / aria-pressed / aria-expanded 等','—','图标按钮与状态组件必须有可读名称与状态']];
   if(cat==='数据录入')rows.push(['value','字符串 / 数字','—','百分比紧贴数字；局部改一位保留 %，全选重输完成自动补回'],
    ['单位','选项菜单选择','—','点开菜单选，不点击循环；切换保持实际量不变']);
   if(name.includes('按钮'))rows.push(['类型','primary / secondary / outline / text / danger','secondary','一个区域只放一个 primary；线框按钮在白阴影下仍保留描边']);
   if(name.includes('图标'))rows.push(['iconSVG(name, opts)','size 16/20/24 · style outline/filled · weight 400/500/700/900','16 / outline / 400','像字体一样用，描边随字重，字面约占 em 框 85–90%']);
   return '<table class="doc-api"><thead><tr><th>属性</th><th>取值</th><th>默认</th><th>说明</th></tr></thead><tbody>'
     +rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(i===0?' class="doc-api-name"':'')+'>'+c+'</td>').join('')+'</tr>').join('')
     +'</tbody></table><p class="doc-note">完整参数与边界见 docs/API.md。</p>';
 }
 let docCurrent=null;
 function routePage(page){
   if(!page)return;docRestore();docCurrent=page;
   const stage=document.getElementById('doc-stage');
   const collected=docCollect(page);
   let host=stage;
   if(collected.wrap){
     const wrap=document.createElement('div');wrap.className=collected.wrap;
     if(collected.mobileWrap){
       const src=page.entry.el.closest&&page.entry.el.closest('.see-mobile');
       if(src&&src.dataset.theme)wrap.dataset.theme=src.dataset.theme;
       if(src&&src.dataset.material)wrap.dataset.material=src.dataset.material;
     }
     stage.appendChild(wrap);docWraps.push(wrap);host=wrap;
   }
   const hideKey=page.mobile?page.hash:page.unit;
   collected.nodes.forEach(node=>{const ph=document.createComment('doc-ph');node.parentNode.insertBefore(ph,node);
     docMoved.push({node,ph});host.appendChild(node);
     if(hideKey){
       const hideEls=[];String(hideKey).split(' ').forEach(k=>{if(node.querySelectorAll)hideEls.push(...node.querySelectorAll('[data-demo-hide~="'+k+'"]'));if(node.matches&&node.matches('[data-demo-hide~="'+k+'"]'))hideEls.push(node);});
       hideEls.forEach(h=>{if(!h.hidden){h.hidden=true;docHidden.push(h);}});
     }});
   const special=page.cat==='指南'&&!page.mobile;
   /* 页面属于哪套库，左侧目录就整套切到哪套（设备切换逻辑在 IIFE 外监听） */
   document.dispatchEvent(new CustomEvent('see-device',{detail:page.mobile?'mobile':'desktop'}));
   document.getElementById('doc-title').textContent=page.name;
   document.querySelector('.doc-crumb a').textContent=page.mobile?'移动端组件':'组件';
   document.getElementById('doc-crumb-cat').textContent=page.cat;
   const desc=page.desc||(!page.unit&&page.entry.el.querySelector&&page.entry.el.querySelector('.lib-desc')?.textContent)||'';
   document.getElementById('doc-lead').textContent=desc||(page.mobile?MOBILE_WHEN[page.cat]:CAT_WHEN[page.cat])||'';
   document.getElementById('doc-meta').innerHTML=(page.mobile
     ?[page.cat,'移动端 · Material Design 3','触控 ≥48','主题 浅色 / 暗色']
     :[page.cat,'尺寸 26 / 32 / 40','样式 灰底 / 描边 / 白阴影','主题 浅色 / 暗色'])
     .map(t=>'<span>'+t+'</span>').join('');
   document.getElementById('doc-when-text').textContent=(page.mobile?MOBILE_WHEN[page.cat]:CAT_WHEN[page.cat])||'';
   document.getElementById('doc-when-sec').hidden=special;
   document.getElementById('doc-api-sec').hidden=special;
   document.getElementById('doc-a11y-sec').hidden=special;
   if(!special)document.getElementById('doc-api-body').innerHTML=docApi(page.name,page.cat,page.mobile);
   const pages=page.mobile?mobilePages():docPages(),i=pages.indexOf(page);
   const prev=document.getElementById('doc-prev'),next=document.getElementById('doc-next');
   const setPager=(btn,p,lab)=>{btn.disabled=!p;btn.textContent=p?lab+'：'+p.name:'';btn.onclick=p?()=>routePage(p):null;};
   setPager(prev,pages[i-1],'← 上一页');setPager(next,pages[i+1],'下一页 →');
   sideItems.forEach(b=>b.classList.toggle('on',b===page.btn));
   mobileSideItems.forEach(b=>b.classList.toggle('on',b===page.btn));
   document.querySelector('[data-side-overview]')?.classList.toggle('on',page.name==='组件总览');
   document.querySelector('[data-mobile-overview]')?.classList.toggle('on',!!page.mobileOverview);
   document.querySelectorAll('.docs-top nav a').forEach(a=>a.classList.toggle('on',
     (page.name==='组件总览'&&a.getAttribute('href')==='#directory')
     ||(page.name.startsWith('Playground')&&a.getAttribute('href')==='#global-preview')
     ||(page.name==='使用说明'&&a.getAttribute('href')==='#notes')));
   const hid=page.hash||page.entry.el.id;if(hid&&location.hash!=='#'+hid){try{history.replaceState(null,'','#'+hid);}catch(e){/* file:// 预览不许改历史，路由本身不受影响 */}}
   document.title=page.name+' · SEE 组件库';
   window.scrollTo({top:0});
   /* Chromium 在 load 时还会按 hash 滚到锚点元素处（实测打开即
      scrollY=370、标题被顶出屏），下一帧与 load 后各回顶一次 */
   requestAnimationFrame(()=>window.scrollTo({top:0}));
   if(document.readyState!=='complete')
     window.addEventListener('load',()=>window.scrollTo({top:0}),{once:true});
   if(applyGlobalStyleSize)applyGlobalStyleSize();
 }
 function docPages(){
   if(docPages.cache)return docPages.cache;
   const pages=[
    {name:'组件总览',cat:'指南',hash:'directory',entry:{el:document.getElementById('directory')},desc:'一套我们自己的组件规则：三档尺寸、三种样式、一个核心派生。点左侧目录或下方卡片，右侧只显示那一个组件。'},
    {name:'Playground 全局预览',cat:'指南',hash:'global-preview',entry:{el:document.getElementById('global-preview')},desc:'典型用法先行：样式只改组件、页面框架固定，尺寸、主题在顶部切换，这里只切换状态。'},
    {name:'使用说明',cat:'指南',hash:'notes',entry:{el:document.getElementById('notes')},desc:'几何、交互与架构口径的完整说明。'}];
   sideItems.forEach(btn=>{
     const unit=btn.dataset.unit||null;
     const entry=findByTerm(btn.dataset.term)
       ||(unit?{el:document.querySelector('[data-demo-unit~="'+unit.split(' ')[0]+'"]')}:null);
     if(entry&&entry.el)pages.push({name:btn.dataset.name,cat:btn.dataset.cat,entry,btn,unit,
       hash:unit?'d-'+unit.split(' ')[0]:(entry.el.id||undefined)});
   });
   pages.forEach((pg,i)=>{if(!pg.hash){if(!pg.entry.el.id)pg.entry.el.id='find-'+i;pg.hash=pg.entry.el.id;}});
   docPages.cache=pages;return pages;
 }
 function mobilePages(){
   if(mobilePages.cache)return mobilePages.cache;
   const pages=[{name:'移动端总览',cat:'指南',mobile:true,mobileOverview:true,hash:'mobile',
     entry:{el:document.getElementById('mobile')},
     desc:'独立的移动端组件库，按 Material Design 3 规范从零做，不参照桌面端组件。点左侧目录或总览里任意一个组件，右侧只显示那一个组件。'}];
   MOBILE_CATS.forEach(([cat,en,items])=>items.forEach(([name,anchor])=>{
     const el=document.getElementById(anchor);if(!el)return;
     pages.push({name,cat,mobile:true,hash:anchor,anchorEl:el,entry:{el},
       btn:mobileSideItems.find(b=>b.dataset.mobileAnchor===anchor),desc:MOBILE_WHEN[cat]});
   }));
   mobilePages.cache=pages;return pages;
 }
 function routeToEntry(entry,name,cat,btn){
   if(entry.mobile){const page=mobilePages().find(p=>p.hash===entry.anchor);if(page){routePage(page);return;}}
   const pages=docPages();
   let page=btn?pages.find(p=>p.btn===btn):pages.find(p=>p.entry.el===entry.el);
   if(!page)page={name:name||entry.title,cat:cat||'组件',entry,btn,unit:btn&&btn.dataset.unit||null};
   routePage(page);
 }
 function pageByUnit(unit){return docPages().find(p=>p.unit===unit);}
 /* 旧整区/分类锚点映射到单个组件页或总览，绝不再把整区整类搬出来 */
 const SECTION_UNIT={inputs:'input',select:'select',buttons:'button',icons:'icon','icon-system':'icon',
   tables:'table',charts:'chart','input-number':'input-number',slider:'slider',firstpage:'firstpage',
   states:'input','label-pos':'label-pos',common:'input',advanced:'input'};
 /* 旧合并锚点兼容：拆开后旧链接落到对应单项，不再整组带出 */
 const MOBILE_ALIAS={'m-selection':'m-switch','m-date-time':'m-date','m-avatar-badge':'m-avatar',
   'm-skeleton-empty':'m-skeleton','m-sheet-entry':'m-bottom-sheet','m-wavy':'m-progress'};
 function routeById(id){
   if(MOBILE_ALIAS[id])id=MOBILE_ALIAS[id];
   if(id.startsWith('d-')){const page=pageByUnit(id.slice(2));if(page){routePage(page);return true;}}
   const mPage=mobilePages().find(p=>p.hash===id);
   if(mPage){routePage(mPage);return true;}
   const el=document.getElementById(id);if(!el)return false;
   if(id==='directory'||id==='global-preview'||id==='notes'){
     routePage(docPages().find(p=>p.hash===id));return true;}
   if(id in SECTION_UNIT){routePage(pageByUnit(SECTION_UNIT[id]));return true;}
   if(id.startsWith('cat-')||id==='library'){routePage(docPages()[0]);return true;}
   if(el.closest&&el.closest('.m-page-card')){
     const unitEl=el.closest('[data-demo-unit]');
     const anchor=unitEl&&unitEl.dataset.demoUnit.split(' ')[0];
     const page=anchor&&mobilePages().find(p=>p.hash===anchor);
     routePage(page||mobilePages()[0]);return true;}
   if(el.closest&&el.closest('#mobile')){routePage(mobilePages()[0]);return true;}
   const unitEl=el.closest&&el.closest('[data-demo-unit]');
   if(unitEl)for(const u of unitEl.dataset.demoUnit.split(' ')){
     const page=pageByUnit(u);if(page){routePage(page);return true;}}
   const pages=docPages();
   const page=pages.find(p=>p.entry.el===el)||pages.find(p=>p.entry.el.contains&&p.entry.el.contains(el));
   if(page){routePage(page);return true;}
   const entry=index.find(e=>e.el===el||(e.el.contains&&e.el.contains(el)));
   if(entry){routeToEntry(entry);return true;}
   return false;
 }
 /* 右侧本页目录：当前组件页的固定解剖，按钮滚动不改 hash */
 const toc=document.getElementById('page-toc');
 if(toc){[['doc-when','何时使用'],['doc-demo','代码演示'],['doc-api','API'],['doc-a11y','无障碍']]
   .forEach(([id,lab])=>{const b=document.createElement('button');b.type='button';b.textContent=lab;
     b.addEventListener('click',()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'}));
     toc.appendChild(b);});}
 document.addEventListener('click',e=>{
   const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
   const id=a.getAttribute('href').slice(1);if(!id)return;
   /* 演示区内部的链接（锚点/面包屑/链接样板）只是样板，不跳走；
      总览与移动总览里的入口链接照常路由到单个组件 */
   if(a.closest('#doc-stage')&&!a.closest('#directory,#mobile')){e.preventDefault();return;}
   if(routeById(id))e.preventDefault();
 });
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);
   if(id&&(!docCurrent||(docCurrent.hash||docCurrent.entry.el.id)!==id))routeById(id);});
 if(!(location.hash&&routeById(location.hash.slice(1))))routePage(docPages()[0]);
})();

/* 设备切换（顶部导航）：桌面端与移动端是两套独立组件库，左侧目录
   也是两套——切「移动端」左侧整套换成移动目录（桌面分类一项不留），
   切回桌面端整套换回；桌面样式/尺寸变量在移动端隐藏且不作用于
   移动组件；不存在把桌面组件变换成移动形态的层，页面框架不收窄。 */
function setTopDevice(device,navigate=true){
  const mobile=device==='mobile';
  document.querySelectorAll('[data-top-device]').forEach(b=>{
    const on=b.dataset.topDevice===device;b.classList.toggle('on',on);
    b.setAttribute('aria-pressed',on?'true':'false');});
  document.querySelectorAll('[data-top-size],[data-top-env]').forEach(b=>{b.disabled=mobile;});
  document.querySelectorAll('.desktop-top-only').forEach(g=>{g.hidden=mobile;});
  const sideDesktop=document.getElementById('side-desktop');
  const sideMobile=document.getElementById('side-mobile');
  if(sideDesktop)sideDesktop.hidden=mobile;
  if(sideMobile)sideMobile.hidden=!mobile;
  document.getElementById('docs-side')?.setAttribute('aria-label',mobile?'移动端组件目录':'桌面端组件目录');
  const finder=document.getElementById('finder-search');
  if(finder)finder.placeholder=mobile?'输入关键字搜索移动组件…':'输入关键字搜索…';
  try{localStorage.setItem('see-ui-device',device);}catch(_){}
  if(navigate) location.hash=mobile?'mobile':'directory';
}
/* 路由到哪套库的页面，目录就跟到哪套（搜索/面包屑/上下页都走这里） */
document.addEventListener('see-device',e=>setTopDevice(e.detail,false));
document.querySelectorAll('[data-top-device]').forEach(btn=>{
  btn.addEventListener('click',()=>setTopDevice(btn.dataset.topDevice));
});
document.querySelectorAll('[data-side-mobile]').forEach(a=>{
  a.addEventListener('click',()=>setTopDevice('mobile',false));
});
try{
  const h=location.hash.slice(1);
  if(h==='mobile'||h.startsWith('m-'))setTopDevice('mobile',false);
  else if(h)setTopDevice('desktop',false);
  else if(localStorage.getItem('see-ui-device')==='mobile')setTopDevice('mobile');
}catch(_){}

/* 主题切换（顶部导航）：改 body.see-ui 的 data-theme，令牌整套换暗色，全页生效，组件不重渲染 */
document.querySelectorAll('[data-top-theme]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('[data-top-theme]').forEach(b=>{
      b.classList.toggle('on',b===btn);b.setAttribute('aria-pressed',b===btn?'true':'false');});
    const apply=el=>{if(btn.dataset.topTheme==='light')el.removeAttribute('data-theme');
      else el.dataset.theme=btn.dataset.topTheme;};
    apply(document.body);
    document.querySelectorAll('.see-mobile').forEach(apply);
  });
});

/* 遗留假控件补键盘：标签页方向键、图片/上传回车空格、命令项点选、双滑杆方向键 */
document.addEventListener('keydown',e=>{
  const tab=e.target.closest&&e.target.closest('.tabs [role="tab"]:not(:disabled)');
  if(tab&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    const tabs=[...tab.parentElement.querySelectorAll('[role="tab"]:not(:disabled)')];
    const next=tabs[(tabs.indexOf(tab)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];
    next.focus();next.click();return;
  }
  const act=e.target.closest&&e.target.closest('[data-image],.upload,.tile');
  if(act&&(e.key==='Enter'||e.key===' ')){e.preventDefault();act.click();}
  const knob=e.target.closest&&e.target.closest('[data-range-knob]');
  if(knob&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    e.preventDefault();const box=knob.closest('[data-range2]');
    const knobs=[...box.querySelectorAll('[data-range-knob]')];
    let v=+knob.getAttribute('aria-valuenow')+(e.key==='ArrowRight'?5:-5);
    const other=+knobs[1-knobs.indexOf(knob)].getAttribute('aria-valuenow');
    v=knobs.indexOf(knob)===0?Math.min(v,other-5):Math.max(v,other+5);
    v=Math.min(100,Math.max(0,v));knob.setAttribute('aria-valuenow',v);knob.style.left=v+'%';
    const kb=knob.querySelector('.slider-bubble');if(kb)kb.textContent=v;
    const fill=box.querySelector('.fill'),lo=+knobs[0].getAttribute('aria-valuenow'),hi=+knobs[1].getAttribute('aria-valuenow');
    fill.style.left=lo+'%';fill.style.width=(hi-lo)+'%';
    box.nextElementSibling.nextElementSibling.textContent='双滑杆范围：'+lo+' – '+hi+'（带刻度）';
  }
});
/* 双滑杆指针拖动：点旋钮或轨道（就近旋钮）拖动，松手结束；
   与键盘方向键共用限位（两旋钮至少隔 5）与范围文案 */
document.querySelectorAll('[data-range2]').forEach(box=>{
  const knobs=[...box.querySelectorAll('[data-range-knob]')];
  const fill=box.querySelector('.fill');
  const help=box.parentElement.querySelector('.form-help');
  /* 双滑杆拖动气泡：每旋钮上方小标签，拖动/键盘聚焦时显示当前数字 */
  knobs.forEach(k=>{const b=document.createElement('span');b.className='slider-bubble';
    b.setAttribute('aria-hidden','true');b.textContent=k.getAttribute('aria-valuenow');k.appendChild(b);});
  const set=(idx,v)=>{
    const other=+knobs[1-idx].getAttribute('aria-valuenow');
    v=Math.round(idx===0?Math.min(v,other-5):Math.max(v,other+5));
    v=Math.min(100,Math.max(0,v));
    knobs[idx].setAttribute('aria-valuenow',v);knobs[idx].style.left=v+'%';
    const bub=knobs[idx].querySelector('.slider-bubble');if(bub)bub.textContent=v;
    const lo=+knobs[0].getAttribute('aria-valuenow'),hi=+knobs[1].getAttribute('aria-valuenow');
    fill.style.left=lo+'%';fill.style.width=(hi-lo)+'%';
    if(help)help.textContent='双滑杆范围：'+lo+' – '+hi+'（带刻度）';
  };
  box.addEventListener('pointerdown',e=>{
    if(e.button!==undefined&&e.button!==0)return;
    const rect=box.getBoundingClientRect();if(!rect.width)return;
    const val=x=>Math.min(100,Math.max(0,(x-rect.left)/rect.width*100));
    const knobEl=e.target.closest('[data-range-knob]');
    let idx=knobEl?knobs.indexOf(knobEl)
      :(Math.abs(val(e.clientX)-+knobs[0].getAttribute('aria-valuenow'))
        <=Math.abs(val(e.clientX)-+knobs[1].getAttribute('aria-valuenow'))?0:1);
    e.preventDefault();knobs[idx].focus({preventScroll:true});knobs[idx].classList.add('dragging');set(idx,val(e.clientX));
    try{box.setPointerCapture(e.pointerId);}catch(_){}
    const move=ev=>set(idx,val(ev.clientX));
    const end=()=>{knobs[idx].classList.remove('dragging');box.removeEventListener('pointermove',move);
      box.removeEventListener('pointerup',end);box.removeEventListener('pointercancel',end);};
    box.addEventListener('pointermove',move);
    box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  });
});
document.addEventListener('click',e=>{
  const up=e.target.closest('.upload');
  if(up){const host=document.getElementById('lib-toasts');
    if(host){const t=document.createElement('div');t.className='toast ok';t.textContent='上传入口（演示，未真选文件）';
      host.appendChild(t);setTimeout(()=>t.remove(),2600);}return;}
  const cmd=e.target.closest('[data-cmdk-list] .item');
  if(cmd){cmd.parentElement.querySelectorAll('.item').forEach(x=>x.classList.toggle('on',x===cmd));return;}
});

/* v1.9.0 新增输入交互：可清除/搜索按钮/金额千分位/手机号掩码/自适应多行 */
document.querySelectorAll('[data-clearable]').forEach(f=>{
  const input=f.querySelector('input'),btn=f.querySelector('.clear-btn');
  const sync=()=>{btn.hidden=!input.value;};sync();
  input.addEventListener('input',sync);
  btn.addEventListener('click',()=>{input.value='';sync();input.focus();});
});
document.querySelector('[data-search-action]')?.addEventListener('click',()=>{
  const v=document.querySelector('[data-search-action-input]').value.trim();
  const host=document.getElementById('lib-toasts');
  if(host){const t=document.createElement('div');t.className='toast ok';
    t.textContent=v?'搜索：'+v:'请输入关键词';host.appendChild(t);setTimeout(()=>t.remove(),2600);}
});
document.querySelector('[data-amount]')?.addEventListener('blur',e=>{
  const n=parseFloat(e.target.value.replace(/,/g,''));
  if(Number.isFinite(n))e.target.value=n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
});
document.querySelector('[data-mask-phone]')?.addEventListener('input',e=>{
  const d=e.target.value.replace(/\D/g,'').slice(0,11);
  e.target.value=[d.slice(0,3),d.slice(3,7),d.slice(7)].filter(Boolean).join(' ');
});
document.querySelectorAll('[data-autoresize]').forEach(t=>{
  const fit=()=>{t.style.height='auto';t.style.height=Math.min(t.scrollHeight,220)+'px';};
  t.addEventListener('input',fit);fit();
});

/* 全部演示节点生成后，再把顶部样式与尺寸应用到全页一次 */
if(applyGlobalStyleSize)applyGlobalStyleSize();
