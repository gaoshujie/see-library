/* SEE Mobile 行为 —— 移动端组件库自己的 JS，命名空间 SeeMobile。
   不依赖桌面端 SeeUI：芯片/分段/开关/标签页/滑杆/步进/数值行/
   搜索/菜单/弹层/滚轮/日期/左滑等全部在此绑定，destroy 全解绑。
   M3+Expressive 补齐：select/autocomplete/banner/side-sheet/全屏 dialog/
   input chip 删除/toggle 按钮/菜单单选与子菜单/日期区间/时间 input-dial
   切换/双拇指滑杆/carousel dots/下拉刷新/清除钮与字数/半选 checkbox。
   标记约定见 docs/API.md「移动端组件库」一节。 */
(()=>{
'use strict';
const bound=new Map();
const on=(ctx,t,type,fn,opts)=>{t.addEventListener(type,fn,opts);ctx.listeners.push([t,type,fn,opts]);};
const fire=(el,type)=>el.dispatchEvent(new Event(type,{bubbles:true}));

/* 步进取整规则：小数先按方向落到整数格，再逐格走（27.493 上→28、下→27）；
   step 非 1 时落到 step 格点。 */
function snap(v,dir,step){
  if(!Number.isFinite(v)) v=0;
  const q=v/step, eps=1e-9;
  const onGrid=Math.abs(q-Math.round(q))<eps;
  const n=onGrid?Math.round(q)+dir:(dir>0?Math.ceil(q-eps):Math.floor(q+eps));
  return Math.round(n*step*1e6)/1e6;
}
function stepInput(input,dir){
  if(!input||input.disabled||input.readOnly) return;
  const step=parseFloat(input.step)>0?parseFloat(input.step):1;
  let v=snap(parseFloat(input.value),dir,step);
  const min=parseFloat(input.min),max=parseFloat(input.max);
  if(Number.isFinite(min)) v=Math.max(min,v);
  if(Number.isFinite(max)) v=Math.min(max,v);
  if(String(v)===String(input.value)) return; /* 到界不再空发 input/change */
  input.value=String(v); fire(input,'input'); fire(input,'change');
}
/* 长按连发：按下先走一格，400ms 后每 80ms 连发；键盘回车走 click */
function holdStep(ctx,btn,getInput,dir){
  let timer=null,held=false;
  const stop=()=>{if(timer){clearTimeout(timer);clearInterval(timer);timer=null;}};
  on(ctx,btn,'pointerdown',e=>{
    if(e&&(e.isPrimary===false||(e.button!==undefined&&e.button!==0))) return;
    const input=getInput();
    if(!input||input.disabled||btn.disabled) return;
    e.preventDefault(); held=true; stepInput(input,dir);
    timer=setTimeout(()=>{timer=setInterval(()=>stepInput(input,dir),80);},400);
  });
  /* 松手后 click 紧随其后，held 须活到 click 处理完再清；
     拖出/取消没有 click，下一拍清掉，免得吞掉下一次键盘 click */
  ['pointerup','pointerleave','pointercancel'].forEach(t=>on(ctx,btn,t,()=>{
    stop(); setTimeout(()=>{held=false;},0);
  }));
  on(ctx,btn,'click',()=>{if(held){held=false;return;} stepInput(getInput(),dir);});
  ctx.cleanups.push(stop);
}
/* 查询容错：假 DOM/宿主残缺标记下返回空集而不是抛错中断整批绑定 */
const qa=(el,sel)=>{try{return el&&el.querySelectorAll?[...el.querySelectorAll(sel)]:[];}
  catch(_){return[];}};
const q=(el,sel)=>{try{return el&&el.querySelector?el.querySelector(sel):null;}
  catch(_){return null;}};
const inside=(el,t)=>{if(!t) return false;
  if(t===el||(el.contains&&el.contains(t))) return true;
  try{return !!(t.closest&&el.id&&t.closest('#'+el.id)===el);}
  catch(_){return false;}};
const itemValue=it=>{const v=it.getAttribute&&it.getAttribute('data-value');
  return v!==null&&v!==undefined?v:(it.textContent||'').trim();};
/* 子控件（清除钮/计数/时间切换）既可被容器块绑定、也可作独立 target
   被 SELECTOR 命中；wired 去重防双绑，destroy 时由 cleanup 撤标记 */
const wired=new WeakSet();
const claim=(ctx,sub)=>{if(!sub||wired.has(sub)) return false;
  wired.add(sub); ctx.cleanups.push(()=>wired.delete(sub)); return true;};
const closeBtns=(el,sel)=>{
  let btns=qa(el,sel);
  if(!btns.length) btns=qa(el,'button').filter(b=>
    /关闭|close|dismiss/i.test((b.getAttribute&&b.getAttribute('aria-label'))||'')||
    (b.classList&&b.classList.contains('m-close')));
  return btns;
};
/* 覆盖层（side-sheet/dialog）统一开关：.open+hidden 同步、焦点回焦 */
const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia&&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 覆盖层叠加栈（v4.10.0 真浏览器查出：此前各组件各挂 document Esc，
   对话框里开选择框按一次 Esc 全关；模态打开背景照样滚动）：
   所有可 Esc 关闭的层（模态弹层/对话框/菜单/选择/搜索建议/提示）
   打开时入栈，Esc 只关最上层；模态层在栈中时锁背景滚动（引用计数，
   恢复宿主原 overflow）；模态叠模态时后开者层级抬到先开者之上
   （CSS --sm-z-* 是单层基准，叠加靠入栈顺序）。 */
const dismissStack=[];
let scrollLockSaved=null,escWired=false;
const syncScrollLock=()=>{
  if(typeof document==='undefined'||!document.documentElement) return;
  const de=document.documentElement,body=document.body;
  if(dismissStack.some(x=>x.modal)){
    if(!scrollLockSaved){
      scrollLockSaved={de:de.style?de.style.overflow:'',
        body:body&&body.style?body.style.overflow:''};
      if(de.style) de.style.overflow='hidden';
      if(body&&body.style) body.style.overflow='hidden';
    }
  }else if(scrollLockSaved){
    if(de.style) de.style.overflow=scrollLockSaved.de;
    if(body&&body.style) body.style.overflow=scrollLockSaved.body;
    scrollLockSaved=null;
  }
};
const pushDismiss=(el,close,modal,baseZ)=>{
  if(!el||!close) return;
  if(!escWired&&typeof document!=='undefined'&&document.addEventListener){
    escWired=true;
    document.addEventListener('keydown',e=>{
      if(!e||e.key!=='Escape'||!dismissStack.length) return;
      if(e.preventDefault) e.preventDefault();
      if(e.stopPropagation) e.stopPropagation();
      dismissStack[dismissStack.length-1].close();
    },true);
  }
  const found=dismissStack.find(x=>x.el===el);
  if(found){found.close=close;found.modal=!!modal;syncScrollLock();return;}
  const entry={el,close,modal:!!modal,z:baseZ||90,bumped:false};
  if(modal){
    const others=dismissStack.filter(x=>x.modal);
    if(others.length&&el.style){
      entry.z=Math.max(...others.map(x=>x.z))+10;
      el.style.zIndex=String(entry.z); entry.bumped=true;
    }
  }
  dismissStack.push(entry); syncScrollLock();
};
const inDismiss=el=>dismissStack.some(x=>x.el===el);
const popDismiss=el=>{
  const i=dismissStack.findIndex(x=>x.el===el);
  if(i<0) return;
  const [entry]=dismissStack.splice(i,1);
  if(entry.bumped&&el.style) el.style.zIndex='';
  syncScrollLock();
};
/* 菜单类退场（选择/自动完成/分裂/搜索建议共用）：.closing 淡出
   150ms 后才 hidden，退场中重开取消计时；减少动态立即隐。
   此前 JS 直接撤 .open，菜单瞬间消失（v4.10.0 如实记的缺口）。 */
const cancelMenuExit=menu=>{
  if(!menu) return;
  if(menu._mExitTimer){clearTimeout(menu._mExitTimer);menu._mExitTimer=null;}
  if(menu.classList) menu.classList.remove('closing');
};
const exitMenu=menu=>{
  if(!menu) return;
  cancelMenuExit(menu);
  if(reducedMotion()||menu.hidden||!menu.classList){menu.hidden=true;return;}
  menu.classList.add('closing');
  menu._mExitTimer=setTimeout(()=>{menu._mExitTimer=null;
    menu.classList.remove('closing'); menu.hidden=true;},160);
};
function openOverlay(wrap,opener){
  if(!wrap) return;
  if(wrap._mCloseTimer){clearTimeout(wrap._mCloseTimer);wrap._mCloseTimer=null;}
  wrap.classList.remove('closing');
  wrap._mClosed=false; wrap.hidden=false; wrap.classList.add('open');
  const dlg=q(wrap,'.m-dialog')||(wrap.classList&&
    wrap.classList.contains('m-dialog')?wrap:null);
  if(dlg){if(!dlg.getAttribute('role')) dlg.setAttribute('role','dialog');
    dlg.setAttribute('aria-modal','true');}
  if(opener){wrap._opener=opener; opener.setAttribute('aria-expanded','true');}
  if(wrap.tagName==='DIALOG'&&wrap.showModal&&!wrap.open){
    try{wrap.showModal();}catch(_){}}
  const first=q(wrap,'[data-autofocus]')||q(wrap,'button,input,[tabindex]');
  if(first&&first.focus) first.focus();
  pushDismiss(wrap,()=>closeOverlay(wrap),true,
    wrap.classList&&wrap.classList.contains('m-dialog-wrap')?100:90);
}
/* 关闭走退场动效 (.closing 200–250ms 后撤 .open/hidden, 同底部弹层);
   回焦与 close 事件在关闭开始时做, 不等动画; 减少动态立即关;
   退场中重开由 openOverlay 清掉 closing/计时。 */
function closeOverlay(wrap){
  if(!wrap||wrap.classList.contains('closing')||
    (wrap._mClosed&&!wrap.classList.contains('open'))) return;
  wrap._mClosed=true; popDismiss(wrap);
  if(wrap._opener){wrap._opener.setAttribute('aria-expanded','false');
    if(wrap._opener.focus) wrap._opener.focus();}
  fire(wrap,'close');
  const finish=()=>{wrap._mCloseTimer=null;
    wrap.classList.remove('open','closing'); wrap.hidden=true;
    if(wrap.tagName==='DIALOG'&&wrap.close&&wrap.open){
      try{wrap.close();}catch(_){}}};
  if(reducedMotion()||!wrap.classList.contains('open')){finish();return;}
  wrap.classList.add('closing');
  wrap._mCloseTimer=setTimeout(finish,260);
}
/* 底部弹层关闭（打开钮入栈的 close 与弹层本体共用一条路径）：
   退场滑出 250ms 后撤 .open；减少动态立即关；回焦不等动画。 */
function closeSheetWrap(wrap){
  if(!wrap||!wrap.classList.contains('open')||
    wrap.classList.contains('closing')) return;
  popDismiss(wrap);
  const sheetEl=q(wrap,'.m-sheet');
  if(wrap._opener){wrap._opener.setAttribute('aria-expanded','false');
    if(wrap._opener.focus) wrap._opener.focus();}
  if(reducedMotion()||!sheetEl){wrap.classList.remove('open','closing');
    if(sheetEl) sheetEl.style.transform=''; return;}
  wrap.classList.add('closing');
  sheetEl.style.transform='';
  wrap._mCloseTimer=setTimeout(()=>{wrap._mCloseTimer=null;
    wrap.classList.remove('open','closing');},260);
}
/* 阅读方向判定：dir 可设在 html/作用域根/任意祖先，靠计算样式继承，
   不查 [dir] 属性祖先（作用域根上的 dir 查不到）。假 DOM 无
   getComputedStyle 时按 LTR。 */
const isRTL=el=>{try{return typeof getComputedStyle!=='undefined'&&
  getComputedStyle(el).direction==='rtl';}catch(_){return false;}};
/* roving tabindex（APG：整组一个 Tab 停靠点，方向键移动；
   停靠点落在选中/按下项，跳过禁用项，destroy 还原原 tabindex） */
const roving=(ctx,items,activate)=>{
  if(!items.length) return;
  const orig=items.map(b=>b.getAttribute&&b.getAttribute('tabindex'));
  const sel=b=>!b.disabled&&((b.getAttribute&&
    (b.getAttribute('aria-pressed')==='true'||
     b.getAttribute('aria-selected')==='true'||
     b.getAttribute('aria-checked')==='true'))||
    (b.classList&&b.classList.contains('on')));
  const setTab=cur=>items.forEach(b=>{b.tabIndex=b===cur?0:-1;});
  setTab(items.find(sel)||items.find(b=>!b.disabled)||items[0]);
  ctx.cleanups.push(()=>items.forEach((b,i)=>{
    if(orig[i]===null||orig[i]===undefined){
      if(b.removeAttribute) b.removeAttribute('tabindex');}
    else if(b.setAttribute) b.setAttribute('tabindex',orig[i]);}));
  const step=(i,dir)=>{
    for(let n=1;n<=items.length;n++){
      const j=(i+dir*n%items.length+items.length)%items.length;
      if(!items[j].disabled) return j;}
    return i;};
  items.forEach((b,i)=>{
    on(ctx,b,'focus',()=>setTab(b));
    on(ctx,b,'keydown',e=>{
      let j=null;
      const rtl=isRTL(b);
      if(e.key==='ArrowDown'||e.key===(rtl?'ArrowLeft':'ArrowRight')) j=step(i,1);
      else if(e.key==='ArrowUp'||e.key===(rtl?'ArrowRight':'ArrowLeft')) j=step(i,-1);
      else if(e.key==='Home') j=step(-1,1);
      else if(e.key==='End') j=step(items.length,-1);
      if(j===null) return;
      e.preventDefault(); setTab(items[j]); items[j].focus();
      if(activate) activate(items[j]);
    });});
};

/* 文本框清除钮 [data-m-clear]（值可为 input id）：清空+回焦，空值时隐藏 */
function wireClear(ctx,btn,field){
  if(!claim(ctx,btn)) return;
  const id=btn.getAttribute&&btn.getAttribute('data-m-clear');
  const host=field||(btn.closest&&btn.closest('.m-textfield,.m-search'));
  const input=(id&&document.getElementById(id))||
    (host&&(q(host,'input')||q(host,'textarea')));
  if(!input) return;
  const sync=()=>{btn.hidden=!input.value;};
  sync(); on(ctx,input,'input',sync);
  on(ctx,btn,'click',e=>{
    if(e&&e.stopPropagation) e.stopPropagation();
    if(input.disabled||input.readOnly) return;
    input.value=''; sync(); if(input.focus) input.focus();
    fire(input,'input'); fire(input,'change');
  });
}
/* 字数计数 [data-m-counter]（值可为 input id 或上限）：显示 n 或 n/max */
function wireCounter(ctx,counter,field){
  if(!claim(ctx,counter)) return;
  const v=counter.getAttribute&&counter.getAttribute('data-m-counter');
  const host=field||(counter.closest&&counter.closest('.m-textfield'));
  const input=(v&&document.getElementById(v))||
    (host&&(q(host,'input')||q(host,'textarea')));
  if(!input) return;
  const m=(counter.textContent||'').match(/\/\s*(\d+)/);
  const max=parseInt(counter.getAttribute('data-max'),10)||
    parseInt(input.getAttribute&&input.getAttribute('maxlength'),10)||
    (m?parseInt(m[1],10):0)||(v&&/^\d+$/.test(v)?parseInt(v,10):0);
  const sync=()=>{const n=String(input.value||'').length;
    counter.textContent=max?n+'/'+max:String(n);
    counter.classList.toggle('over',!!max&&n>max);};
  sync(); on(ctx,input,'input',sync);
}
/* 时间 input/dial 切换 [data-m-time-toggle]：容器 .input-mode + 段显隐 */
function wireTimeToggle(ctx,btn,hint){
  if(!claim(ctx,btn)) return;
  const box=hint||(btn.closest&&
    btn.closest('[data-m-clock-picker],.m-clock-picker,.m-dialog,[data-m-time-picker]'));
  const sync=()=>{
    const inputMode=!!box&&(box.classList.contains('input-mode')||
      (box.getAttribute&&box.getAttribute('data-mode')==='input'));
    btn.setAttribute('aria-pressed',String(inputMode));
    btn.setAttribute('aria-expanded',String(inputMode));
    if(box){
      const dial=q(box,'.m-time-dial')||q(box,'[data-m-time-dial]');
      const inp=q(box,'.m-time-input')||q(box,'[data-m-time-input]');
      if(dial) dial.hidden=inputMode;
      if(inp) inp.hidden=!inputMode;
    }
    return inputMode;
  };
  sync();
  on(ctx,btn,'click',e=>{
    if(e&&e.stopPropagation) e.stopPropagation();
    if(btn.disabled) return;
    if(box){
      const inputMode=!box.classList.contains('input-mode');
      box.classList.toggle('input-mode',inputMode);
      box.classList.toggle('dial-mode',!inputMode);
      if(box.setAttribute) box.setAttribute('data-mode',inputMode?'input':'dial');
      sync(); fire(box,'change');
    }else{
      const v=btn.getAttribute('aria-pressed')!=='true';
      btn.setAttribute('aria-pressed',String(v)); fire(btn,'change');
    }
  });
}
/* Exposed dropdown（select）/ autocomplete 共用：.m-menu 选项回填 input。
   select 点开选一项；autocomplete 输入过滤（hidden）+ 点选回填。
   Esc/外点关闭，方向键在可见选项间移动焦点。 */
function bindDropdown(ctx,el,auto){
  /* 宿主两种标记：容器包 input+menu，或属性直接挂在 input 上、
     属性值是 menu 的 id（如 data-m-autocomplete="list-id"）。
     后者此前 q(el,'input')/q(el,'.m-menu') 全空，过滤/Esc/方向键
     全部失效，菜单永远摊开——v4.5.0 真浏览器查出。 */
  const input=(el.tagName==='INPUT'||el.tagName==='TEXTAREA')?el
    :(q(el,'input')||q(el,'textarea'));
  const ref=el.getAttribute&&el.getAttribute(auto?'data-m-autocomplete':'data-m-select');
  const menu=q(el,'.m-menu')||(ref&&document.getElementById(ref))||
    (input&&input.getAttribute('aria-controls')&&
     document.getElementById(input.getAttribute('aria-controls')));
  let options=menu?qa(menu,'button'):[];
  if(!options.length&&menu)
    options=qa(menu,'[role="option"],[role="menuitem"],.m-menu-item');
  if(!options.length) options=qa(el,'.m-menu button');
  const isOpen=()=>el.classList.contains('open')||
    (input&&input.getAttribute('aria-expanded')==='true'&&menu&&!menu.hidden);
  /* 绑定时已静态展开（演示样板/宿主预开）不入 Esc 栈、不吞外点；
     用户真正打开后才算活层（否则演示里第一次点击全页被吞） */
  let live=false;
  const setOpen=open=>{
    const was=isOpen();
    el.classList.toggle('open',open);
    if(menu){menu.classList.toggle('open',open);
      if(open){cancelMenuExit(menu); menu.hidden=false;}
      else if(was&&!menu.hidden) exitMenu(menu);
      else menu.hidden=true;}
    el.setAttribute('aria-expanded',String(open));
    if(input) input.setAttribute('aria-expanded',String(open));
    if(open&&live) pushDismiss(el,()=>{setOpen(false);refocus();},false);
    else if(!open) popDismiss(el);
  };
  if(menu&&input&&menu.id) input.setAttribute('aria-controls',menu.id);
  if(isOpen()) setOpen(true); else setOpen(false);
  live=true;
  ctx.cleanups.push(()=>popDismiss(el));
  let suppressFocus=false;
  const refocus=()=>{suppressFocus=true;
    if(input&&input.focus) input.focus();
    setTimeout(()=>{suppressFocus=false;},0);};
  const pick=it=>{
    if(it.disabled) return;
    const v=itemValue(it);
    if(input) input.value=v;
    el.setAttribute('data-value',v);
    options.forEach(x=>{const s=x===it;
      x.classList.toggle('on',s); x.setAttribute('aria-selected',String(s));});
    setOpen(false);
    if(input){suppressFocus=true; refocus(); fire(input,'input');
      setTimeout(()=>{suppressFocus=false;},0);}
    fire(el,'change');
  };
  options.forEach(it=>on(ctx,it,'click',e=>{
    if(e&&e.stopPropagation) e.stopPropagation(); pick(it);}));
  on(ctx,el,'click',e=>{
    if(menu&&e&&inside(menu,e.target)) return;
    if(e&&e.target&&e.target.closest&&e.target.closest('[data-m-clear]')) return;
    if(input&&input.disabled) return;
    if(auto){setOpen(true); return;}
    setOpen(!isOpen());
  });
  const visible=()=>options.filter(x=>!x.hidden&&!x.disabled);
  const onKey=e=>{
    if(!e) return;
    if(e.key==='Escape'){if(isOpen()){setOpen(false); refocus();
      if(e.stopPropagation) e.stopPropagation();} return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault&&e.preventDefault();
      const vis=visible(); if(!vis.length) return;
      if(!isOpen()){setOpen(true);
        const cur=vis.find(x=>x.classList.contains('on'))||vis[0];
        if(cur.focus) cur.focus(); return;}
      const i=vis.indexOf(document.activeElement);
      const j=i<0?(e.key==='ArrowDown'?0:vis.length-1)
        :(i+(e.key==='ArrowDown'?1:-1)+vis.length)%vis.length;
      if(vis[j].focus) vis[j].focus();
    }
    if(!auto&&(e.key==='Enter'||e.key===' ')&&!isOpen()&&
       (!e.target||e.target===input||e.target===el)){
      e.preventDefault&&e.preventDefault(); setOpen(true);}
  };
  on(ctx,el,'keydown',onKey);
  if(menu&&menu!==el&&!inside(el,menu)) on(ctx,menu,'keydown',onKey);
  /* 点外只关菜单、不触发下方元素（捕获阶段吞掉这次 click，
     同 M3 菜单的遮罩语义；此前关闭的同时下方按钮也被点中） */
  on(ctx,document,'click',e=>{if(isOpen()&&!inside(el,e&&e.target)&&
    !(menu&&inside(menu,e&&e.target))){const swallow=inDismiss(el);
      setOpen(false);
      if(swallow){if(e.stopPropagation) e.stopPropagation();
        if(e.preventDefault) e.preventDefault();}}},true);
  if(auto&&input){
    const filter=()=>{
      if(suppressFocus) return;
      const kw=String(input.value||'').trim().toLowerCase();
      options.forEach(it=>{
        const hay=((it.textContent||'')+' '+
          ((it.getAttribute&&it.getAttribute('data-value'))||'')).toLowerCase();
        it.hidden=!!kw&&!hay.includes(kw);});
      setOpen(true);
    };
    on(ctx,input,'input',filter);
    on(ctx,input,'focus',()=>{if(!suppressFocus) filter();});
  }
}

function bind(el){
  if(bound.has(el)) return;
  const ctx={listeners:[],cleanups:[]}; bound.set(el,ctx);
  const has=a=>el.hasAttribute&&el.hasAttribute(a);

  /* Ripple 波纹（吸收外部 M3 包长处）：按下处生成，动画完移除；
     减少动态时不生成；destroy 清残留 */
  if(el.matches&&el.matches('.m-btn,.m-icon-btn,.m-fab,.m-chip,button.m-cell')){
    on(ctx,el,'pointerdown',e=>{
      if(el.disabled||el.getAttribute('aria-disabled')==='true') return;
      if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r=el.getBoundingClientRect&&el.getBoundingClientRect();
      if(!r||!r.width) return;
      const d=Math.max(r.width,r.height),w=document.createElement('span');
      const clip=document.createElement('span');
      clip.className='m-ripple-clip'; clip.setAttribute('aria-hidden','true');
      w.className='m-ripple-wave';
      w.style.width=w.style.height=d+'px';
      w.style.left=((e.clientX||r.left+r.width/2)-r.left-d/2)+'px';
      w.style.top=((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';
      clip.appendChild(w); el.appendChild(clip);
      w.addEventListener('animationend',()=>clip.remove(),{once:true});
      setTimeout(()=>clip.remove(),600);
    });
    ctx.cleanups.push(()=>el.querySelectorAll&&
      el.querySelectorAll('.m-ripple-clip').forEach(w=>w.remove()));
  }

  if(el.classList.contains('m-textfield')){
    /* 浮动标签静息态靠 :placeholder-shown 判断空值；宿主漏写
       placeholder=" " 时标签会一开始就浮在左上角。init 自动补，
       destroy 只撤自动补的，不动宿主自己的 placeholder。 */
    el.querySelectorAll('input,textarea').forEach(inp=>{
      if(!inp.hasAttribute('placeholder')){
        inp.setAttribute('placeholder',' ');
        ctx.cleanups.push(()=>inp.removeAttribute('placeholder'));
      }
    });
    qa(el,'[data-m-clear]').forEach(b=>wireClear(ctx,b,el));
    qa(el,'[data-m-counter]').forEach(c=>wireCounter(ctx,c,el));
  }
  if(has('data-m-stepper')||el.classList.contains('m-numfield')){
    const input=el.querySelector('input');
    el.querySelectorAll('[data-m-step]').forEach(btn=>
      holdStep(ctx,btn,()=>input,btn.getAttribute('data-m-step')==='up'?1:-1));
  }
  if(has('data-m-chip')){
    on(ctx,el,'click',()=>{
      if(el.disabled) return;
      const group=el.closest&&el.closest('[data-m-chip-group="single"]');
      if(group){
        group.querySelectorAll('[data-m-chip]').forEach(x=>{
          x.setAttribute('aria-pressed',x===el?'true':'false');
          x.classList.toggle('on',x===el);});
      }else{
        const onNow=el.getAttribute('aria-pressed')!=='true';
        el.setAttribute('aria-pressed',String(onNow));
        el.classList.toggle('on',onNow);
      }
      fire(el,'change');
    });
  }
  /* input chip 删除钮：先发 change（冒泡到宿主）再移除芯片本身 */
  if(el.classList.contains('m-chip')){
    const rm=q(el,'.m-chip-remove')||q(el,'[data-m-chip-remove]');
    if(rm) on(ctx,rm,'click',e=>{
      if(e&&e.stopPropagation) e.stopPropagation();
      if(rm.disabled) return;
      fire(el,'change'); el.remove();
    });
  }
  /* toggle 按钮（M3 icon button / button toggle）：aria-pressed+.on 同步；
     在 btn-group/seg 内由组单选逻辑管辖，不双翻 */
  if((el.classList.contains('m-btn')||el.classList.contains('m-icon-btn'))&&
     el.classList.contains('toggle')&&
     !(el.closest&&el.closest('[data-m-btn-group],[data-m-toolbar],[data-m-seg]'))){
    if(!el.hasAttribute('aria-pressed'))
      el.setAttribute('aria-pressed',String(el.classList.contains('on')));
    on(ctx,el,'click',()=>{
      if(el.disabled) return;
      const v=el.getAttribute('aria-pressed')!=='true';
      el.setAttribute('aria-pressed',String(v));
      el.classList.toggle('on',v); fire(el,'change');
    });
  }
  if(has('data-m-seg')){
    const btns=[...el.querySelectorAll('button')];
    /* 单选（默认）整组互斥、方向键即选；data-m-multi 多选各自翻转，
       方向键只移焦点（M3 segmented button 两种选择模式） */
    const multi=has('data-m-multi');
    const pick=b=>{
      if(multi){const v=b.getAttribute('aria-pressed')!=='true';
        b.setAttribute('aria-pressed',String(v)); b.classList.toggle('on',v);}
      else btns.forEach(x=>{const s=x===b;
        x.setAttribute('aria-pressed',String(s)); x.classList.toggle('on',s);});
      fire(el,'change');};
    btns.forEach(b=>on(ctx,b,'click',()=>{if(!b.disabled) pick(b);}));
    roving(ctx,btns,multi?null:pick);
  }
  if(has('data-m-switch')){
    const toggle=()=>{
      if(el.getAttribute('aria-disabled')==='true') return;
      const v=el.getAttribute('aria-checked')!=='true';
      el.setAttribute('aria-checked',String(v)); fire(el,'change');
    };
    on(ctx,el,'click',e=>{e.stopPropagation();toggle();});
    on(ctx,el,'keydown',e=>{if(e.key===' '){e.preventDefault();toggle();}});
    const row=el.closest&&el.closest('.m-cell');
    if(row) on(ctx,row,'click',toggle);
  }
  if(has('data-m-tabs')){
    const tabs=[...el.querySelectorAll('[role="tab"]')];
    /* 滑动指示器（M3：primary 按内容宽内缩 2、最小长 24、高 3；
       secondary 全宽高 2）。无 JS 时保留 ::after 静态下划线，
       JS 接管后 .has-indicator 撤掉 ::after，指示器滑移+变宽。 */
    let ind=null;
    if(document.createElement&&el.appendChild){
      ind=document.createElement('span');
      ind.className='m-tabs-indicator'; ind.setAttribute('aria-hidden','true');
      el.appendChild(ind); el.classList.add('has-indicator');
      ctx.cleanups.push(()=>{ind.remove&&ind.remove();
        el.classList.remove('has-indicator');});
    }
    const place=()=>{
      if(!ind) return;
      const b=tabs.find(x=>x.classList.contains('on'))||tabs[0];
      if(!b||!b.getBoundingClientRect||!el.getBoundingClientRect) return;
      const er=el.getBoundingClientRect(),br=b.getBoundingClientRect();
      if(!br.width) return;
      let left=br.left-er.left+(el.scrollLeft||0),width=br.width;
      if(!el.classList.contains('secondary')){
        /* 内容宽：图标+标签的实际占宽（Range 量文本，图标取子元素并集） */
        let lo=Infinity,hi=-Infinity;
        const eat=r=>{if(r&&r.width){lo=Math.min(lo,r.left);hi=Math.max(hi,r.right);}};
        try{const rg=document.createRange(); rg.selectNodeContents(b);
          [...rg.getClientRects()].forEach(eat);}catch(_){}
        [...b.children].forEach(c=>eat(c.getBoundingClientRect&&c.getBoundingClientRect()));
        if(hi>lo){width=Math.max(24,hi-lo-4);
          left=(lo+hi)/2-er.left+(el.scrollLeft||0)-width/2;}
        else{width=Math.max(24,br.width-32); left+=16;}
      }
      ind.style.width=width+'px';
      ind.style.transform='translateX('+left+'px)';
    };
    const pick=b=>{tabs.forEach(x=>{const s=x===b;
      x.setAttribute('aria-selected',String(s)); x.classList.toggle('on',s);
      x.tabIndex=s?0:-1;});
      place();
      if(el.classList.contains('scrollable')&&b.scrollIntoView)
        b.scrollIntoView({block:'nearest',inline:'nearest'});
      fire(el,'change');};
    tabs.forEach(b=>on(ctx,b,'click',()=>{if(!b.disabled) pick(b);}));
    roving(ctx,tabs,pick);
    place();
    if(typeof ResizeObserver!=='undefined'&&el.getBoundingClientRect){
      const ro=new ResizeObserver(place); ro.observe(el);
      ctx.cleanups.push(()=>ro.disconnect());}
    if(document.fonts&&document.fonts.ready)
      document.fonts.ready.then(place).catch(()=>{});
  }
  if(el.classList.contains('m-slider')){
    /* discrete 滑杆吸附 step 格点（class discrete / data-m-discrete） */
    const discrete=el.classList.contains('discrete')||has('data-m-discrete');
    const snapStep=()=>{
      if(!discrete) return;
      const step=parseFloat(el.step)>0?parseFloat(el.step):1;
      const min=parseFloat(el.min)||0;
      el.value=String(Math.round(((parseFloat(el.value)||0)-min)/step)*step+min);
    };
    const paint=()=>{ snapStep();
      const min=parseFloat(el.min)||0,max=parseFloat(el.max)||100,v=parseFloat(el.value)||0;
      const pct=max>min?Math.min(100,Math.max(0,(v-min)/(max-min)*100)):0;
      el.style.setProperty('--sm-slider-fill',pct+'%');
      const wrap=el.closest&&el.closest('.m-slider-wrap');
      if(wrap){
        wrap.style.setProperty('--sm-slider-fill',pct+'%');
        wrap.setAttribute('data-value',String(v));
        /* 值气泡（M3 value indicator）：宿主没放就自建，
           按下/聚焦时 CSS 显现；此前演示无气泡节点，拖动看不到值 */
        let bub=wrap.querySelector('.m-slider-bubble');
        if(!bub&&document.createElement&&wrap.appendChild){
          bub=document.createElement('span');
          bub.className='m-slider-bubble'; bub.setAttribute('aria-hidden','true');
          wrap.appendChild(bub);
          ctx.cleanups.push(()=>bub.remove&&bub.remove());
        }
        if(bub){bub.textContent=String(v); bub.style.insetInlineStart=pct+'%';}
      }
    };
    paint(); on(ctx,el,'input',paint);
  }
  if(has('data-m-picker')){
    el.querySelectorAll('.m-picker-col').forEach(col=>{
      const items=()=>[...col.querySelectorAll('.m-picker-item')];
      /* 滚轮：列高 5 行、上下各留 2 行空白（CSS padding-block），
         首尾项也能滚到正中；此前 4 项恰好填满列高、根本滚不动，
         选中项还不在正中（v4.5.0 真浏览器查出）。 */
      const center=(it,smooth)=>{
        if(!it||!col.scrollTo) return;
        const top=it.offsetTop-(col.clientHeight-it.offsetHeight)/2;
        col.scrollTo({top,behavior:smooth?'smooth':'auto'});
      };
      const pick=(it,scroll)=>{
        items().forEach(x=>{const s=x===it;
          x.classList.toggle('on',s); x.setAttribute('aria-selected',String(s));
          x.tabIndex=s?0:-1;});
        if(scroll) center(it,true);
        fire(el,'change');};
      on(ctx,col,'click',e=>{
        const it=e.target.closest&&e.target.closest('.m-picker-item');
        if(it) pick(it,true);
      });
      on(ctx,col,'keydown',e=>{
        const list=items(),i=list.indexOf(document.activeElement);
        let j=null;
        if(e.key==='ArrowDown') j=Math.min(list.length-1,i+1);
        else if(e.key==='ArrowUp') j=Math.max(0,i-1);
        else if(e.key==='Home') j=0;
        else if(e.key==='End') j=list.length-1;
        if(j===null||i<0) return;
        e.preventDefault(); pick(list[j],true);
        if(list[j].focus) list[j].focus();
      });
      let t=null;
      on(ctx,col,'scroll',()=>{
        clearTimeout(t);
        t=setTimeout(()=>{
          const mid=col.scrollTop+col.clientHeight/2;
          let best=null,bd=1e9;
          items().forEach(it=>{
            const d=Math.abs(it.offsetTop+it.offsetHeight/2-mid);
            if(d<bd){bd=d;best=it;}
          });
          if(best&&!best.classList.contains('on')) pick(best,false);
        },120);
      },{passive:true});
      ctx.cleanups.push(()=>clearTimeout(t));
      const cur=items().find(x=>x.classList.contains('on'))||items()[0];
      items().forEach(x=>{x.tabIndex=x===cur?0:-1;});
      if(cur) center(cur,false);
      /* 绑定时可能处于隐藏 stash（量不到高度、居中偏一行）：
         首次进入视口再校正一次，之后滚动归用户 */
      if(typeof IntersectionObserver!=='undefined'){
        let done=false;
        const io=new IntersectionObserver(es=>{
          if(done||!es.some(e=>e.isIntersecting)) return;
          done=true; io.disconnect();
          const c=items().find(x=>x.classList.contains('on'))||items()[0];
          if(c) center(c,false);
        });
        io.observe(col);
        ctx.cleanups.push(()=>io.disconnect());
      }
    });
  }
  if(has('data-m-tabbar')||el.classList.contains('m-nav-rail')||has('data-m-nav-drawer')){
    const btns=[...el.querySelectorAll('button')];
    btns.forEach(b=>on(ctx,b,'click',()=>{
      btns.forEach(x=>{const s=x===b; x.classList.toggle('on',s);
        if(s) x.setAttribute('aria-current','page');
        else if(x.removeAttribute) x.removeAttribute('aria-current');});
      fire(el,'change');
    }));
  }
  if(has('data-open-sheet')||has('data-open-action-sheet')){
    const id=el.getAttribute('data-open-sheet')||el.getAttribute('data-open-action-sheet');
    on(ctx,el,'click',()=>{
      const wrap=document.getElementById(id); if(!wrap) return;
      if(wrap._mCloseTimer){clearTimeout(wrap._mCloseTimer);wrap._mCloseTimer=null;}
      wrap.classList.remove('closing');
      wrap.classList.add('open'); el.setAttribute('aria-expanded','true');
      wrap.dataset.returnFocus='1'; wrap._opener=el;
      const first=wrap.querySelector('button,input,[tabindex]');
      if(first&&first.focus) first.focus();
      pushDismiss(wrap,()=>closeSheetWrap(wrap),true,90);
    });
  }
  if(has('data-m-sheet')){
    const sheetEl=el.querySelector('.m-sheet');
    const close=()=>closeSheetWrap(el);
    ctx.cleanups.push(()=>popDismiss(el));
    if(el.classList.contains('open'))
      pushDismiss(el,close,true,90);
    ctx.cleanups.push(()=>{if(el._mCloseTimer){clearTimeout(el._mCloseTimer);
      el._mCloseTimer=null;}});
    el.querySelectorAll('[data-close-sheet],[data-close-action-sheet]')
      .forEach(b=>on(ctx,b,'click',close));
    /* 点遮罩关闭（M3 modal sheet 规定动作） */
    const scrim=el.querySelector('.m-sheet-bg');
    if(scrim) on(ctx,scrim,'click',close);
    on(ctx,el,'click',e=>{if(e&&e.target===el) close();});
    on(ctx,el,'keydown',e=>{
      if(e.key==='Escape'){close();
        if(e.stopPropagation) e.stopPropagation(); return;}
      if(e.key!=='Tab') return;
      const f=[...el.querySelectorAll('button:not([disabled]),input,[tabindex]')]
        .filter(x=>x===document.activeElement||
          (x.getClientRects?x.getClientRects().length>0:x.offsetParent!==null));
      if(!f.length) return;
      const first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
    /* 抓手：拖拽跟手，过 80px 或末段速度下甩关闭，否则回弹；
       轻点抓手关闭（M3 selecting the handle）；pointercancel 只回弹不关；
       只认主指针左键/触摸，右键与第二指不触发。抓手键盘可达。 */
    const grab=el.querySelector('.m-sheet-grab'),sheet=sheetEl;
    if(grab&&sheet){
      if(!grab.hasAttribute('tabindex')) grab.setAttribute('tabindex','0');
      if(!grab.hasAttribute('role')) grab.setAttribute('role','button');
      if(!grab.hasAttribute('aria-label')) grab.setAttribute('aria-label','关闭弹层');
      if(grab.removeAttribute) grab.removeAttribute('aria-hidden');
      on(ctx,grab,'keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();close();}
      });
      let pid=null,y0=0,t0=0,samples=[];
      const reset=()=>{pid=null;samples=[];sheet.classList.remove('dragging');};
      on(ctx,grab,'pointerdown',e=>{
        if(pid!==null||e.isPrimary===false||
           (e.button!==undefined&&e.button!==0)) return;
        pid=e.pointerId;y0=e.clientY;t0=Date.now();
        samples=[[t0,y0]];
        sheet.classList.add('dragging');
        try{grab.setPointerCapture(e.pointerId);}catch(_){}
      });
      on(ctx,grab,'pointermove',e=>{
        if(pid===null||e.pointerId!==pid) return;
        const dy=Math.max(0,e.clientY-y0);
        samples.push([Date.now(),e.clientY]);
        samples=samples.filter(s=>Date.now()-s[0]<=120);
        sheet.style.transform='translateY('+dy+'px)';
      });
      const end=(e,cancelled)=>{
        if(pid===null||e.pointerId!==pid) return;
        const dy=Math.max(0,(e.clientY||y0)-y0);
        const old=samples[0],now=Date.now();
        const vel=old&&now>old[0]?((e.clientY||y0)-old[1])/(now-old[0]):0;
        const tap=dy<=4&&now-t0<300;
        reset();
        if(!cancelled&&(tap||dy>80||(dy>24&&vel>0.5))) close();
        else sheet.style.transform=''; /* 回弹走 .m-sheet 过渡 */
      };
      on(ctx,grab,'pointerup',e=>end(e,false));
      on(ctx,grab,'pointercancel',e=>end(e,true));
    }
  }
  if(has('data-m-appbar')){
    const onScroll=()=>el.classList.toggle('scrolled',
      (window.scrollY||document.documentElement?.scrollTop||0)>4);
    onScroll(); on(ctx,window,'scroll',onScroll,{passive:true});
  }
  if(has('data-m-menu')){
    const items=[...el.querySelectorAll('button:not([disabled])')];
    roving(ctx,items,null);
    /* selectable 项单选（aria-checked）；submenu 项展开子菜单；
       普通项在 split 宿主内点选后收起菜单 */
    const selectable=items.filter(b=>b.classList.contains('selectable')||
      (b.hasAttribute&&b.hasAttribute('data-m-selectable'))||
      (b.getAttribute&&b.getAttribute('role')==='menuitemradio'));
    const subOf=b=>{
      const id=(b.getAttribute&&(b.getAttribute('data-m-submenu')||
        b.getAttribute('aria-controls')));
      return (id&&document.getElementById(id))||q(b,'.m-submenu')||
        (b.nextElementSibling&&b.nextElementSibling.classList&&
         (b.nextElementSibling.classList.contains('m-submenu')||
          b.nextElementSibling.classList.contains('m-menu'))
         ?b.nextElementSibling:null);
    };
    items.forEach(b=>on(ctx,b,'click',e=>{
      if(b.disabled) return;
      const isSub=b.classList.contains('submenu')||
        (b.hasAttribute&&b.hasAttribute('data-m-submenu'))||
        (b.getAttribute&&b.getAttribute('aria-haspopup')==='menu'&&subOf(b));
      if(isSub){
        if(e&&e.stopPropagation) e.stopPropagation();
        const sub=subOf(b),open=b.getAttribute('aria-expanded')!=='true';
        b.setAttribute('aria-expanded',String(open));
        b.classList.toggle('open',open);
        if(sub){sub.classList.toggle('open',open); sub.hidden=!open;}
        return;
      }
      if(selectable.includes(b)){
        selectable.forEach(x=>{const s=x===b;
          x.setAttribute('aria-checked',String(s));
          x.classList.toggle('on',s);});
        fire(el,'change'); return;
      }
      const host=el.closest&&el.closest('.m-split-btn');
      /* 分裂宿主的关闭归分裂绑定（退场/出栈），这里只兜底无绑定宿主 */
      if(host&&!(host.hasAttribute&&host.hasAttribute('data-m-split'))){
        host.classList.remove('open');
        const t=q(host,'.m-split-toggle');
        if(t) t.setAttribute('aria-expanded','false');}
    }));
    on(ctx,el,'keydown',e=>{
      if(e.key!=='Escape') return;
      /* 子菜单开着时 Esc 只关子菜单，不连宿主一起关 */
      const sub=q(el,'.m-submenu.open');
      if(sub){sub.classList.remove('open'); sub.hidden=true;
        const t=items.find(b=>b.getAttribute&&
          b.getAttribute('aria-expanded')==='true');
        if(t){t.setAttribute('aria-expanded','false');
          t.classList.remove('open'); if(t.focus) t.focus();}
        if(e.stopPropagation) e.stopPropagation(); return;}
      const host=el.closest&&el.closest('.m-split-btn,[data-m-select],[data-m-autocomplete]');
      if(host){host.classList.remove('open'); el.classList.remove('open');
        el.hidden=true;
        const t=q(host,'.m-split-toggle')||q(host,'input');
        if(t){t.setAttribute('aria-expanded','false'); if(t.focus) t.focus();}
        if(e.stopPropagation) e.stopPropagation();}
    });
  }
  if(has('data-m-btn-group')||has('data-m-toolbar')){
    const btns=[...el.querySelectorAll('button')];
    /* 按钮组（standard/connected）单选互斥、方向键即选，
       data-m-multi 时多选；工具栏里每个 toggle 独立翻转
       （无 aria-pressed 的是普通操作钮，不强加），方向键只移
       焦点不触发（APG toolbar / M3 Expressive） */
    const single=has('data-m-btn-group')&&!has('data-m-multi');
    const pick=b=>{
      if(single) btns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      else if(b.hasAttribute&&b.hasAttribute('aria-pressed'))
        b.setAttribute('aria-pressed',
          String(b.getAttribute('aria-pressed')!=='true'));
      fire(el,'change');};
    btns.forEach(b=>on(ctx,b,'click',()=>{if(!b.disabled) pick(b);}));
    roving(ctx,btns,single?pick:null);
  }
  if(has('data-m-split')||has('data-m-fab-menu')){
    const toggle=el.querySelector('.m-split-toggle,[data-m-fab-toggle]');
    const setOpen=open=>{
      const was=el.classList.contains('open');
      el.classList.toggle('open',open);
      if(toggle) toggle.setAttribute('aria-expanded',String(open));
      const menu=q(el,'.m-menu');
      if(menu){
        if(open){cancelMenuExit(menu); menu.hidden=false;}
        else if(was&&!menu.hidden) exitMenu(menu);
        else menu.hidden=true;
      }else if(open){
        if(el._mExitTimer){clearTimeout(el._mExitTimer);el._mExitTimer=null;}
        el.classList.remove('closing');
      }else if(was&&!reducedMotion()){
        /* FAB 菜单退场：条目淡出下沉后撤 .closing（CSS 保 .closing 时可见） */
        el.classList.add('closing');
        el._mExitTimer=setTimeout(()=>{el._mExitTimer=null;
          el.classList.remove('closing');},200);
      }
      if(open) pushDismiss(el,()=>{setOpen(false);
        if(toggle&&toggle.focus) toggle.focus();},false);
      else popDismiss(el);
    };
    ctx.cleanups.push(()=>popDismiss(el));
    if(el.classList.contains('open')&&!el.classList.contains('static'))
      pushDismiss(el,()=>{setOpen(false);
        if(toggle&&toggle.focus) toggle.focus();},false);
    if(toggle){
      toggle.setAttribute('aria-haspopup','true');
      toggle.setAttribute('aria-expanded',
        String(el.classList.contains('open')));
      on(ctx,toggle,'click',()=>setOpen(!el.classList.contains('open')));
      /* APG menu button：开关上 ↓ 打开并聚焦首项，↑ 打开并聚焦末项；
         已打开时 ↓/↑ 直接进菜单（此前焦点困在开关上进不去） */
      on(ctx,toggle,'keydown',e=>{
        if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;
        const items=qa(el,'.m-menu button,.m-fab-item')
          .filter(x=>!x.disabled);
        if(!items.length) return;
        e.preventDefault(); setOpen(true);
        const it=e.key==='ArrowDown'?items[0]:items[items.length-1];
        if(it.focus) it.focus();
      });
    }
    /* 选一项即关（FAB 菜单/分裂按钮语义）；Esc 关并回焦开关 */
    qa(el,'.m-fab-item,.m-menu button').forEach(it=>
      on(ctx,it,'click',()=>setOpen(false)));
    on(ctx,el,'keydown',e=>{
      if(e.key==='Escape'&&el.classList.contains('open')){
        setOpen(false); if(toggle&&toggle.focus) toggle.focus();
        if(e.stopPropagation) e.stopPropagation();}
    });
    /* 点外只关不穿透（捕获吞没，同选择框） */
    on(ctx,document,'click',e=>{
      if(el.classList.contains('static')) return;
      if(el.classList.contains('open')&&!(el.contains&&el.contains(e.target))){
        const swallow=inDismiss(el); setOpen(false);
        if(swallow){if(e.stopPropagation) e.stopPropagation();
          if(e.preventDefault) e.preventDefault();}}
    },true);
  }
  if(has('data-m-carousel')){
    const track=el.querySelector('.m-carousel-track');
    const step=()=>track?Math.max(120,track.clientWidth*0.8):0;
    const prev=el.querySelector('[data-m-carousel-prev]');
    const next=el.querySelector('[data-m-carousel-next]');
    /* dots 同步：点 dot 跳页、滚动/翻页回写 .on+aria-current；
       dots 容器为空时按条目数生成，destroy 撤生成钮 */
    const items=qa(el,'.m-carousel-item');
    const dotsBox=q(el,'.m-carousel-dots');
    let dots=dotsBox?qa(dotsBox,'button'):[];
    if(dotsBox&&!dots.length&&items.length){
      /* 宿主旧标记的 <i> 占位点与 aria-hidden 会让生成的可聚焦
         指示钮对读屏隐藏：生成前清掉占位、撤 aria-hidden */
      qa(dotsBox,'i').forEach(x=>x.remove&&x.remove());
      if(dotsBox.removeAttribute) dotsBox.removeAttribute('aria-hidden');
      dots=items.map((_,i)=>{
        const b=document.createElement('button');
        b.type='button'; b.setAttribute('aria-label','第'+(i+1)+'页');
        dotsBox.appendChild(b); return b;});
      ctx.cleanups.push(()=>dots.forEach(b=>b.remove&&b.remove()));
    }
    let active=Math.max(0,dots.findIndex(d=>d.classList.contains('on')));
    const setActive=i=>{
      if(!dots.length) return;
      active=Math.min(dots.length-1,Math.max(0,i));
      dots.forEach((d,j)=>{const s=j===active;
        d.classList.toggle('on',s);
        d.setAttribute('aria-current',String(s));
        d.setAttribute('aria-selected',String(s));});
    };
    setActive(active);
    /* 定位一律按物理矩形差：RTL 下 scrollLeft 为负、条目自右排，
       offsetLeft/scrollLeft 算术在两种滚动模型下必错一种；
       rect 差与方向无关，scrollBy 物理位移两种模型都成立。 */
    const goTo=i=>{
      const from=active; setActive(i); if(!track||!items[active]) return;
      const delta=items[active].getBoundingClientRect&&track.getBoundingClientRect
        ?items[active].getBoundingClientRect().left-track.getBoundingClientRect().left
        :(active-from)*step()*(isRTL(track)?-1:1);
      if(track.scrollBy) track.scrollBy({left:delta,behavior:'smooth'});
      else track.scrollLeft=(track.scrollLeft||0)+delta;
    };
    dots.forEach((d,i)=>on(ctx,d,'click',()=>goTo(i)));
    if(track) on(ctx,track,'scroll',()=>{
      if(!dots.length||!items.length||!track.getBoundingClientRect) return;
      const tl=track.getBoundingClientRect().left;
      let best=0,bd=1e18;
      items.forEach((it,i)=>{
        const d=Math.abs(it.getBoundingClientRect().left-tl);
        if(d<bd){bd=d;best=i;}});
      setActive(best);
    },{passive:true});
    if(prev) on(ctx,prev,'click',()=>goTo(active-1));
    if(next) on(ctx,next,'click',()=>goTo(active+1));
    if(track) on(ctx,track,'keydown',e=>{
      const rtl=isRTL(track);
      if(e.key===(rtl?'ArrowLeft':'ArrowRight')){e.preventDefault();goTo(active+1);}
      if(e.key===(rtl?'ArrowRight':'ArrowLeft')){e.preventDefault();goTo(active-1);}
    });
  }
  if(has('data-m-date-picker')&&!has('data-m-date-range')){
    const grid=el.querySelector('.m-date-grid'),title=el.querySelector('.m-date-title');
    let cur=new Date(el.getAttribute('data-value')||Date.now());
    if(Number.isNaN(cur.getTime())) cur=new Date();
    let view=new Date(cur.getFullYear(),cur.getMonth(),1);
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+
      String(d.getDate()).padStart(2,'0');
    const render=()=>{
      if(title) title.textContent=view.getFullYear()+'年'+(view.getMonth()+1)+'月';
      if(!grid) return;
      grid.innerHTML='';
      ['日','一','二','三','四','五','六'].forEach(w=>{
        const s=document.createElement('span');s.className='m-date-dow';s.textContent=w;
        grid.appendChild(s);});
      const first=new Date(view.getFullYear(),view.getMonth(),1).getDay();
      const days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
      const today=iso(new Date());
      for(let i=0;i<first;i++) grid.appendChild(document.createElement('span'));
      for(let d=1;d<=days;d++){
        const date=new Date(view.getFullYear(),view.getMonth(),d);
        const b=document.createElement('button');
        b.type='button'; b.textContent=String(d);
        b.setAttribute('aria-label',iso(date));
        b.setAttribute('data-date',iso(date));
        if(iso(date)===today){b.classList.add('today');
          b.setAttribute('aria-current','date');}
        if(iso(date)===iso(cur)){b.classList.add('on');
          b.setAttribute('aria-pressed','true');}
        /* roving tabindex：整月只有一个 Tab 停靠点（选中日优先，
           其次今天、再其次 1 号），方向键在网格内移动 */
        const anchor=iso(cur).slice(0,7)===iso(view).slice(0,7)?iso(cur)
          :(today.slice(0,7)===iso(view).slice(0,7)?today:iso(view));
        b.tabIndex=iso(date)===anchor?0:-1;
        b.addEventListener('click',()=>{
          cur=date; el.setAttribute('data-value',iso(date)); render(); fire(el,'change');
        });
        grid.appendChild(b);
      }
    };
    render();
    /* 键盘：←→ ±1 天、↑↓ ±7 天、Home/End 周首尾、
       PageUp/PageDown ±1 月（Shift ±1 年），跨月自动翻页并跟焦 */
    if(grid) on(ctx,grid,'keydown',e=>{
      const b=e.target&&e.target.closest&&e.target.closest('button[data-date]');
      if(!b) return;
      const base=new Date(b.getAttribute('data-date')+'T00:00:00');
      let next=null;
      const rtlD=isRTL(grid);
      if(e.key===(rtlD?'ArrowLeft':'ArrowRight')) next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+1);
      else if(e.key===(rtlD?'ArrowRight':'ArrowLeft')) next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-1);
      else if(e.key==='ArrowDown') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+7);
      else if(e.key==='ArrowUp') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-7);
      else if(e.key==='Home') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-base.getDay());
      else if(e.key==='End') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+(6-base.getDay()));
      else if(e.key==='PageUp') next=new Date(base.getFullYear()-(e.shiftKey?1:0),base.getMonth()-(e.shiftKey?0:1),base.getDate());
      else if(e.key==='PageDown') next=new Date(base.getFullYear()+(e.shiftKey?1:0),base.getMonth()+(e.shiftKey?0:1),base.getDate());
      if(!next) return;
      e.preventDefault();
      if(next.getMonth()!==view.getMonth()||next.getFullYear()!==view.getFullYear()){
        view=new Date(next.getFullYear(),next.getMonth(),1); render();}
      const nb=grid.querySelector('button[data-date="'+iso(next)+'"]');
      grid.querySelectorAll('button[data-date]').forEach(x=>{x.tabIndex=x===nb?0:-1;});
      if(nb&&nb.focus) nb.focus();
    });
    const prev=el.querySelector('[data-m-date-prev]'),next=el.querySelector('[data-m-date-next]');
    if(prev) on(ctx,prev,'click',()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);render();});
    if(next) on(ctx,next,'click',()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);render();});
  }
  if(has('data-m-clock-picker')){
    qa(el,'[data-m-time-toggle]').forEach(b=>wireTimeToggle(ctx,b,el));
    /* 时/分输入校验（此前 25 时、99 分照单全收）：只收数字、最多
       2 位；失焦/回车校验范围（有上午/下午时 1–12，否则 0–23；
       分 0–59），越界标 aria-invalid 不回填假值，合法补零并
       发 change；时填满 2 位自动跳到分。 */
    const fields=qa(el,'input');
    const hasAmpm=!!q(el,'.m-ampm');
    fields.forEach((inp,i)=>{
      const isHour=i===0;
      inp.setAttribute('maxlength','2');
      if(!inp.getAttribute('inputmode')) inp.setAttribute('inputmode','numeric');
      const commit=()=>{
        const raw=String(inp.value||'').replace(/\D/g,'');
        if(!raw){inp.removeAttribute('aria-invalid'); return;}
        const v=parseInt(raw,10);
        const ok=isHour?(hasAmpm?v>=1&&v<=12:v>=0&&v<=23):v>=0&&v<=59;
        if(!ok){inp.setAttribute('aria-invalid','true'); return;}
        inp.removeAttribute('aria-invalid');
        inp.value=String(v).padStart(2,'0');
        fire(el,'change');
      };
      on(ctx,inp,'input',()=>{
        const clean=String(inp.value||'').replace(/\D/g,'').slice(0,2);
        if(clean!==inp.value) inp.value=clean;
        inp.removeAttribute('aria-invalid');
        if(isHour&&clean.length===2&&fields[1]&&fields[1].focus)
          fields[1].focus();
      });
      on(ctx,inp,'blur',commit);
      on(ctx,inp,'keydown',e=>{if(e.key==='Enter'){commit();
        if(inp.blur) inp.blur();}});
    });
    el.querySelectorAll('.m-ampm button').forEach(b=>on(ctx,b,'click',()=>{
      el.querySelectorAll('.m-ampm button').forEach(x=>
        x.setAttribute('aria-pressed',String(x===b)));
      fire(el,'change');
    }));
  }
  if(has('data-m-swipe')){
    const main=el.querySelector('.m-swipe-main');
    if(main){
      /* 以当前开合为起点跟手（已展开可右滑关回，不跳变）；
         只认主指针，捕获指针防滑出丢事件；松手过半定格、否则回弹 */
      let pid=null,x0=0,base=0,sign=-1;
      on(ctx,main,'pointerdown',e=>{
        if(pid!==null||e.isPrimary===false||
           (e.button!==undefined&&e.button!==0)) return;
        /* 操作区在 inline-end：LTR 左滑露出、RTL 右滑露出 */
        sign=isRTL(el)?1:-1;
        pid=e.pointerId;x0=e.clientX;
        base=el.classList.contains('open')?sign*96:0;
        main.classList.add('dragging');
        try{main.setPointerCapture(e.pointerId);}catch(_){}
      });
      on(ctx,main,'pointermove',e=>{
        if(pid===null||e.pointerId!==pid) return;
        const dx=Math.min(Math.max(0,sign*96),Math.max(Math.min(0,sign*96),base+e.clientX-x0));
        main.style.transform='translateX('+dx+'px)';
        el.classList.toggle('open',sign*dx>0);
      });
      const end=e=>{
        if(pid===null||e.pointerId!==pid) return;
        const dx=Math.min(Math.max(0,sign*96),Math.max(Math.min(0,sign*96),base+(e.clientX||x0)-x0));
        pid=null;main.classList.remove('dragging');
        main.style.transform=sign*dx>48?'translateX('+(sign*96)+'px)':'';
        el.classList.toggle('open',sign*dx>48);
      };
      on(ctx,main,'pointerup',end); on(ctx,main,'pointercancel',end);
    }
  }
  if(has('data-m-search')){
    const input=el.querySelector('input');
    const clear=el.querySelector('.m-search-clear');
    const view=document.getElementById(el.getAttribute('data-m-search'));
    let dismissed=false,viewWas=false,live=false;
    const sync=()=>{
      if(clear) clear.hidden=!(input&&input.value);
      if(!view) return;
      const openNow=!dismissed&&
        !!(input&&(input.value||document.activeElement===input));
      if(openNow){cancelMenuExit(view); view.hidden=false;
        view.classList.add('open');
        if(live) pushDismiss(el,()=>{dismissed=true;sync();},false);}
      else{
        view.classList.remove('open');
        if(viewWas) exitMenu(view);
        popDismiss(el);
      }
      viewWas=openNow;
    };
    ctx.cleanups.push(()=>popDismiss(el));
    if(input){
      on(ctx,input,'input',()=>{dismissed=false;sync();});
      on(ctx,input,'focus',sync);
      on(ctx,input,'blur',()=>setTimeout(sync,150));
      /* Esc 收起建议视图（焦点留在输入框，再输入重新展开） */
      on(ctx,input,'keydown',e=>{
        if(e.key==='Escape'&&view&&view.classList.contains('open')){
          /* preventDefault 防 Chromium type=search 的 Esc 清空
             触发 input 事件把视图重新打开 */
          e.preventDefault(); dismissed=true; sync();
          if(e.stopPropagation) e.stopPropagation();}});
    }
    if(clear&&input) on(ctx,clear,'click',()=>{input.value='';sync();input.focus();fire(input,'input');});
    if(view&&input) view.querySelectorAll('button').forEach(b=>on(ctx,b,'click',()=>{
      input.value=(b.textContent||'').trim(); sync(); fire(input,'change');
    }));
    sync(); live=true;
  }
  if(has('data-m-tooltip')){
    /* 触摸/笔长按 500ms 显示；普通提示松手后停留 1.5s 再隐（M3），
       富提示停留到点外/Esc/点操作。鼠标走 CSS hover 延迟，不走长按。
       移动超 10px、pointercancel、右键/第二指不触发；长按不弹系统菜单。 */
    const rich=!!q(el,'.m-tooltip.rich');
    /* 边缘避让：显示前量测，横向移回视口内（--sm-tooltip-shift），
       靠近上缘翻到下方（.below），不被屏幕裁掉 */
    const place=()=>{
      const tip=q(el,'.m-tooltip');
      if(!tip||!tip.getBoundingClientRect||typeof window==='undefined') return;
      el.style.setProperty('--sm-tooltip-shift','0px');
      el.classList.remove('below');
      const r=tip.getBoundingClientRect();
      if(!r.width) return;
      let shift=0;
      if(r.left<8) shift=8-r.left;
      else if(r.right>window.innerWidth-8) shift=window.innerWidth-8-r.right;
      if(shift) el.style.setProperty('--sm-tooltip-shift',shift+'px');
      if(r.top<8) el.classList.add('below');
    };
    ['pointerenter','focusin'].forEach(ev=>on(ctx,el,ev,place));
    let showT=null,hideT=null,shown=false,x0=0,y0=0,pid=null;
    const clearT=()=>{clearTimeout(showT);clearTimeout(hideT);showT=hideT=null;};
    const hide=()=>{clearT();shown=false;el.classList.remove('open');
      popDismiss(el);};
    const scheduleHide=()=>{clearTimeout(hideT);
      hideT=setTimeout(hide,1500);};
    on(ctx,el,'pointerdown',e=>{
      if(e.pointerType==='mouse'||e.isPrimary===false||
         (e.button!==undefined&&e.button!==0)) return;
      if(rich&&shown&&inside(q(el,'.m-tooltip.rich'),e.target)) return;
      pid=e.pointerId;x0=e.clientX||0;y0=e.clientY||0;
      clearT();
      showT=setTimeout(()=>{place();shown=true;el.classList.add('open');
        pushDismiss(el,()=>{hide();el.classList.add('dismissed');},false);},500);
    });
    on(ctx,el,'pointermove',e=>{
      if(pid===null||e.pointerId!==pid||shown) return;
      if(Math.hypot((e.clientX||0)-x0,(e.clientY||0)-y0)>10){
        clearTimeout(showT);showT=null;pid=null;}
    });
    const release=e=>{
      if(pid===null||(e.pointerId!==undefined&&e.pointerId!==pid)) return;
      pid=null;clearTimeout(showT);showT=null;
      if(shown&&!rich) scheduleHide();
    };
    on(ctx,el,'pointerup',release);
    on(ctx,el,'pointercancel',release);
    on(ctx,el,'contextmenu',e=>{if(e.preventDefault) e.preventDefault();});
    on(ctx,el,'keydown',e=>{
      if(e.key!=='Escape') return;
      hide();el.classList.add('dismissed');
      if(e.stopPropagation) e.stopPropagation();
    });
    ['pointerleave','focusout'].forEach(ev=>on(ctx,el,ev,e=>{
      if(ev==='focusout'&&e&&e.relatedTarget&&inside(el,e.relatedTarget)) return;
      el.classList.remove('dismissed');
      if(!shown){clearTimeout(showT);showT=null;}
    }));
    if(rich){
      on(ctx,document,'pointerdown',e=>{
        if(shown&&!inside(el,e.target)) hide();
      });
      qa(el,'.m-tooltip.rich button').forEach(b=>on(ctx,b,'click',hide));
    }
    ctx.cleanups.push(()=>{clearT();popDismiss(el);});
  }
  if(has('data-m-password')){
    const input=el.querySelector('input');
    const btn=el.querySelector('.m-trailing');
    if(input&&btn) on(ctx,btn,'click',()=>{
      const show=input.type==='password';
      input.type=show?'text':'password';
      btn.setAttribute('aria-label',show?'隐藏密码':'显示密码');
      btn.setAttribute('aria-pressed',String(show));
    });
  }
  if(has('data-m-lock')){
    on(ctx,el,'click',()=>{
      const locked=el.getAttribute('aria-pressed')!=='true';
      el.setAttribute('aria-pressed',String(locked));
      el.setAttribute('aria-label',locked?'已锁定，点击解锁':'未锁定，点击锁定');
      const field=el.closest&&el.closest('.m-numfield,.m-textfield');
      if(field){
        field.classList.toggle('locked',locked);
        field.querySelectorAll('input,select,textarea,[data-m-step],.m-unit')
          .forEach(c=>{c.disabled=locked;});
      }
      fire(el,'change');
    });
  }
  if(has('data-m-notice')){
    el.querySelectorAll('[data-m-notice-close]').forEach(b=>on(ctx,b,'click',()=>{
      el.hidden=true; fire(el,'change');
    }));
  }
  if(has('data-m-rate')){
    const btns=[...el.querySelectorAll('button')];
    const paint=v=>btns.forEach((b,i)=>{
      const val=parseFloat(b.getAttribute('data-value'))||i+1;
      b.classList.toggle('on',val<=v);
      b.setAttribute('aria-checked',String(val===v));
      b.tabIndex=val===v||(!v&&i===0)?0:-1;
    });
    paint(parseFloat(el.getAttribute('data-value'))||0);
    const pick=b=>{
      if(b.disabled) return;
      const v=parseFloat(b.getAttribute('data-value'))||btns.indexOf(b)+1;
      el.setAttribute('data-value',String(v)); paint(v); fire(el,'change');
    };
    btns.forEach(b=>on(ctx,b,'click',()=>pick(b)));
    roving(ctx,btns,pick);
  }
  if(has('data-m-accordion')){
    const btn=el.querySelector('button');
    const panel=q(el,'.m-accordion-panel');
    if(btn&&panel){
      if(!panel.id) panel.id='m-acc-'+Math.random().toString(36).slice(2,9);
      if(!btn.id) btn.id=panel.id+'-btn';
      btn.setAttribute('aria-controls',panel.id);
      btn.setAttribute('aria-expanded',String(el.classList.contains('open')));
      panel.setAttribute('role','region');
      panel.setAttribute('aria-labelledby',btn.id);
      /* 高度动画需要内层裁切：把面板内容包一层（destroy 还原） */
      if(document.createElement&&!q(panel,'.m-accordion-inner')){
        const inner=document.createElement('div');
        inner.className='m-accordion-inner';
        while(panel.firstChild) inner.appendChild(panel.firstChild);
        panel.appendChild(inner);
        ctx.cleanups.push(()=>{
          while(inner.firstChild) panel.appendChild(inner.firstChild);
          inner.remove&&inner.remove();});
      }
    }
    if(btn) on(ctx,btn,'click',()=>{
      const open=el.classList.toggle('open');
      btn.setAttribute('aria-expanded',String(open)); fire(el,'change');
    });
  }
  if(has('data-m-snackbar')){
    /* M3：4–10s 自动消失（data-timeout 毫秒，默认 4000，0=常驻）；
       悬停/聚焦内暂停，离开续计；关闭/操作钮点按即隐并发 change。
       无 data-m-snackbar 的静态样板不受影响。 */
    const ms=parseInt(el.getAttribute('data-timeout'),10);
    const timeout=Number.isFinite(ms)?ms:4000;
    let timer=null,left=timeout,started=0;
    const dismiss=()=>{
      if(timer){clearTimeout(timer);timer=null;}
      if(el.hidden||el.classList.contains('closing')) return;
      el.classList.add('dismissed'); fire(el,'change');
      /* 退场: 下滑淡出 150ms 后才 hidden; 减少动态立即隐 */
      if(reducedMotion()){el.hidden=true;return;}
      el.classList.add('closing');
      setTimeout(()=>{el.hidden=true;el.classList.remove('closing');},160);};
    const arm=()=>{
      if(!timeout||el.hidden) return;
      started=Date.now();
      timer=setTimeout(dismiss,left);};
    const pause=()=>{
      if(!timer) return;
      clearTimeout(timer); timer=null;
      left=Math.max(0,left-(Date.now()-started));};
    qa(el,'button').forEach(b=>on(ctx,b,'click',dismiss));
    on(ctx,el,'pointerenter',pause);
    on(ctx,el,'pointerleave',arm);
    on(ctx,el,'focusin',pause);
    on(ctx,el,'focusout',arm);
    ctx.cleanups.push(()=>{if(timer) clearTimeout(timer);});
    arm();
  }
  if(has('data-m-backtop')){
    const id=el.getAttribute('data-m-backtop');
    const scroller=id?document.getElementById(id):null;
    const target=scroller||window;
    const pos=()=>scroller?scroller.scrollTop:
      (window.scrollY||document.documentElement?.scrollTop||0);
    const sync=()=>el.classList.toggle('show',pos()>220);
    sync(); on(ctx,target,'scroll',sync,{passive:true});
    on(ctx,el,'click',()=>{
      const smooth=!(window.matchMedia&&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      (scroller||window).scrollTo({top:0,behavior:smooth?'smooth':'auto'});
    });
  }
  if(has('data-m-numkb')){
    const input=document.getElementById(el.getAttribute('data-m-numkb'));
    el.querySelectorAll('button[data-key]').forEach(b=>on(ctx,b,'click',()=>{
      if(!input||input.disabled||input.readOnly||b.disabled) return;
      const k=b.getAttribute('data-key');
      if(k==='confirm'){fire(input,'change');fire(el,'confirm');return;}
      if(k==='back') input.value=input.value.slice(0,-1);
      else if(k==='clear') input.value='';
      else if(k==='.'){if(!input.value.includes('.')) input.value=(input.value||'0')+'.';}
      else if(k==='-'){input.value=input.value.startsWith('-')?
        input.value.slice(1):'-'+input.value;}
      else input.value+=k;
      fire(input,'input');
    }));
  }
  if(has('data-m-select')) bindDropdown(ctx,el,false);
  if(has('data-m-autocomplete')) bindDropdown(ctx,el,true);
  /* Banner：关闭钮隐藏 + change（同 notice 语义，另加 dismissed 类） */
  if(has('data-m-banner')){
    closeBtns(el,'[data-m-banner-close],.m-banner-close,[data-m-notice-close]')
      .forEach(b=>on(ctx,b,'click',()=>{
        if(el.classList.contains('closing')) return;
        el.classList.add('dismissed'); el.classList.remove('open');
        fire(el,'change');
        /* 退场: 量高后折叠淡出 250ms, 内容下方不跳; 减少动态立即隐 */
        const h=el.offsetHeight;
        if(reducedMotion()||!h){el.hidden=true;return;}
        el.style.height=h+'px'; el.classList.add('closing');
        void el.offsetHeight;
        el.style.height='0px'; el.style.paddingTop='0';
        el.style.paddingBottom='0';
        setTimeout(()=>{el.hidden=true;el.classList.remove('closing');
          el.style.height='';el.style.paddingTop='';
          el.style.paddingBottom='';},260);
      }));
  }
  /* side-sheet / dialog（含 fullscreen 变体）：容器模式关闭钮/遮罩/Esc/
     焦点回焦；触发模式 data-m-side-sheet="id" 或 data-open-side-sheet="id"
     （dialog 同理 data-m-dialog / data-open-dialog） */
  /* data-m-side-sheet-open 无值时开关同容器内的侧边弹层（演示/静态
     预览形态），有值时按 id 打开覆盖层 */
  if(has('data-m-side-sheet-open')){
    on(ctx,el,'click',()=>{
      const id=el.getAttribute('data-m-side-sheet-open');
      const wrap=(id&&document.getElementById(id))||
        (el.parentElement&&q(el.parentElement,'[data-m-side-sheet]'));
      if(!wrap) return;
      if(wrap.hidden||!wrap.classList.contains('open')||
        wrap.classList.contains('closing')) openOverlay(wrap,el);
      else closeOverlay(wrap);
    });
  }
  [['data-m-side-sheet','data-open-side-sheet',
    '[data-close-side-sheet],[data-m-side-sheet-close],.m-sheet-close'],
   ['data-m-dialog','data-open-dialog',
    '[data-close-dialog],[data-m-dialog-close],.m-dialog-close']]
  .forEach(([attr,openAttr,closeSel])=>{
    if(!has(attr)&&!has(openAttr)) return;
    const ref=el.getAttribute(openAttr)||el.getAttribute(attr);
    const target=ref&&document.getElementById(ref);
    const isTrigger=has(openAttr)||(ref&&target&&target!==el)||
      (ref&&(el.tagName==='BUTTON'||el.classList.contains('m-btn')||
             el.classList.contains('m-icon-btn')));
    if(isTrigger){
      on(ctx,el,'click',()=>{
        const wrap=document.getElementById(ref); if(wrap) openOverlay(wrap,el);});
      return;
    }
    const close=()=>closeOverlay(el);
    ctx.cleanups.push(()=>popDismiss(el));
    if(el.classList.contains('open')&&!el.hidden)
      pushDismiss(el,close,true,
        el.classList.contains('m-dialog-wrap')?100:90);
    closeBtns(el,closeSel).forEach(b=>on(ctx,b,'click',close));
    const scrim=q(el,'.m-sheet-bg')||q(el,'.m-scrim')||q(el,'[data-m-scrim]');
    if(scrim) on(ctx,scrim,'click',close);
    on(ctx,el,'click',e=>{if(e&&e.target===el) close();});
    on(ctx,el,'keydown',e=>{
      if(!e) return;
      if(e.key==='Escape'){close();
        if(e.stopPropagation) e.stopPropagation(); return;}
      if(e.key!=='Tab'||!el.classList.contains('open')) return;
      const f=qa(el,'button:not([disabled]),input,[tabindex]')
        .filter(x=>x===document.activeElement||
          (x.getClientRects?x.getClientRects().length>0:x.offsetParent!==null));
      if(!f.length) return;
      const first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){
        e.preventDefault&&e.preventDefault(); last.focus&&last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){
        e.preventDefault&&e.preventDefault(); first.focus&&first.focus();}
    });
  });
  /* 日期区间：两次点选起止（倒选自动交换），区间高亮
     .range-start/.range-end/.in-range，data-value="起/止"。
     无静态日钮时自渲染当月网格（同 date-picker 结构）。 */
  if(has('data-m-date-range')){
    const grid=q(el,'.m-date-grid'),title=q(el,'.m-date-title');
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+
      String(d.getDate()).padStart(2,'0');
    const parts=String(el.getAttribute('data-value')||'').split('/');
    let start=el.getAttribute('data-start')||parts[0]||null;
    let end=el.getAttribute('data-end')||parts[1]||null;
    if(start&&!/^\d{4}-\d{2}-\d{2}$/.test(start)) start=null;
    if(end&&!/^\d{4}-\d{2}-\d{2}$/.test(end)) end=null;
    const base=start?new Date(start+'T00:00:00'):new Date();
    let view=new Date(base.getFullYear(),base.getMonth(),1);
    let dayBtns=[];
    const dayIso=b=>(b.getAttribute&&(b.getAttribute('data-date')||
      b.getAttribute('data-value')||b.getAttribute('aria-label')))||'';
    const paint=(hover)=>{
      const a=start,b=end||hover||null;
      const lo=a&&b?(a<b?a:b):a,hi=a&&b?(a<b?b:a):null;
      dayBtns.forEach(btn=>{
        const d=dayIso(btn);
        btn.classList.toggle('range-start',!!lo&&d===lo);
        btn.classList.toggle('range-end',!!hi&&d===hi);
        btn.classList.toggle('in-range',!!(lo&&hi&&d>lo&&d<hi));
        btn.classList.toggle('on',d===start||d===end);
        btn.setAttribute('aria-pressed',String(d===start||d===end));
      });
    };
    const commit=()=>{
      if(start) el.setAttribute('data-start',start);
      else if(el.removeAttribute) el.removeAttribute('data-start');
      if(end) el.setAttribute('data-end',end);
      else if(el.removeAttribute) el.removeAttribute('data-end');
      el.setAttribute('data-value',start?(end?start+'/'+end:start):'');
      paint(); fire(el,'change');
    };
    const pick=d=>{
      if(!d) return;
      if(!start||(start&&end)){start=d; end=null;}
      else if(d<start){end=start; start=d;}
      else end=d;
      commit();
    };
    const wireDays=()=>dayBtns.forEach(b=>{
      on(ctx,b,'click',()=>pick(dayIso(b)));
      on(ctx,b,'pointerover',()=>{if(start&&!end) paint(dayIso(b));});
    });
    const render=()=>{
      if(title) title.textContent=view.getFullYear()+'年'+(view.getMonth()+1)+'月';
      if(!grid) return;
      grid.innerHTML=''; dayBtns=[];
      ['日','一','二','三','四','五','六'].forEach(w=>{
        const s=document.createElement('span');s.className='m-date-dow';s.textContent=w;
        grid.appendChild(s);});
      const first=new Date(view.getFullYear(),view.getMonth(),1).getDay();
      const days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
      const today=iso(new Date());
      for(let i=0;i<first;i++) grid.appendChild(document.createElement('span'));
      for(let d=1;d<=days;d++){
        const date=new Date(view.getFullYear(),view.getMonth(),d);
        const b=document.createElement('button');
        b.type='button'; b.textContent=String(d);
        b.setAttribute('data-date',iso(date));
        b.setAttribute('aria-label',iso(date));
        if(iso(date)===today){b.classList.add('today');
          b.setAttribute('aria-current','date');}
        grid.appendChild(b); dayBtns.push(b);
      }
      wireDays(); paint(); rove();
    };
    const rove=focusIso=>{
      const anchor=focusIso||start||
        (dayBtns.some(b=>dayIso(b)===iso(new Date()))?iso(new Date()):
         dayBtns.length?dayIso(dayBtns[0]):null);
      dayBtns.forEach(b=>{b.tabIndex=dayIso(b)===anchor?0:-1;});
    };
    /* 宿主静态日钮优先；没有才自渲染 */
    dayBtns=qa(grid||el,'button[data-date],button[data-value]');
    if(!dayBtns.length&&grid)
      dayBtns=qa(grid,'button').filter(b=>/^\d{4}-\d{2}-\d{2}$/.test(dayIso(b)));
    if(dayBtns.length){wireDays(); paint(); rove();}
    else render();
    if(grid) on(ctx,grid,'keydown',e=>{
      const b=e.target&&e.target.closest&&e.target.closest('button[data-date],button[data-value]');
      if(!b||!/^\d{4}-\d{2}-\d{2}$/.test(dayIso(b))) return;
      const base=new Date(dayIso(b)+'T00:00:00');
      let next=null;
      const rtlD=isRTL(grid);
      if(e.key===(rtlD?'ArrowLeft':'ArrowRight')) next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+1);
      else if(e.key===(rtlD?'ArrowRight':'ArrowLeft')) next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-1);
      else if(e.key==='ArrowDown') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+7);
      else if(e.key==='ArrowUp') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-7);
      else if(e.key==='Home') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()-base.getDay());
      else if(e.key==='End') next=new Date(base.getFullYear(),base.getMonth(),base.getDate()+(6-base.getDay()));
      else if(e.key==='PageUp') next=new Date(base.getFullYear()-(e.shiftKey?1:0),base.getMonth()-(e.shiftKey?0:1),base.getDate());
      else if(e.key==='PageDown') next=new Date(base.getFullYear()+(e.shiftKey?1:0),base.getMonth()+(e.shiftKey?0:1),base.getDate());
      if(!next) return;
      e.preventDefault();
      if(next.getMonth()!==view.getMonth()||next.getFullYear()!==view.getFullYear()){
        view=new Date(next.getFullYear(),next.getMonth(),1); render();}
      rove(iso(next));
      const nb=dayBtns.find(x=>dayIso(x)===iso(next));
      if(nb&&nb.focus) nb.focus();
    });
    if(grid) on(ctx,grid,'pointerleave',()=>paint());
    const prev=q(el,'[data-m-date-prev]'),next=q(el,'[data-m-date-next]');
    if(prev) on(ctx,prev,'click',()=>{
      view=new Date(view.getFullYear(),view.getMonth()-1,1); render();});
    if(next) on(ctx,next,'click',()=>{
      view=new Date(view.getFullYear(),view.getMonth()+1,1); render();});
  }
  /* 双拇指区间滑杆：两 input 填充区间、互不穿越、discrete/step 吸附 */
  if(has('data-m-slider-range')){
    const inputs=qa(el,'input').slice(0,2);
    if(inputs.length===2){
      const fill=q(el,'.m-slider-range-fill');
      const outLo=q(el,'[data-m-range-min]'),outHi=q(el,'[data-m-range-max]');
      const num=(v,d)=>{const n=parseFloat(v);return Number.isFinite(n)?n:d;};
      const min=num(el.getAttribute('data-min'),num(inputs[0].min,0));
      const max=num(el.getAttribute('data-max'),num(inputs[0].max,100));
      const discrete=el.classList.contains('discrete')||has('data-m-discrete');
      const stepOf=inp=>num(el.getAttribute('data-step'),
        inp.hasAttribute&&inp.hasAttribute('step')?num(inp.step,0):0);
      const snapVal=(inp,v)=>{
        const step=stepOf(inp);
        if(!discrete&&!step) return v;
        const s=step>0?step:1;
        return Math.round((v-min)/s)*s+min;
      };
      let guard=false;
      const paint=src=>{
        if(guard) return; guard=true;
        let lo=snapVal(inputs[0],num(inputs[0].value,min));
        let hi=snapVal(inputs[1],num(inputs[1].value,max));
        lo=Math.min(max,Math.max(min,lo)); hi=Math.min(max,Math.max(min,hi));
        if(lo>hi){if(src===inputs[0]) lo=hi; else hi=lo;}
        inputs[0].value=String(lo); inputs[1].value=String(hi);
        const pct=v=>max>min?Math.min(100,Math.max(0,(v-min)/(max-min)*100)):0;
        const a=pct(lo),b=pct(hi);
        if(el.style&&el.style.setProperty){
          el.style.setProperty('--sm-range-start',a+'%');
          el.style.setProperty('--sm-range-end',b+'%');
          el.style.setProperty('--sm-slider-fill',b+'%');
        }
        if(fill&&fill.style){fill.style.insetInlineStart=a+'%'; fill.style.width=(b-a)+'%';}
        if(outLo) outLo.textContent=String(lo);
        if(outHi) outHi.textContent=String(hi);
        el.setAttribute('data-value',lo+'/'+hi);
        guard=false;
      };
      paint(null);
      inputs.forEach(inp=>on(ctx,inp,'input',()=>paint(inp)));
      inputs.forEach(inp=>on(ctx,inp,'change',()=>paint(inp)));
    }
  }
  /* 下拉刷新：触摸/指针下拉过阈值触发 refreshing+change；
     无触摸时按钮兜底（宿主未给钮则生成，destroy 撤） */
  if(has('data-m-pull-refresh')){
    const threshold=parseFloat(el.getAttribute('data-threshold'))||
      parseFloat(el.getAttribute('data-m-pull-refresh'))||64;
    let timer=null,y0=null,dy=0;
    const refresh=()=>{
      if(el.classList.contains('refreshing')) return;
      el.classList.add('refreshing'); el.classList.remove('pulling');
      el.setAttribute('aria-busy','true');
      fire(el,'refresh'); fire(el,'change');
      clearTimeout(timer);
      timer=setTimeout(()=>{
        el.classList.remove('refreshing');
        if(el.removeAttribute) el.removeAttribute('aria-busy');
      },parseFloat(el.getAttribute('data-refresh-ms'))||1500);
    };
    let btn=q(el,'[data-m-pull-refresh-btn]')||q(el,'.m-pull-refresh-btn')||
      q(el,'.m-refresh-btn');
    if(!btn&&document.createElement&&el.appendChild){
      btn=document.createElement('button');
      btn.type='button'; btn.className='m-pull-refresh-btn';
      btn.textContent=el.getAttribute('data-refresh-label')||'刷新';
      btn.setAttribute('aria-label',btn.textContent);
      if(el.insertBefore) el.insertBefore(btn,el.firstChild||null);
      else el.appendChild(btn);
      ctx.cleanups.push(()=>btn.remove&&btn.remove());
    }
    if(btn) on(ctx,btn,'click',refresh);
    const cy=e=>{const t=(e&&(e.touches&&e.touches[0]))||
      (e&&(e.changedTouches&&e.changedTouches[0]))||e;
      return t?t.clientY:undefined;};
    const start=e=>{
      if(e&&e.pointerType==='mouse') return;
      if((el.scrollTop||0)>0) return;
      y0=cy(e); dy=0;
    };
    const move=e=>{
      if(y0===undefined||y0===null) return;
      const y=cy(e); if(y===undefined) return;
      dy=y-y0;
      if(dy>0){
        el.classList.add('pulling');
        el.classList.toggle('ready',dy>=threshold);
        if(el.style&&el.style.setProperty)
          el.style.setProperty('--sm-pull-distance',Math.min(dy,threshold*1.5)+'px');
      }
    };
    const end=()=>{
      if(y0===undefined||y0===null) return;
      const hit=dy>=threshold; y0=null; dy=0;
      el.classList.remove('pulling'); el.classList.remove('ready');
      if(el.style&&el.style.setProperty)
        el.style.setProperty('--sm-pull-distance','0px');
      if(hit) refresh();
    };
    on(ctx,el,'touchstart',start,{passive:true});
    on(ctx,el,'touchmove',move,{passive:true});
    on(ctx,el,'touchend',end); on(ctx,el,'touchcancel',end);
    on(ctx,el,'pointerdown',start); on(ctx,el,'pointermove',move);
    on(ctx,el,'pointerup',end); on(ctx,el,'pointercancel',end);
    ctx.cleanups.push(()=>{clearTimeout(timer);
      el.classList.remove('refreshing'); el.classList.remove('pulling');});
  }
  /* 独立 target 的清除钮/计数/时间切换（容器内已被 claim 时自动跳过） */
  if(has('data-m-clear')) wireClear(ctx,el,null);
  if(has('data-m-counter')) wireCounter(ctx,el,null);
  if(has('data-m-time-toggle')) wireTimeToggle(ctx,el,null);
  /* 半选 checkbox：初始 indeterminate 保持，点击/变更清除 */
  if(has('data-m-indeterminate')||has('data-indeterminate')||
     has('data-m-checkbox')||
     (el.getAttribute&&el.getAttribute('aria-checked')==='mixed'&&
      el.classList.contains('m-check'))){
    const box=(el.type==='checkbox')?el:q(el,'input');
    if(box){
      const want=el.getAttribute('data-m-indeterminate')!=='false'&&
        el.getAttribute('data-indeterminate')!=='false'&&
        (has('data-m-indeterminate')||has('data-indeterminate')||
         box.indeterminate===true||
         (el.getAttribute&&el.getAttribute('aria-checked')==='mixed'));
      if(want){
        box.indeterminate=true;
        if(el!==box) el.setAttribute('aria-checked','mixed');
      }
      const clear=()=>{
        box.indeterminate=false;
        if(el!==box&&el.getAttribute&&el.getAttribute('aria-checked')==='mixed')
          el.setAttribute('aria-checked',String(!!box.checked));
      };
      on(ctx,box,'click',clear);
      on(ctx,box,'change',clear);
    }
  }
}

const SELECTOR='[data-m-stepper],.m-numfield,[data-m-chip],[data-m-seg],[data-m-switch],'+
  '[data-m-tabs],.m-slider,[data-m-picker],[data-m-tabbar],.m-nav-rail,[data-m-nav-drawer],'+
  '[data-open-sheet],[data-open-action-sheet],[data-m-sheet],[data-m-appbar],[data-m-menu],'+
  '[data-m-btn-group],[data-m-toolbar],[data-m-split],[data-m-fab-menu],[data-m-carousel],'+
  '[data-m-date-picker],[data-m-clock-picker],[data-m-swipe],[data-m-search],[data-m-tooltip],'+
  '[data-m-password],[data-m-lock],[data-m-notice],[data-m-rate],[data-m-accordion],'+
  '[data-m-backtop],[data-m-numkb],[data-m-select],[data-m-autocomplete],[data-m-banner],[data-m-snackbar],'+
  '[data-m-side-sheet],[data-open-side-sheet],[data-m-side-sheet-open],[data-m-dialog],[data-open-dialog],'+
  '[data-m-date-range],[data-m-slider-range],[data-m-pull-refresh],[data-m-clear],'+
  '[data-m-counter],[data-m-time-toggle],[data-m-indeterminate],[data-m-checkbox],'+
  'input[type="checkbox"][data-indeterminate],.m-check[data-indeterminate],'+
  '.m-textfield,.m-btn,.m-icon-btn,.m-fab,.m-chip,button.m-cell';
function init(root){
  const scope=root||document;
  if(!scope.querySelectorAll) return 0;
  const targets=[...scope.querySelectorAll(SELECTOR)];
  if(scope.matches&&scope.matches(SELECTOR)) targets.unshift(scope);
  targets.forEach(bind);
  return targets.length;
}
function destroy(root){
  let n=0;
  [...bound.entries()].forEach(([el,ctx])=>{
    if(root&&root!==document&&el!==root&&!(root.contains&&root.contains(el))) return;
    ctx.cleanups.forEach(fn=>{try{fn();}catch(_){}});
    ctx.listeners.forEach(([t,type,fn,opts])=>t.removeEventListener(type,fn,opts));
    bound.delete(el); n++;
  });
  return n;
}
window.SeeMobile={init,destroy,version:'4.15.105'};
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',()=>init());
else init();
})();
