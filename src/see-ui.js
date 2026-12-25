/* SEE UI 行为脚本：图标/字段/选择等。演示区初始化在宿主页面自动跳过（按元素存在守卫）。 */
/* IIFE 包裹：内部声明不进全局，只暴露 window.SeeUI 一个命名空间，
   避免与宿主同名函数/变量冲突（旧 window.SEE_UI 双命名空间已删，无引用）。 */
(()=>{
/* 生命周期：每个已绑字段登记全部监听与清理动作，SeeUI.destroy(root) 可整批解绑
   （宿主单页增删字段不残留 document/window 监听）；destroy 后可重新 init。
   不依赖 AbortController，旧浏览器同样可用。 */
const boundFields=new Map();
function listen(ctx,target,type,fn,opts){
  target.addEventListener(type,fn,opts);
  ctx.listeners.push([target,type,fn,opts]);
}
/* 浮层传送：fixed 浮层挂回 body 直下的 .see-ui.see-portal 根。
   宿主祖先只要带 transform/filter/perspective，就会成为 fixed 的
   包含块，浮层按视口算的坐标全偏移；传送后只认视口。
   传送根复制原 .see-ui 根的 data-env/data-theme 与内联 --see-* 令牌，
   打开浮层时 sync() 再同步一次（顶部样式/主题切换后不串色）。
   返回 cleanup：把浮层放回原父级再拆传送根，destroy 后可重新 init。 */
function portalize(owner,el){
  const home=el.parentElement||owner;
  if(!document.body||!document.createElement||!document.body.appendChild||!el.appendChild&&!document.createElement('div').appendChild){
    if(home&&home.appendChild&&el.parentElement!==home) home.appendChild(el);
    const noop=()=>{ if(el.remove) el.remove(); }; noop.sync=()=>{}; return noop;
  }
  const portal=document.createElement('div');
  portal.className='see-ui see-portal';
  const sync=()=>{
    const host=owner&&owner.closest?owner.closest('.see-ui'):null;
    ['env','theme'].forEach(k=>{
      const v=host&&host.dataset?host.dataset[k]:null;
      if(v) portal.dataset[k]=v; else if(portal.dataset) delete portal.dataset[k];
    });
    if(host&&host.style&&host.style.cssText&&portal.style&&portal.style.setProperty){
      host.style.cssText.split(';').forEach(d=>{
        const i=d.indexOf(':'); if(i<1) return;
        const name=d.slice(0,i).trim();
        if(name.startsWith('--')) portal.style.setProperty(name,d.slice(i+1).trim());
      });
    }
  };
  sync();
  portal.appendChild(el);
  document.body.appendChild(portal);
  const cleanup=()=>{
    if(home&&home.appendChild) home.appendChild(el);
    if(portal.remove) portal.remove();
  };
  cleanup.sync=sync;
  return cleanup;
}
/* 操作完成即释放焦点：蓝框是 :focus-within，步进/拖动/选单位/选下拉等
   鼠标操作后若焦点还留在框内（按钮被点击聚焦、回车不失焦），蓝框会一直
   挂着不退回 hover/default。完成时 blur，状态随鼠标走：移入 hover、移出默认。
   键盘操作（detail=0 的合成 click、Esc 回焦点）保留焦点，那是键盘焦点指示。 */
function releaseFieldFocus(field){
  const a=document.activeElement;
  if(a && a!==document.body && field.contains && field.contains(a) && a.blur) a.blur();
}
/* ---------- SEE 图标系统：只做线框 / 实心两种 ----------
   像字体一样用：iconSVG('search') 默认 16 线框；
   iconSVG('star',{size:24,style:'filled'}) 换 em 框和风格。
   24 画布，字面约占 em 框 85–90%，同基线；不做像素对齐，最小 em 16。
   线框描边随字重：400→1.68、500→2.02、700→2.71、900→3.38 单位，
   跟在哪个字重的文字后面就用哪档（默认 400，按钮 500，标题 700）；
   实心无描边不分字重。粗细按汉字「十」笔画原粗细，Regular 约0.07em，不加粗。
   每项：[英文名, 中文名, 分类, 搜索词, 线框, 实心] */
const ICONS=[
['home','首页','方向与导航','主页 房子 home','<path d="M4 11l8-7 8 7v9h-6v-6H10v6H4z"/>','<path d="M12 3l9 8h-3v9h-5v-6H11v6H6v-9H3z"/>'],
['search','搜索','方向与导航','查找 放大镜 search find','<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>','<path fill-rule="evenodd" d="M11 3a8 8 0 1 0 4.9 14.3l4.4 4.4 1.4-1.4-4.4-4.4A8 8 0 0 0 11 3Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/>'],
['menu','菜单','方向与导航','导航 列表 menu','<path d="M4 6h16M4 12h16M4 18h16"/>','<rect x="4" y="5" width="16" height="2.4" rx="1.2"/><rect x="4" y="10.8" width="16" height="2.4" rx="1.2"/><rect x="4" y="16.6" width="16" height="2.4" rx="1.2"/>'],
['chevron-down','向下箭头','方向与导航','展开 下拉 chevron down','<path d="m6 9 6 6 6-6"/>','<path d="M4.5 8 12 15.5 19.5 8l-2.2-2.2L12 11.1 6.7 5.8z"/>'],
['chevron-down-narrow','下拉箭头（窄）','方向与导航','下拉 窄箭头 chevron down narrow select','<path d="M.5 6.5l3.5 3.5 3.5-3.5"/>','<path d="M1.34 5.2 4 9l2.66-3.8.84 1.2L4 11.4.5 6.4z"/>',[8,16]],
['stepper-up','步进上','操作','步进 增加 上三角 stepper up','<path d="M.75 6.3125L6 .1875L11.25 6.3125Z"/>','<path d="M.75 6.3125L6 .1875L11.25 6.3125Z"/>',[12,8]],
['stepper-down','步进下','操作','步进 减少 下三角 stepper down','<path d="M.75 1.6875L6 7.8125L11.25 1.6875Z"/>','<path d="M.75 1.6875L6 7.8125L11.25 1.6875Z"/>',[12,8]],
['chevron-right','向右箭头','方向与导航','进入 下一步 chevron right','<path d="m9 6 6 6-6 6"/>','<path d="M8 4.5 15.5 12 8 19.5 5.8 17.3 11.1 12 5.8 6.7z"/>'],
['arrow-left','左箭头','方向与导航','返回 后退 arrow left back','<path d="M20 12H5m6-6-6 6 6 6"/>','<path d="M21 10.8H10l4.5-4.5L12.2 4 4 12l8.2 8 2.3-2.3L10 13.2h11z"/>'],
['arrow-right','右箭头','方向与导航','前进 下一步 arrow right next','<path d="M4 12h15m-6-6 6 6-6 6"/>','<path d="M3 10.8h11L9.5 6.3 11.8 4 20 12l-8.2 8-2.3-2.3 4.5-4.5H3z"/>'],
['arrow-up','上箭头','方向与导航','向上 上传 arrow up','<path d="M12 20V5m-6 6 6-6 6 6"/>','<path d="M10.8 21V10L6.3 14.5 4 12.2 12 4l8 8.2-2.3 2.3L13.2 10v11z"/>'],
['arrow-down','下箭头','方向与导航','向下 下载 arrow down','<path d="M12 4v15m6-6-6 6-6-6"/>','<path d="M10.8 3v11L6.3 9.5 4 11.8 12 20l8-8.2-2.3-2.3L13.2 14V3z"/>'],
['external','外链','方向与导航','打开 新窗口 external link','<path d="M14 4h6v6M20 4 11 13M19 13v7H5V5h7"/>','<path fill-rule="evenodd" d="M13 3h8v8h-2.6V6.4l-7 7-1.8-1.8 7-7H13zM5 5h6v2.6H7.6v8.8h8.8V11H19v8H5z"/>'],
['filter','筛选','方向与导航','过滤 漏斗 filter','<path d="M4 5h16l-6 7v5l-4 2v-7z"/>','<path d="M3 4h18l-7 8.2V19l-4 2v-8.8z"/>'],
['sort','排序','方向与导航','升序 降序 sort','<path d="M8 5v14m-3-3 3 3 3-3M16 19V5m-3 3 3-3 3 3"/>','<path d="M6.8 4h2.4v11.2L12 12.4l-1.8 5.6L6 12.4l2.8 2.8zM14.8 20h2.4V8.8l2.8 2.8L18 6l-4.2 5.6 2.8-2.8z" transform="translate(-1 0)"/>'],
['plus','新增','操作','添加 加 plus add','<path d="M12 5v14M5 12h14"/>','<path d="M10.8 4h2.4v6.8H20v2.4h-6.8V20h-2.4v-6.8H4v-2.4h6.8z"/>'],
['minus','减少','操作','减 minus remove','<path d="M5 12h14"/>','<rect x="4" y="10.8" width="16" height="2.4" rx="1.2"/>'],
['close','关闭','操作','取消 叉 close cancel','<path d="m6 6 12 12M18 6 6 18"/>','<path d="M7.7 4 12 8.3 16.3 4 20 7.7 15.7 12l4.3 4.3-3.7 3.7L12 15.7 7.7 20 4 16.3 8.3 12 4 7.7z"/>'],
['check','完成','操作','勾选 对 check done','<path d="m5 12.5 4.5 4.5L19 7.5"/>','<path d="m9.3 15.8-4-4L3.5 13.6l5.8 5.8L20.5 8.2 18.7 6.4z"/>'],
['edit','编辑','操作','修改 铅笔 edit pencil','<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18zM14.5 6.5l3 3"/>','<path d="M4 20l1.2-4.8L16.7 3.7a2.4 2.4 0 0 1 3.4 0l.2.2a2.4 2.4 0 0 1 0 3.4L8.8 18.8zM14.8 6.4l2.8 2.8 1.2-1.2-2.8-2.8z"/>'],
['trash','删除','操作','垃圾桶 移除 trash delete','<path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5M14 11v5"/>','<path fill-rule="evenodd" d="M9 3h6v2h5v2.4H4V5h5zM6 9h12l-1 12H7zm3.4 2.4.3 7.2h2l-.2-7.2zm5.2 0-.2 7.2h2l.3-7.2z"/>'],
['copy','复制','操作','拷贝 copy duplicate','<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>','<path fill-rule="evenodd" d="M8 8h12v12H8zM5 3h11v2.4H7.4v8.2H5z"/>'],
['download','下载','操作','导入 download','<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>','<path d="M10.8 3h2.4v8.2l3.3-3.3 1.8 1.8L12 16l-6.3-6.3 1.8-1.8 3.3 3.3zM4 19h16v2.4H4z"/>'],
['upload','上传','操作','导出 upload','<path d="M12 15V4m-5 5 5-5 5 5M5 20h14"/>','<path d="M10.8 13V4.8L7.5 8.1 5.7 6.3 12 0l6.3 6.3-1.8 1.8-3.3-3.3V13z" transform="translate(0 3)"/><path d="M4 19h16v2.4H4z"/>'],
['share','分享','操作','转发 share','<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>','<path d="m8 10.6 7.8-3.7 1 2.2L9 12.8zm0 2.8 7.8 3.7 1-2.2L9 11.2z"/><circle cx="6" cy="12" r="3.2"/><circle cx="18" cy="6" r="3.2"/><circle cx="18" cy="18" r="3.2"/>'],
['save','保存','操作','存档 save','<path d="M5 4h12l2 2v14H5zM8 4v6h8V4M8 20v-6h8v6"/>','<path fill-rule="evenodd" d="M5 3h12l4 4v14H5zm3 0v6h8V3zm0 18v-6h8v6z"/>'],
['refresh','刷新','操作','重新加载 refresh reload','<path d="M20 5v5h-5M4 19v-5h5M20 10a8 8 0 0 0-14-3L4 9M4 14a8 8 0 0 0 14 3l2-2"/>','<path d="M20.5 4v6h-6l2.2-2.2A6.5 6.5 0 0 0 6.4 9.6L4 8.4A9 9 0 0 1 18.5 6.2zM3.5 20v-6h6l-2.2 2.2a6.5 6.5 0 0 0 10.3-1.8l2.4 1.2a9 9 0 0 1-14.5 2.2z"/>'],
['undo','撤销','操作','回退 undo','<path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 0 14h-3"/>','<path d="M10 15.5 3.5 9 10 2.5v4h3a7.5 7.5 0 0 1 0 15h-3.5v-2.6H13a4.9 4.9 0 0 0 0-9.8h-3z"/>'],
['redo','重做','操作','恢复 redo','<path d="m15 14 5-5-5-5M20 9h-9a7 7 0 0 0 0 14h3"/>','<path d="m14 15.5 6.5-6.5L14 2.5v4h-3a7.5 7.5 0 0 0 0 15h3.5v-2.6H11a4.9 4.9 0 0 1 0-9.8h3z"/>'],
['settings','设置','操作','齿轮 settings gear','<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>','<path fill-rule="evenodd" d="M10 5.1 10.4 2.1h3.2l.4 3 1.5.6 2.4-1.8 2.2 2.2-1.8 2.4.6 1.5 3 .4v3.2l-3 .4-.6 1.5 1.8 2.4-2.2 2.2-2.4-1.8-1.5.6-.4 3h-3.2l-.4-3-1.5-.6-2.4 1.8-2.2-2.2 1.8-2.4-.6-1.5-3-.4v-3.2l3-.4.6-1.5L3.9 6.1l2.2-2.2 2.4 1.8zm-.9 6.9a2.9 2.9 0 1 0 5.8 0 2.9 2.9 0 0 0-5.8 0Z"/>'],
['more','更多','操作','省略 更多操作 more','<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>','<circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/>'],
['drag','拖动调节','操作','拖动 scrub drag','<path d="M4 6h16M4 12h16M4 18h16"/>','<rect x="4" y="4.8" width="16" height="2.4" rx="1.2"/><rect x="4" y="10.8" width="16" height="2.4" rx="1.2"/><rect x="4" y="16.8" width="16" height="2.4" rx="1.2"/>'],
['info','信息','状态与反馈','提示 info','<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-1.2 7h2.4v7h-2.4zm0-3.2h2.4v2.4h-2.4z"/>'],
['success','成功','状态与反馈','完成 成功 success','<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-1.4 13.6L7 13l1.7-1.7 1.9 1.9 4.7-4.7L17 10.2z"/>'],
['warning','警告','状态与反馈','注意 warning alert','<path d="M12 4 21 20H3zM12 10v4M12 17.5h.01"/>','<path fill-rule="evenodd" d="M12 3 22 21H2zm-1.2 7h2.4v5h-2.4zm0 6.4h2.4V19h-2.4z"/>'],
['error','错误','状态与反馈','失败 error','<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-3.8 5.2L12 12l3.8-3.8 1.7 1.7L13.7 13.7l3.8 3.8-1.7 1.7L12 15.4l-3.8 3.8-1.7-1.7 3.8-3.8-3.8-3.8z"/>'],
['help','帮助','状态与反馈','问号 help question','<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3A2.7 2.7 0 1 1 12 12v1.5M12 17.5h.01"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-2.8 6.2A3.2 3.2 0 1 1 12 12.4v1.8h-2.4v-2.4a2.4 2.4 0 1 0-1.9-2.3zM9.6 16.4h2.4v2.4H9.6z"/>'],
['bell','通知','状态与反馈','铃铛 消息 bell','<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0"/>','<path d="M12 3a7 7 0 0 1 7 7v5l2 4H3l2-4v-5a7 7 0 0 1 7-7Zm-2.5 18h5a2.5 2.5 0 0 1-5 0Z"/>'],
['star','收藏','状态与反馈','星星 收藏 star favorite','<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8z"/>','<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6L3.2 9.4l6.1-.9z"/>'],
['heart','喜欢','状态与反馈','爱心 点赞 heart like','<path d="M12 20s-7-4.6-9.3-9A5 5 0 0 1 12 6.5 5 5 0 0 1 21.3 11C19 15.4 12 20 12 20Z"/>','<path d="M12 21S4.5 16.2 2.6 11.4A5.4 5.4 0 0 1 12 5.7a5.4 5.4 0 0 1 9.4 5.7C19.5 16.2 12 21 12 21Z"/>'],
['flag','标记','状态与反馈','旗帜 flag','<path d="M6 21V4h11l-2 4 2 4H6"/>','<path d="M5 22V3h2.4v2H19l-2.6 4L19 13H7.4v9z"/>'],
['bookmark','书签','状态与反馈','收藏 bookmark','<path d="M7 4h10v16l-5-4-5 4z"/>','<path d="M6 3h12v18l-6-4.8L6 21z"/>'],
['lock','锁定','状态与反馈','锁 权限 lock','<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>','<path fill-rule="evenodd" d="M8 11V8a4 4 0 0 1 8 0v3h3v10H5V11zm2.4 0h3.2V8a1.6 1.6 0 1 0-3.2 0zm.8 4.2a1.4 1.4 0 0 1 1.8 1.2v1.8h-2v-1.8a1.4 1.4 0 0 1 .2-1.2Z"/>'],
['unlock','解锁','状态与反馈','开锁 unlock','<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.8-1.3"/>','<path fill-rule="evenodd" d="M8 11V8a4.6 4.6 0 0 1 9-1.4l-2.2.9A2.4 2.4 0 0 0 10.4 8v3H19v10H5V11zm3.2 4.2a1.4 1.4 0 0 1 1.8 1.2v1.8h-2v-1.8a1.4 1.4 0 0 1 .2-1.2Z"/>'],
['file','文件','文件与内容','文档 file document','<path d="M7 3h7l4 4v14H7zM14 3v4h4"/>','<path fill-rule="evenodd" d="M7 2h8l5 5v15H7zm7 2.4V8h3.6zM9.5 12h6v2h-6zm0 4h6v2h-6z"/>'],
['folder','文件夹','文件与内容','目录 folder','<path d="M3 6h7l2 3h9v9H3z"/>','<path d="M2 5h8l2.4 3H22v11H2z"/>'],
['image','图片','文件与内容','照片 image picture','<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m5 18 5-5 3 3 3-3 3 3"/>','<path fill-rule="evenodd" d="M3 4h18v16H3zm2.4 2.4v11.2h13.2V6.4zM9 8.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM5.4 17.6l4.8-4.8 2.8 2.8 2.4-2.4 3.2 3.2v1.2z"/>'],
['video','视频','文件与内容','影片 video','<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>','<path d="M3 5h13v14H3zm15 4.2 4-2.4v10.4l-4-2.4z"/>'],
['music','音乐','文件与内容','音频 music audio','<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>','<path d="M9 17.2V4.6L20 2.4v12.4h-2.4V5.4L11.4 6.7v10.5z"/><circle cx="6.4" cy="17.4" r="3"/><circle cx="17.4" cy="14.8" r="3"/>'],
['table','表格','文件与内容','数据表 table','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M9 10v9M15 10v9"/>','<path fill-rule="evenodd" d="M3 4h18v16H3zm2.4 2.4v3h13.2v-3zm0 5.4v6.8h3.8v-6.8zm6.2 0v6.8h3.8v-6.8zm6.2 0v6.8h.8v-6.8z"/>'],
['chart','图表','文件与内容','统计 柱状 chart','<path d="M4 4v16h16M8 16v-5M12 16V8M16 16v-8"/>','<path d="M3 3h2.4v15.6H21V21H3zm4.4 14V11h3v6zm5 0V7h3v10zm5 0V9h3v8z"/>'],
['calendar','日历','文件与内容','日期 calendar date','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','<path fill-rule="evenodd" d="M7 2h2.4v2H15V2h2.4v2H21v18H3V4h4zm-1.6 6v11.6h13.2V8zm2.4 3h2.4v2.4H7.8zm4.8 0H15v2.4h-2.4zm4.8 0h1.2v2.4h-1.2z"/>'],
['clock','时间','文件与内容','时钟 clock time','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-1.2 4h2.4v4.6l3.6 2-1.2 2-4.8-2.8z"/>'],
['user','用户','文件与内容','个人 头像 user','<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>','<circle cx="12" cy="7.6" r="4.4"/><path d="M12 14.4c4.4 0 8 2.8 8 6.6H4c0-3.8 3.6-6.6 8-6.6Z"/>'],
['users','多人','文件与内容','团队 users team','<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3.5 3.5 0 0 1 0 6.6M18 14.5a6 6 0 0 1 3 5.5"/>','<circle cx="9" cy="7.6" r="4"/><path d="M9 13.8c4 0 7.2 2.6 7.2 6.2H1.8c0-3.6 3.2-6.2 7.2-6.2Z"/><path d="M16.2 4a4 4 0 0 1 0 7.2l-1.7-1.8a2.2 2.2 0 0 0 0-3.6zM18.4 14.6a6.4 6.4 0 0 1 3.8 5.4h-4.4c0-2-.5-3.8-1.4-5.2z"/>'],
['mail','邮件','文件与内容','信封 mail email','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>','<path fill-rule="evenodd" d="M3 5h18v14H3zm2.2 2.4L12 12l6.8-4.6v-1L12 11 5.2 6.4z"/>'],
['link','链接','文件与内容','网址 link url','<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>','<path d="m9.5 15.5-1.7 1.7a4.6 4.6 0 0 1-6.5-6.5l3-3a4.6 4.6 0 0 1 6.5 0l-1.7 1.7a2.2 2.2 0 0 0-3.1 0l-3 3a2.2 2.2 0 0 0 3.1 3.1zM14.5 8.5l1.7-1.7a4.6 4.6 0 0 1 6.5 6.5l-3 3a4.6 4.6 0 0 1-6.5 0l1.7-1.7a2.2 2.2 0 0 0 3.1 0l3-3a2.2 2.2 0 0 0-3.1-3.1z"/>'],
['code','代码','文件与内容','编程 code','<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>','<path d="M8.8 5.2 3 12l5.8 6.8 1.8-1.6L6.4 12l4.2-5.2zm6.4 0-1.8 1.6 4.2 5.2-4.2 5.2 1.8 1.6L21 12zM13.8 3h-2.4l-2.8 18H11z"/>'],
['eye','查看','文件与内容','眼睛 显示 eye view','<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="3"/>','<path fill-rule="evenodd" d="M12 5c6.8 0 10.6 6 11 7-.4 1-4.2 7-11 7S1.4 13 1 12c.4-1 4.2-7 11-7Zm0 3.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z"/>'],
['eye-off','隐藏','文件与内容','闭眼 睫毛 eye off hide closed','<path d="M3.2 9.2C5.8 14 8.8 15.8 12 15.8s6.2-1.8 8.8-6.6M6.3 13.9 5.2 16.8M12 15.8v3M17.7 13.9l1.1 2.9"/>','<path d="M2.8 8.8C5.6 14 8.7 16 12 16s6.4-2 9.2-7.2M6.1 14l-1.2 3.2M12 16v3.4M17.9 14l1.2 3.2"/>'],
['grid','网格','界面与工具','宫格 grid apps','<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>','<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>'],
['list','列表','界面与工具','清单 list','<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>','<circle cx="4" cy="6" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="4" cy="18" r="1.8"/><rect x="8" y="4.8" width="13" height="2.4" rx="1.2"/><rect x="8" y="10.8" width="13" height="2.4" rx="1.2"/><rect x="8" y="16.8" width="13" height="2.4" rx="1.2"/>'],
['layout','布局','界面与工具','版式 layout','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>','<path fill-rule="evenodd" d="M3 3h18v18H3zm2.4 2.4v2.8h13.2V5.4zm0 5.2v8h2.8v-8zm5.2 0v8h7.6v-8z"/>'],
['sidebar','侧栏','界面与工具','侧边栏 sidebar','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>','<path fill-rule="evenodd" d="M3 3h18v18H3zm2.4 2.4v13.2h2.8V5.4zm5.2 0v13.2h7.6V5.4z"/>'],
['margin-horizontal','左右边距','界面与工具','边距 左右 水平 padding margin horizontal','<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M8.5 5v14M15.5 5v14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v11.2h1.7V6.4zm4.1 0v11.2h2.5V6.4zm4.9 0v11.2h2.3V6.4z"/>'],
['margin-vertical','上下边距','界面与工具','边距 上下 垂直 padding margin vertical','<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M5 8.5h14M5 15.5h14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v1.7h11.2V6.4zm0 4.1v2.5h11.2v-2.5zm0 4.9v2.3h11.2v-2.3z"/>'],
['margin-left','左边距','界面与工具','边距 左 padding margin left','<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M8.5 5v14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v11.2h1.7V6.4zm4.1 0v11.2h6.1V6.4z"/>'],
['margin-top','上边距','界面与工具','边距 上 padding margin top','<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M5 8.5h14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v1.7h11.2V6.4zm0 4.1v6.1h11.2v-6.1z"/>'],
['margin-right','右边距','界面与工具','边距 右 padding margin right','<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M15.5 5v14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v11.2h6.1V6.4zm8.5 0v11.2h2.3V6.4z"/>'],
['margin-bottom','下边距','界面与工具','边距 下 padding margin bottom','<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M5 15.5h14"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v6.1h11.2V6.4zm0 8.5v2.3h11.2v-2.3z"/>'],
['margin-all','四边边距','界面与工具','边距 四边 展开 padding margin all individual','<rect x="4" y="4" width="16" height="16" rx="1.5"/><rect x="8.5" y="8.5" width="7" height="7"/>','<path fill-rule="evenodd" d="M4 4h16v16H4zm2.4 2.4v11.2h11.2V6.4zm2.1 2.1v7h7v-7z"/>'],
['maximize','放大窗口','界面与工具','全屏 maximize expand','<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>','<path d="M3 3h8v2.6H6.2L10 9.4 8.2 11.2 4.4 7.4V12H3zm18 0v9h-2.6V7.4l-3.8 3.8-1.8-1.8 3.8-3.8H13V3zM3 21v-9h2.6v4.6l3.8-3.8 1.8 1.8-3.8 3.8H12V21zm18 0h-8v-2.6h4.6l-3.8-3.8 1.8-1.8 3.8 3.8V12H21z"/>'],
['minimize','缩小窗口','界面与工具','退出全屏 minimize','<path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>','<path d="M9.4 3v6.4H3V6.8h3.8L3 3zm5.2 0L21 3l-3.8 3.8H21v2.6h-6.4zm0 18v-6.4H21v2.6h-3.8L21 21zm-5.2 0L3 21l3.8-3.8H3v-2.6h6.4z"/>'],
['zoom-in','放大','界面与工具','缩放 zoom in','<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>','<path fill-rule="evenodd" d="M11 3a8 8 0 1 0 4.9 14.3l4.4 4.4 1.4-1.4-4.4-4.4A8 8 0 0 0 11 3Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm-1 2h2v2h2v2h-2v2h-2v-2H8v-2h2z"/>'],
['zoom-out','缩小','界面与工具','缩放 zoom out','<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>','<path fill-rule="evenodd" d="M11 3a8 8 0 1 0 4.9 14.3l4.4 4.4 1.4-1.4-4.4-4.4A8 8 0 0 0 11 3Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM8 10h6v2H8z"/>'],
['sun','亮色','界面与工具','太阳 sun light','<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>','<circle cx="12" cy="12" r="4.6"/><path d="M10.8 2h2.4v4h-2.4zm0 16h2.4v4h-2.4zM2 10.8h4v2.4H2zm16 0h4v2.4h-4zM4.2 5.9 5.9 4.2l2.8 2.8-1.7 1.7zm11.1 11.1 1.7-1.7 2.8 2.8-1.7 1.7zM18.1 4.2l1.7 1.7L17 8.7l-1.7-1.7zM7 15.3l1.7 1.7-2.8 2.8-1.7-1.7z"/>'],
['moon','暗色','界面与工具','月亮 moon dark','<path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5Z"/>','<path d="M20.6 15.8A9.5 9.5 0 1 1 8.2 3.4a7.8 7.8 0 0 0 12.4 12.4Z"/>'],
['palette','颜色','界面与工具','调色 palette color','<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.5-.5-2.5S14.5 15 16 15h1a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="16.5" cy="10" r="1.2" fill="currentColor" stroke="none"/>','<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19c1.8 0 2.4-1.2 2.4-2.4 0-1-.6-1.6-.6-2.6 0-1.2 1-2 2.2-2h1a4.5 4.5 0 0 0 4.5-4.5C21.5 5.6 17.2 2.5 12 2.5ZM7.5 8.8a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Zm4.5-2.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Zm4.5 2.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z"/>'],
['sliders','调节','界面与工具','滑杆 设置 sliders tune','<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>','<rect x="3" y="5.8" width="10" height="2.4" rx="1.2"/><rect x="17" y="5.8" width="4" height="2.4" rx="1.2"/><circle cx="15" cy="7" r="3"/><rect x="3" y="15.8" width="4" height="2.4" rx="1.2"/><rect x="11" y="15.8" width="10" height="2.4" rx="1.2"/><circle cx="9" cy="17" r="3"/>'],
['type','文字','界面与工具','字体 type text','<path d="M5 5h14M12 5v14M9 19h6"/>','<path d="M4 3.5h16V6h-6.8v14.5h-2.4V6H4z"/>'],
['align-left','左对齐','界面与工具','对齐 align left','<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>','<rect x="3.5" y="4.8" width="17" height="2.4" rx="1.2"/><rect x="3.5" y="9.3" width="11" height="2.4" rx="1.2"/><rect x="3.5" y="13.8" width="17" height="2.4" rx="1.2"/><rect x="3.5" y="18.3" width="11" height="2.4" rx="1.2"/>'],
['align-center','居中对齐','界面与工具','对齐 align center','<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>','<rect x="3.5" y="4.8" width="17" height="2.4" rx="1.2"/><rect x="6.5" y="9.3" width="11" height="2.4" rx="1.2"/><rect x="3.5" y="13.8" width="17" height="2.4" rx="1.2"/><rect x="6.5" y="18.3" width="11" height="2.4" rx="1.2"/>'],
['align-right','右对齐','界面与工具','对齐 align right','<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>','<rect x="3.5" y="4.8" width="17" height="2.4" rx="1.2"/><rect x="9.5" y="9.3" width="11" height="2.4" rx="1.2"/><rect x="3.5" y="13.8" width="17" height="2.4" rx="1.2"/><rect x="9.5" y="18.3" width="11" height="2.4" rx="1.2"/>'],
['chevron-up','向上箭头','方向与导航','收起 chevron up','<path d="m6 15 6-6 6 6"/>','<path d="M4.5 16 12 8.5 19.5 16l-2.2 2.2L12 12.9l-5.3 5.3z"/>'],
['chevron-left','向左箭头','方向与导航','返回 chevron left','<path d="m15 6-6 6 6 6"/>','<path d="M16 4.5 8.5 12 16 19.5l2.2-2.2L12.9 12l5.3-5.3z"/>'],
['compass','指南针','方向与导航','方向 探索 compass','<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4.8 4.2-2.6 6.4-6.4 2.6 2.6-6.4z"/>'],
['map-pin','定位','方向与导航','位置 地图 map pin location','<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/>','<path fill-rule="evenodd" d="M12 22S4 16.2 4 10a8 8 0 0 1 16 0c0 6.2-8 12-8 12Zm0-14.8a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z"/>'],
['globe','全球','方向与导航','地球 语言 globe world','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-6.9 8h4.4a15 15 0 0 1 0-6.2A7 7 0 0 0 5.1 11Zm6.9-6.4a13 13 0 0 0 0 6.4h2a13 13 0 0 0 0-6.4Zm0 8.8v6.4a13 13 0 0 0 0-6.4Zm-2 0H5.1a7 7 0 0 0 4.4 6.2 15 15 0 0 1 0-6.2Zm4.5 0v6.4a13 13 0 0 0 0-6.4Zm2 0h4.4a7 7 0 0 1-4.4 6.2 15 15 0 0 0 0-6.2Zm4.4-2.4h-4.4a15 15 0 0 0 0-6.2A7 7 0 0 1 18.9 11Z"/>'],
['move','移动','方向与导航','拖移 move drag','<path d="M12 3v18M3 12h18M12 3 9 6m3-3 3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3"/>','<path d="M12 2l3.5 3.5h-2.3v5.2h5.2V8.4L22 12l-3.6 3.6v-2.3h-5.2v5.2h2.3L12 22l-3.5-3.5h2.3v-5.2H5.6v2.3L2 12l3.6-3.6v2.3h5.2V5.5H8.5z"/>'],
['print','打印','操作','打印机 print','<path d="M7 8V4h10v4M7 16H4V8h16v8h-3M7 13h10v7H7z"/>','<path fill-rule="evenodd" d="M7 3h10v4h4v9h-4v5H7v-5H3V7h4zm2.4 2.4V7h5.2V5.4zm0 13.2h5.2v-3.2H9.4z"/>'],
['clipboard','剪贴板','操作','粘贴 clipboard paste','<rect x="6" y="5" width="12" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/>','<path fill-rule="evenodd" d="M9 2h6v2h4v18H5V4h4zm0 2.4V7h6V4.4zm-1.6 5h9.2v2H7.4zm0 4h9.2v2H7.4z"/>'],
['pin','置顶','操作','图钉 pin','<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v8"/>','<path d="M8 3h8l-1.2 7L18 13.5H6L9.2 10zM10.8 13.5h2.4V22h-2.4z"/>'],
['archive','归档','操作','存档 archive box','<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>','<path fill-rule="evenodd" d="M3 3h18v6H3zm2 8h14v10H5zm4 3h6v2H9z"/>'],
['inbox','收件箱','操作','收纳 inbox','<path d="M4 5h16l2 11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 13h6l2 3h4l2-3h6"/>','<path fill-rule="evenodd" d="M4 4h16l2 12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3zm1.8 2.4L4.6 12h4l2 3h2.8l2-3h4L18.2 6.4z"/>'],
['send','发送','操作','纸飞机 send','<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>','<path d="M22 2 11 13l-1.8-1.8L20.2 0zM22 2l-6.5 20-4.7-8.8L2 8.5z"/>'],
['message','消息','操作','对话 评论 message chat','<path d="M4 5h16v11H9l-5 4z"/>','<path fill-rule="evenodd" d="M3 4h18v13H10l-7 5zm4 4h10v2H7zm0 4h7v2H7z"/>'],
['phone','电话','操作','通话 phone call','<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>','<path d="M5.5 3h4.2l2 5.4L9 10.2a13 13 0 0 0 4.8 4.8l1.8-2.7 5.4 2v4.2a2.5 2.5 0 0 1-2.7 2.5A17 17 0 0 1 3 8.7 2.5 2.5 0 0 1 5.5 3Z"/>'],
['camera','相机','操作','拍照 camera photo','<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>','<path fill-rule="evenodd" d="M8.5 4h7l2 3H21v13H3V7h3.5zm3.5 6a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/>'],
['mic','麦克风','操作','录音 语音 mic voice','<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>','<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0h-2.4a4.6 4.6 0 0 1-9.2 0zM10.8 18h2.4v3h-2.4z"/>'],
['play','播放','操作','开始 play','<path d="M8 5v14l11-7z"/>','<path d="M7 4v16l13-8z"/>'],
['pause','暂停','操作','pause','<path d="M8 5v14M16 5v14"/>','<rect x="6.5" y="4" width="3.6" height="16" rx="1"/><rect x="13.9" y="4" width="3.6" height="16" rx="1"/>'],
['thumbs-up','点赞','状态与反馈','赞 like thumbs up','<path d="M7 11v9H4v-9zM7 11l4-7c2 0 3 1.5 2.5 4H20l-1.5 9a2 2 0 0 1-2 1.5H7"/>','<path d="M3 10h4v11H3zm6 10V10.5L13.5 3c2.4 0 3.8 1.9 3.2 4.5h4.8l-1.7 10a2.5 2.5 0 0 1-2.5 2z"/>'],
['shield','安全','状态与反馈','盾牌 shield security','<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>','<path d="M12 2.5 20 6v6c0 5-3.4 8.4-8 9.5C7.4 20.4 4 17 4 12V6z"/>'],
['zap','快速','状态与反馈','闪电 zap fast','<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>','<path d="M13.5 2 3.5 14.5H10L8.5 22l10-12.5H12z"/>'],
['gift','礼物','状态与反馈','奖励 gift','<rect x="4" y="10" width="16" height="10"/><path d="M3 7h18v3H3zM12 7v13M12 7a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 7a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>','<path fill-rule="evenodd" d="M12 6.5A3.5 3.5 0 1 1 15.5 3c0 2.3-3.5 3.5-3.5 3.5zm0 0A3.5 3.5 0 1 0 8.5 3c0 2.3 3.5 3.5 3.5 3.5zM3 7h18v4H3zm1 6h6.8v8H4zm9.2 0H20v8h-6.8z"/>'],
['tag','标签','数据与商业','价签 tag label','<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.6"/>','<path fill-rule="evenodd" d="M3 3h9l9 9-9 9-9-9zm5.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/>'],
['shopping-cart','购物车','数据与商业','购物 cart shopping','<path d="M3 4h3l2.5 12h10L21 8H7"/><circle cx="10" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/>','<path d="M2.5 3h3.4l2.4 12.5h10.2L21.5 7H7.2l-.4-2H2.5z"/><circle cx="10" cy="20" r="2"/><circle cx="18.5" cy="20" r="2"/>'],
['credit-card','银行卡','数据与商业','支付 card payment','<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>','<path fill-rule="evenodd" d="M3 5h18v14H3zm0 4h18v2.6H3zM6 15h5v2H6z"/>'],
['wallet','钱包','数据与商业','余额 wallet money','<path d="M4 7a2 2 0 0 1 2-2h13v3M4 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="14.5" r="1.3"/>','<path fill-rule="evenodd" d="M6 4h15v3.5H6a2.5 2.5 0 0 0 0 5h15V20a1.5 1.5 0 0 1-1.5 1.5h-13A3.5 3.5 0 0 1 3 18V7.5A3.5 3.5 0 0 1 6 4zm10.5 10a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z"/>'],
['percent','百分比','数据与商业','折扣 percent discount','<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>','<path fill-rule="evenodd" d="M19.8 3.2 5.2 20.8 3.2 19.2 17.8 1.6zM7.5 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm9 6.6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" transform="translate(0 1)"/>'],
['trending-up','上升趋势','数据与商业','增长 trending up','<path d="m4 16 6-6 4 4 6-7M15 7h5v5"/>','<path d="m3.5 17.5 6.5-6.5 4 4 4.5-5.5v3.5h2.5V5h-8v2.5h3.5L14 10.2l-4-4-8.2 8.2z"/>'],
['trending-down','下降趋势','数据与商业','下跌 trending down','<path d="m4 8 6 6 4-4 6 7M15 17h5v-5"/>','<path d="m3.5 6.5 6.5 6.5 4-4 4.5 5.5V11h2.5v8h-8v-2.5h3.5L14 13.8l-4 4-8.2-8.2z"/>'],
['pie-chart','饼图','数据与商业','占比 pie chart','<path d="M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z"/>','<path d="M11 2.5A9.5 9.5 0 1 0 21.5 13H11zm3.5.8A9.5 9.5 0 0 1 20.7 10h-6.2z"/>'],
['activity','活动','数据与商业','脉搏 activity pulse','<path d="M3 12h4l2.5-7 4 14 2.5-7h5"/>','<path d="M2 10.8h5.2L9.5 4l4.8 16 2.5-7.2H22v2.4h-3.5l-4.3 6.8L9.8 7.2 8.5 13.2H2z"/>'],
['target','目标','数据与商业','靶心 target goal','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>','<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>'],
['briefcase','公文包','数据与商业','工作 briefcase work','<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 3-3 3 3 0 0 1 3 3v2M3 13h18"/>','<path fill-rule="evenodd" d="M9 3h6v3h6v15H3V6h6zm2.4 0v3h1.2V3zM3 12h18v2.4H3z"/>'],
['file-text','文本文档','文件与内容','文章 file text','<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>','<path fill-rule="evenodd" d="M7 2h8l5 5v15H7zm7 2.4V8h3.6zM9.5 11h6v2h-6zm0 4h6v2h-6z"/>'],
['folder-open','打开文件夹','文件与内容','folder open','<path d="M3 7h7l2 3h9l-2 10H5zM3 7v11"/>','<path d="M2 6h8l2.4 3H22l-2.2 12H4.2L2 10z"/>'],
['database','数据库','文件与内容','数据 database','<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>','<path d="M12 2.5c5 0 9 1.6 9 3.5s-4 3.5-9 3.5-9-1.6-9-3.5 4-3.5 9-3.5ZM3 8.2c1.8 1.8 5.2 2.8 9 2.8s7.2-1 9-2.8v3.3c0 1.9-4 3.5-9 3.5s-9-1.6-9-3.5zm0 6.3c1.8 1.8 5.2 2.8 9 2.8s7.2-1 9-2.8v3.3c0 1.9-4 3.5-9 3.5s-9-1.6-9-3.5z"/>'],
['cloud','云','文件与内容','云端 cloud','<path d="M7 19h10a4.5 4.5 0 0 0 .8-8.9A6 6 0 0 0 6.2 12 3.8 3.8 0 0 0 7 19Z"/>','<path d="M7 20h10.5a5 5 0 0 0 .8-9.9A6.8 6.8 0 0 0 5.2 12 4.3 4.3 0 0 0 7 20Z"/>'],
['paperclip','附件','文件与内容','回形针 paperclip attach','<path d="m20 12-8.5 8.5a5 5 0 0 1-7-7L13 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 8"/>','<path d="m20.8 11.2-8.8 8.8a5.8 5.8 0 0 1-8.2-8.2l8.5-8.5a4.2 4.2 0 0 1 6 6l-8.5 8.5a2.8 2.8 0 0 1-4-4L13.3 6l1.7 1.7-7.5 7.5a.4.4 0 0 0 .6.6l8.5-8.5a1.8 1.8 0 0 0-2.6-2.6l-8.5 8.5a3.4 3.4 0 0 0 4.8 4.8l8.8-8.8z"/>'],
['book','书','文件与内容','阅读 book read','<path d="M6 3h13v18H6zM6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2"/>','<path fill-rule="evenodd" d="M6 2h14v20H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm1 4h9v2.4H7z"/>'],
['monitor','显示器','系统与设备','电脑 monitor screen','<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>','<path fill-rule="evenodd" d="M3 3h18v15H3zm2.4 2.4v10.2h13.2V5.4zM10.8 18h2.4v2h3.3v2h-9v-2h3.3z"/>'],
['devices','终端设备','系统与设备','多设备 终端 devices terminal','<rect x="3" y="4" width="13" height="11" rx="2"/><rect x="14" y="9" width="7" height="11" rx="1.5"/><path d="M16.5 17.5h2"/>','<path fill-rule="evenodd" d="M3 3h14v7h5v11h-9v-5H3zm2.4 2.4v7.2h7.6V5.4zm9.6 5.4v7.8h4.6v-7.8z"/>'],
['smartphone','手机','系统与设备','移动 phone mobile','<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>','<path fill-rule="evenodd" d="M7 2h10v20H7zm2.4 2.4v13.2h5.2V4.4zm.6 15h4v1.8h-4z"/>'],
['wifi','无线网','系统与设备','网络 wifi','<path d="M3 10a13 13 0 0 1 18 0M6 13.5a8.5 8.5 0 0 1 12 0M9 17a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="20" r="1.3" fill="currentColor" stroke="none"/>','<path d="M12 20.5 1.5 10a15 15 0 0 1 21 0zM12 20.5 5 13.8a10.5 10.5 0 0 1 14 0z"/><circle cx="12" cy="20" r="2"/>'],
['battery','电池','系统与设备','电量 battery','<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M6.5 11v3M10 11v3"/>','<path fill-rule="evenodd" d="M2 7h18v11H2zm20 3.5h2v4h-2zM4.4 9.4v6.2h4V9.4zm6 0v6.2h4V9.4z"/>'],
['cpu','芯片','系统与设备','处理器 cpu chip','<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.5" y="10.5" width="3" height="3"/><path d="M9 7V4M15 7V4M9 20v-3M15 20v-3M7 9H4M7 15H4M20 9h-3M20 15h-3"/>','<path fill-rule="evenodd" d="M8 2.5h2.4V6H8zm5.6 0H16V6h-2.4zM8 18h2.4v3.5H8zm5.6 0H16v3.5h-2.4zM2.5 8H6v2.4H2.5zm0 5.6H6V16H2.5zM18 8h3.5v2.4H18zm0 5.6h3.5V16H18zM6 6h12v12H6zm4 4v4h4v-4z"/>'],
['keyboard','键盘','系统与设备','keyboard','<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>','<path fill-rule="evenodd" d="M2 5h20v14H2zm3 3.5h2.4V11H5zm4.5 0h2.4V11H9.5zm4.5 0h2.4V11H14zm4.5 0H21V11h-2.5zM5 13h2.4v2.5H5zm4 0h6v2.5H9zm7.5 0H19v2.5h-2.5z"/>'],
['headphones','耳机','系统与设备','headphones audio','<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM20 15h-3v5h3z"/>','<path d="M12 3a9 9 0 0 1 9 9v7h-5v-8h2.4A6.6 6.6 0 0 0 5.6 11H8v8H3v-7a9 9 0 0 1 9-9Z"/>'],
['volume','音量','系统与设备','喇叭 volume sound','<path d="M4 10v4h3l5 5V5l-5 5zM16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>','<path d="M3 9.5h3.5L12 4v16l-5.5-5.5H3zM15.5 8.5a5 5 0 0 1 0 7l-1.7-1.7a2.6 2.6 0 0 0 0-3.6zm2.7-2.7a8.8 8.8 0 0 1 0 12.4l-1.7-1.7a6.4 6.4 0 0 0 0-9z"/>'],
['layers','图层','界面与工具','叠层 layers','<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" transform="translate(0 -1)"/>','<path d="m12 2.5 10 5.5-10 5.5L2 8zm-8.2 9L2 12.5l10 5.5 10-5.5-1.8-1L12 15.8zm0 4.5L2 17l10 5.5L22 17l-1.8-1L12 20.3z"/>'],
['crop','裁剪','界面与工具','crop','<path d="M7 3v13h13M4 7h13v13"/>','<path d="M6 2.5h2.4V15H21v2.4H6zM3 6.6h12.5V21h-2.4V9H3z"/>'],
['ruler','标尺','界面与工具','测量 ruler measure','<path d="m3 17 14-14 4 4L7 21zM8 16l1.5 1.5M11 13l1.5 1.5M14 10l1.5 1.5"/>','<path fill-rule="evenodd" d="m17.5 2 4.5 4.5-15.5 15.5L2 17.5zm-8.8 13 2 2 1.7-1.7-2-2zm3-3 2 2 1.7-1.7-2-2zm3-3 2 2 1.7-1.7-2-2z"/>'],
['box','盒子','界面与工具','包裹 box package','<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>','<path fill-rule="evenodd" d="M12 2.5 21 7.5v9l-9 5-9-5v-9zm0 2.8L6.2 8.5 12 11.7l5.8-3.2zm-6.6 5.2v4.7L10.8 18v-4.7zm13.2 0-5.4 3V18l5.4-2.8z"/>'],
['wrench','工具','界面与工具','维修 wrench tool','<path d="M15 4a5 5 0 0 0-6.3 6.3L3 16a2.4 2.4 0 1 0 3.4 3.4l5.7-5.7A5 5 0 0 0 18.4 7.4l-3.2 3.2-2.7-.7-.7-2.7z"/>','<path d="M15.5 2.8a6 6 0 0 0-7.5 7.5L2.4 15.9a3.2 3.2 0 1 0 4.5 4.5l5.6-5.6a6 6 0 0 0 7.5-7.5l-3.8 3.8-3.2-.9-.9-3.2z"/>'],
['angle','视角','界面与工具','角度 视角 angle view','<path d="M20 5 5 12l15 7"/><path d="M12.6 8.3a7.6 7.6 0 0 1 0 7.4"/>','<path d="M21 3.2 3 12l18 8.8v-4.2L9.4 12 21 7.4z"/>'],
['length','长度','界面与工具','长度 距离 length distance width','<path d="M3 12 8.5 6.5v11zM21 12 15.5 6.5v11zM8.5 12h7"/>','<path d="M3 12 8.5 6.5v11zM21 12 15.5 6.5v11z"/><rect x="8.5" y="10.8" width="7" height="2.4"/>'],
['height','高度','界面与工具','高度 height vertical','<path d="M12 3 6.5 8.5h11zM12 21 6.5 15.5h11zM12 8.5v7"/>','<path d="M12 3 6.5 8.5h11zM12 21 6.5 15.5h11z"/><rect x="10.8" y="8.5" width="2.4" height="7"/>'],
['drag-horizontal','左右拖动','操作','左右拖动 横向拖动 drag horizontal scrub','<path d="M3 12h18M7.5 7.5 3 12l4.5 4.5M16.5 7.5 21 12l-4.5 4.5"/>','<path d="M3 12h18M7.5 7.5 3 12l4.5 4.5M16.5 7.5 21 12l-4.5 4.5"/>'],
['drag-vertical','上下拖动','操作','上下拖动 纵向拖动 drag vertical scrub','<path d="M12 3v18M7.5 7.5 12 3l4.5 4.5M7.5 16.5 12 21l4.5-4.5"/>','<path d="M12 3v18M7.5 7.5 12 3l4.5 4.5M7.5 16.5 12 21l4.5-4.5"/>'],
['w','宽度 W','界面与工具','宽度 W width 尺寸','<text x="12" y="12">W</text>','<text x="12" y="12">W</text>'],
['h','高度 H','界面与工具','高度 H height 尺寸','<text x="12" y="12">H</text>','<text x="12" y="12">H</text>'],
['calculator','计算器','界面与工具','计算 calculator','<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01M9 19h.01M12 19h.01M15 19h.01"/>','<path fill-rule="evenodd" d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2.5 4v3h7V6zm.2 6.2h1.6v1.6H8.7zm3 0h1.6v1.6h-1.6zm3 0h1.6v1.6h-1.6zm-6 3.4h1.6v1.6H8.7zm3 0h1.6v1.6h-1.6zm3 0h1.6v1.6h-1.6zm-6 3.4h1.6v1.6H8.7zm3 0h1.6v1.6h-1.6zm3 0h1.6v1.6h-1.6z"/>'],
['text-size','字号','界面与工具','文字大小 font size','<path d="M3 19 9 5l6 14M5.2 14h7.6M15.5 19l3-7 3 7M16.8 16.5h3.4"/>','<path d="M9 3l6.5 18h-2.9l-1.2-3.4H6.6L5.4 21H2.5zm0 5.4L7.4 15h3.2zm9.5 4.6 3.7 8h-2.2l-.7-1.8h-3.6L15 21h-2.2z"/>'],
['bold','加粗','界面与工具','粗体 bold','<path d="M7 4h6a4 4 0 0 1 0 8H7zm0 8h7a4 4 0 0 1 0 8H7z"/>','<path fill-rule="evenodd" d="M5 2h8a5 5 0 0 1 3.4 8.6A5.5 5.5 0 0 1 14 22H5zm3 3v5h4.5a2.5 2.5 0 0 0 0-5zm0 8v6h5.5a3 3 0 0 0 0-6z"/>'],
['italic','斜体','界面与工具','斜体 italic','<path d="M10 4h9M5 20h9M15 4l-6 16"/>','<path d="M9 2h11v3h-4.6L10.6 19H14v3H3v-3h4.4L12.2 5H9z"/>'],
['underline','下划线','界面与工具','下划线 underline','<path d="M6 4v7a6 6 0 0 0 12 0V4M4 21h16"/>','<path d="M4 2h3v9a5 5 0 0 0 10 0V2h3v9a8 8 0 0 1-16 0zM3 20h18v2.4H3z"/>'],
['align-justify','两端对齐','界面与工具','对齐 justify','<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>','<rect x="3" y="4.8" width="18" height="2.4" rx="1.2"/><rect x="3" y="8.8" width="18" height="2.4" rx="1.2"/><rect x="3" y="12.8" width="18" height="2.4" rx="1.2"/><rect x="3" y="16.8" width="18" height="2.4" rx="1.2"/>'],
['list-ordered','有序列表','界面与工具','编号列表 ordered list','<path d="M10 6h10M10 12h10M10 18h10M4 5v3M3 8h2.5M3.2 11.2c.5-1 2.3-.8 2.3.5 0 1.2-2 1.4-2.5 2.8h2.8M3.4 16.8c.6-.9 2.2-.7 2.2.5 0 1-1.2 1.3-2.1.8.7.6 2.3.4 2.3 1.4 0 1.2-2 1.5-2.7.6"/>','<path d="M9 4.8h12v2.4H9zm0 6h12v2.4H9zm0 6h12v2.4H9zM3.4 4h2v6H3.4V6.6H2V4.8zM2.2 12.2c.7-1.4 4.2-1.2 4.2.8 0 1.5-2.2 1.9-3.1 2.7h3.3v1.9H1.8c.1-2.7 2.7-3.1 2.7-4.4 0-.8-1.4-.9-1.9-.2zM2.4 19c.8-1.2 4-1 4 .8 0 1-1.1 1.5-2 1.7 1 .2 2.1.8 2.1 1.9 0 1.9-3.7 2.2-4.8.6l1.4-1.2c.6.8 1.9.6 1.9-.2 0-.8-1.2-.9-2.1-.8l.3-1.7c.9.1 1.9-.1 1.9-.8 0-.7-1.2-.8-1.8-.1z"/>'],
['quote','引用','界面与工具','引号 quote','<path d="M5 17c-1.7 0-3-1.3-3-3V7h7v7c0 3.3-2.2 5.5-5 6M16 17c-1.7 0-3-1.3-3-3V7h7v7c0 3.3-2.2 5.5-5 6"/>','<path d="M2 7h8v7.5C10 18 7.8 20.4 4.5 21L4 18.6c1.6-.4 2.7-1.4 3-3H2zm12 0h8v7.5c0 3.5-2.2 5.9-5.5 6.5L16 18.6c1.6-.4 2.7-1.4 3-3h-5z"/>'],
['eraser','橡皮','操作','擦除 eraser','<path d="m7 20-3.5-3.5a2 2 0 0 1 0-2.8L13 4.2a2 2 0 0 1 2.8 0l4 4a2 2 0 0 1 0 2.8L13 17.8M7 20h13"/>','<path d="M13.4 2.6a2.4 2.4 0 0 1 3.4 0l4.6 4.6a2.4 2.4 0 0 1 0 3.4l-7.6 7.6H8.2l-5-5a2.4 2.4 0 0 1 0-3.4zM7 20h14v2.4H7z"/>'],
['paintbrush','画笔','操作','刷子 paint brush','<path d="m14.5 5.5 4 4L10 18H6v-4zM13 4l1.5-1.5a2.1 2.1 0 0 1 3 0l4 4a2.1 2.1 0 0 1 0 3L20 11M4 21c2.5 0 4-1 4.5-3L6 15.5C4.5 17 4 19 4 21z"/>','<path d="M21.4 3.6a2.3 2.3 0 0 0-3.3 0L13 8.7l3.3 3.3 5.1-5.1a2.3 2.3 0 0 0 0-3.3zM11.6 10.1 4 17.7V20h2.3l7.6-7.6zM2.6 22c3.2-.2 5.2-1.8 5.8-4.4l-2.8-2.8C3.4 16.4 2.7 19 2.6 22z"/>'],
['pipette','吸管','界面与工具','吸色 取色 pipette eyedropper color picker','<path d="m14.5 3.5 6 6M13 5l6 6-8.5 8.5H6V15zM4 20l2.5-.5L5 17z"/>','<path d="M15.8 2.2a2.3 2.3 0 0 1 3.2 0l2.8 2.8a2.3 2.3 0 0 1 0 3.2l-1.4 1.4-6-6zM12.6 5.4l6 6-8.2 8.2H5v-5.4zM2.5 21.5l1-3.5 2.5 2.5z"/>'],
['droplet','水滴','界面与工具','颜色 droplet','<path d="M12 3.5s6.5 7 6.5 11a6.5 6.5 0 0 1-13 0c0-4 6.5-11 6.5-11z"/>','<path d="M12 2s8 8.6 8 13a8 8 0 0 1-16 0c0-4.4 8-13 8-13z"/>'],
['contrast','对比度','界面与工具','明暗 contrast','<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z"/>','<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3v14a7 7 0 0 1 0-14z"/>'],
['scan','扫描','界面与工具','扫码 scan','<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>','<path d="M2 8V4a2 2 0 0 1 2-2h4v3H5v3zm14-6h4a2 2 0 0 1 2 2v4h-3V5h-3zM2 16h3v3h3v3H4a2 2 0 0 1-2-2zm17 0h3v4a2 2 0 0 1-2 2h-4v-3h3zm-17-5.2h20v2.4H2z"/>'],
['crosshair','准星','界面与工具','瞄准 crosshair focus','<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>','<path fill-rule="evenodd" d="M10.8 1h2.4v4.6a8.6 8.6 0 0 1 5.2 5.2H23v2.4h-4.6a8.6 8.6 0 0 1-5.2 5.2V23h-2.4v-4.6a8.6 8.6 0 0 1-5.2-5.2H1v-2.4h4.6a8.6 8.6 0 0 1 5.2-5.2zm1.2 6.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Z"/>'],
['aperture','光圈','界面与工具','镜头 aperture','<circle cx="12" cy="12" r="8.5"/><path d="m14.5 4 2.8 7M20.5 9.5l-7.5 2M17 20.5l-6-5M9.5 20l-2.8-7M3.5 14.5l7.5-2M7 3.5l6 5"/>','<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.4 3.2 2.5 6.3-4.6 1.2-2.7-2.3zm4.4 4.4-6.5 1.7-1.2 4.6 2.3 2.7zm-2.2 9-5.3-4.5-4.6 1.2-1.2 4.6zm-8.9 2.2-2.5-6.3 4.6-1.2 2.7 2.3zm-4.5-4.4 6.5-1.7 1.2-4.6-2.3-2.7zm2.2-9 5.3 4.5 4.6-1.2 1.2-4.6z"/>'],
['history','历史','操作','记录 history','<path d="M4.5 5.5A9 9 0 1 1 3.6 13M3.5 4v5h5M12 8v4.5l3 2"/>','<path d="M3.2 2.8 1 5l1.9 1.9A10 10 0 1 0 12 2c-2.9 0-5.5 1.2-7.4 3.2L2.8 3.4zM12 7v5.6l4.4 2.9 1.4-2-3.4-2.3V7z"/>'],
['rotate-cw','顺时针旋转','操作','旋转 rotate','<path d="M20 12a8 8 0 1 1-2.3-5.7M20.5 3.5v5h-5"/>','<path d="M21 1.5v7h-7l2.3-2.3A7.4 7.4 0 1 0 19.4 12H22a10 10 0 1 1-2.9-7.2z"/>'],
['flip-horizontal','水平翻转','操作','镜像 flip','<path d="M12 3v18M8 7 4.5 12 8 17V7zM16 7l3.5 5L16 17V7z"/>','<path d="M10.8 2h2.4v20h-2.4zM8 5.5 2 12l6 6.5zM16 5.5 22 12l-6 6.5z"/>'],
['log-out','退出','操作','登出 logout exit','<path d="M14 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7M10 12h10m-3.5-3.5L20 12l-3.5 3.5"/>','<path d="M13 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7v-3H6V6h7zm4.5 4.2L23 12l-5.5 4.8v-3.6H9v-2.4h8.5z"/>'],
['log-in','登录','操作','登入 login enter','<path d="M14 5h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3M3 12h11m-3.5-3.5L14 12l-3.5 3.5"/>','<path d="M11 3h7a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-7v-3h7V6h-7zM6.5 7.2 12 12l-5.5 4.8v-3.6H1v-2.4h5.5z"/>'],
['user-plus','添加用户','操作','新建用户 user plus','<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M18.5 5v6M15.5 8h6"/>','<path d="M10 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm7.2 3.2h2.6v3.3h3.2v2.6h-3.2v3.3h-2.6v-3.3H14V8.5h3.2zM10 14c4.4 0 8 3.6 8 8H2c0-4.4 3.6-8 8-8z"/>'],
['thumbs-down','踩','状态与反馈','不喜欢 dislike','<path d="M7 11v9H4v-9zM7 12.5 10.8 20h6.4a2 2 0 0 0 2-1.6l1-5.6a2 2 0 0 0-2-2.3H13l1-4.3A2.3 2.3 0 0 0 9.7 4L7 11"/>','<path d="M2 10h4.5v11H2zM8 11.6 11.8 21h6.6a3 3 0 0 0 2.9-2.3l1.1-6A3 3 0 0 0 19.5 9h-4.6l1-4.4A3.4 3.4 0 0 0 9.4 2.6z"/>'],
['terminal','终端','界面与工具','命令行 terminal','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>','<path fill-rule="evenodd" d="M3 3h18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2.6 5.4L10 12l-4.4 3.6 1.6 2L12.4 13v-2L7.2 6.4zm7.4 8.2h6v2.4h-6z"/>'],
['languages','语言','界面与工具','翻译 languages translate','<path d="M4 6h9M8.5 4v2c0 4-2.3 7.5-5 9.5M6 9c1.2 2.8 3.6 5.2 6.5 6.5M13.5 20l4.5-10 4.5 10M15 16.5h6"/>','<path d="M2 4h12v3H9.5v1.2c0 4.8-2.7 9-6.7 11.3L1.4 17C4.5 15.3 6.4 12.8 7 10H2V7h4.5V4zm16.2 6 4.3 10h-2.9l-1-2.6h-5.2l-1 2.6H9.5l4.3-10zm-2.4 3.4-1.6 3.9h3.2z"/>'],
['accessibility','无障碍','界面与工具','辅助 accessibility','<circle cx="12" cy="5" r="2"/><path d="M4 9.5c5.3 1 10.7 1 16 0M12 11v4l-3 6M12 15l3.5 2.5L17 21"/>','<circle cx="12" cy="4" r="2.6"/><path d="M2.5 8.2c6.3 1.2 12.7 1.2 19 0l-.6 2.8c-2.6.5-5.2.8-7.9.9v3.3l3.4 2.4 1.8 4-2.6 1.2-1.6-3.6-2-1.4-3.2 6.4-2.6-1.3 3.4-6.8v-4.2c-2.5-.1-5-.4-7.4-.9z"/>'],
['building','建筑','界面与工具','公司 building office','<path d="M6 21V4h9v17M15 9h4v12M3 21h18M9 8h3M9 12h3M9 16h3"/>','<path fill-rule="evenodd" d="M5 2h11v20H5zm11 6h5v14h-5zM2 20h20v2H2zM8 6h3v2.4H8zm0 4.5h3v2.4H8zm0 4.5h3v2.4H8z"/>']

];
const ICON_MAP=Object.fromEntries(ICONS.map(i=>[i[0],i]));
/* 汉字笔画基准：只参考「十」原粗细，不再加粗。
   Regular 400 约0.07em（1000网格70）；500/700/900 按「十」笔画
   随字重的比例约84/113/141。换算到24画布：笔画×24/1000。 */
const ICON_GLYPH_STROKES={400:70,500:84,700:113,900:141};
const ICON_WEIGHTS={400:1.68,500:2.02,700:2.71,900:3.38};
/* 线形图标的实心版（闭眼/拖动）：同路径以 700 档描边呈现，
   描边只从 ICON_WEIGHTS 取，不在注册表里写死数值。 */
const ICON_FILLED_LINE=new Set(['eye-off','drag-horizontal','drag-vertical']);
/* W/H 不设计字形：就是英文文字本身放进 24 图标框（用户定版）。
   W 与 H 本身字宽不同，放进同一个图标框后占位同宽、居中，
   输入框里换 W/H 时后面数字位置不动。字重走 400/500/700/900，
   实心版取 700；字号 19/24 使大写字母高约 13.5，与其它图标字面同高。 */
const ICON_LETTER=new Set(['w','h']);
function iconSVG(name,opts){
  if(typeof opts==='string') opts={style:opts};
  opts=opts||{};
  const item=ICON_MAP[name]; if(!item) return '';
  const style=opts.style==='filled'?'filled':'outline';
  const size=Math.max(16,Math.min(192,Math.round(+opts.size)||16)); /* 最小 em16，数值化防属性注入 */
  const cls=String(opts.class||'').replace(/[^a-zA-Z0-9 _-]/g,'');
  const weight=ICON_WEIGHTS[opts.weight]?+opts.weight:400;
  const canvas=item[6]||[24,24]; /* 窄字形自带画布：下拉半 EM 8×16（宽恒=高/2，16→8×16、24→12×24；字面宽=框宽87.5%同普通图标（含描边墨迹，16档墨迹7、左右内距0.5；中心线7加描边原溢出画布占满，用户2026-12-23指出，现按字重等比收缩中心线使含描边墨迹恒87.5%）；墨迹中心在画布中心下0.25单位光学居中（原上0.5，用户2026-12-23：重心下移））、步进 12×8（墨迹宽 10.5=12×87.5% 同字面率、左右内距各0.75、高6.125保原三角斜率；原墨迹宽6只有50%，用户2026-12-23指出宽只有6；三角重心偏向底边 h/6≈1.02 单位、两三角向中线聚拢，上三角上移/下三角下移各0.75 单位光学居中，重心残差约0.27 单位同下拉箭头0.25 规范，外侧内距0.1875 不溢画布，用户2026-12-23） */
  const letter=ICON_LETTER.has(name);
  let body=letter
    ? item[4].replace('<text ','<text text-anchor="middle" dominant-baseline="central"'
      +' font-family="system-ui,-apple-system,PingFang SC,Microsoft YaHei,sans-serif"'
      +' font-size="19" font-weight="'+(style==='filled'?700:weight)+'" ')
    : item[style==='filled'?5:4];
  /* 描边按画布高换算：显示高=size 时实际粗细=size/24×该档笔画，与方图标同粗 */
  const stroke=+(ICON_WEIGHTS[weight]*canvas[1]/24).toFixed(3);
  /* 窄下拉箭头：字面率按含描边墨迹算。中心线宽7/8画布再加描边会溢出占满，
     按字重等比收缩（保45°与光学中心8.25），墨迹宽恒=画布宽87.5%
     （8档7、12档10.5；实心版无描边本就是7，不收缩）。 */
  if(name==='chevron-down-narrow'&&style!=='filled'){
    const k=+((7-stroke)/7).toFixed(4);
    body='<g transform="translate(4 8.25) scale('+k+') translate(-4 -8.25)">'+body+'</g>';
  }
  /* 步进三角同理：实心墨迹宽10.5=12×87.5%；线框按字重等比收缩
     （绕各自墨迹中心：上三角6,3.25/下三角6,4.75，保光学外移0.75），
     含描边墨迹宽恒10.5，不溢出12画布。 */
  if((name==='stepper-up'||name==='stepper-down')&&style!=='filled'){
    const k=+((10.5-stroke)/10.5).toFixed(4),cy=name==='stepper-up'?3.25:4.75;
    body='<g transform="translate(6 '+cy+') scale('+k+') translate(-6 -'+cy+')">'+body+'</g>';
  }
  const paint=letter||(style==='filled'&&!ICON_FILLED_LINE.has(name))
    ? 'fill="currentColor" stroke="none"'
    : 'fill="none" stroke="currentColor" stroke-width="'
      +(style==='filled'?+(ICON_WEIGHTS[700]*canvas[1]/24).toFixed(3):stroke)
      +'" stroke-linecap="round" stroke-linejoin="round"';
  const w=+(size*canvas[0]/canvas[1]).toFixed(2);
  if(opts.standalone)
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+size
      +'" viewBox="0 0 '+canvas[0]+' '+canvas[1]+'" '+paint+'>'+body+'</svg>';
  return '<svg class="see-icon'+(cls?' '+cls:'')+'" data-icon-name="'+name+'" data-icon-size="'+size+'" data-icon-weight="'+weight
    +'" style="font-size:'+size+'px;width:'+w+'px;height:'+size+'px" viewBox="0 0 '+canvas[0]+' '+canvas[1]+'" '+paint
    +' aria-hidden="true" focusable="false">'+body+'</svg>';
}
/* 全部图标只经 iconSVG 调用（注册表唯一真源），描边只取 400/500/700/900 四档；
   窄字形（下拉/步进）也是注册表图标，自带窄画布，不再手写 SVG。 */
const ICON_DRAG = iconSVG('drag',{weight:400});
const ICON_UP   = iconSVG('stepper-up',{style:'filled'});
const ICON_DOWN = iconSVG('stepper-down',{style:'filled'});
const ICON_CHEV = iconSVG('chevron-down-narrow',{weight:400});
/* 视角语义图标（第一页定版，不可换成通用图标）：角的两边 + 弧 */
const ICON_ANGLE = iconSVG('angle',{size:24,weight:400});

function stepperHTML(){
  return '<span class="stepper">' +
    '<button type="button" class="up" aria-label="增加"><span class="ic">'+ICON_UP+'</span></button>' +
    '<button type="button" class="down" aria-label="减少"><span class="ic">'+ICON_DOWN+'</span></button></span>';
}
const escHTML=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pick=(v,list,fb)=>list.includes(v)?v:fb; /* 生成 HTML 的枚举参数白名单，防属性注入 */
/* EM 框文本：方块字（汉字/假名/谚文）逐字一个 .em-ch 1em×1em 方框；
   拉丁等非方块字不逐字母套方框，整词一个 .em-word 长框（高 1em、宽=自然宽度、
   自然字距）；空格自然宽、不占整 EM。框高由 CSS 1em 决定，宿主只给
   .em-text 设 font-size=真实字号。字间只一根 1px 竖线居中压字界
   （v4.15.86，CSS 网格线重合实现），不逐字双线。 */
function emTextHTML(text){
  const square=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
  const chars=[...String(text)];let html='',i=0;
  while(i<chars.length){
    const ch=chars[i];
    if(ch===' '){let j=i;while(j<chars.length&&chars[j]===' ')j++;
      html+='<span class="em-space">'+' '.repeat(j-i)+'</span>';i=j;}
    else if(square.test(ch)){html+='<span class="em-ch">'+escHTML(ch)+'</span>';i++;}
    else{let j=i;while(j<chars.length&&chars[j]!==' '&&!square.test(chars[j]))j++;
      html+='<span class="em-word">'+escHTML(chars.slice(i,j).join(''))+'</span>';i=j;}
  }
  return html;
}
/* EM 框字形居中校正（v4.15.60）：实测当前字体基线偏移，返回 em 单位平移量。
   现状基线=(1em+fontAsc-fontDesc)/2（hhea 度量，现代 CJK 约 .93em）；
   目标基线=框中心+(墨迹上伸-墨迹下伸)/2，使满格字墨迹中心与框中心重合
   （约 .88em）。用墨迹实测而非表意基线：字体栈回退时度量字体与字形
   字体可能不同，墨迹界始终是实际字形的。无墨迹界的浏览器兜底
   -.05em（现代 CJK 通用值）；结果钳制 [-.15,.1] 防异常字体。 */
const emShiftCache=new Map();
function emShift(fontFamily,fontWeight){
  const key=(fontWeight||400)+'|'+fontFamily;
  if(emShiftCache.has(key))return emShiftCache.get(key);
  let shift=-0.05;
  try{
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.font=(fontWeight||400)+' 100px '+fontFamily;
    const m=ctx.measureText('静夜思李白字国');
    if(m.actualBoundingBoxAscent&&m.fontBoundingBoxAscent){
      shift=(50+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
        -(100+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2)/100;
      shift=Math.max(-0.15,Math.min(0.1,shift));
    }
  }catch(_){}
  emShiftCache.set(key,shift);
  return shift;
}
/* 给 .em-text 容器写入 --em-shift（按其计算字体/字重）；纯拉丁文本
   不校正（拉丁字形本就坐在基线上，EM 框只是参照）。宿主动态换字体/
   文字后重调；init 自动处理页面已有 .em-text。
   含下伸字符（g/j/p/q/y/Q 及 ,;()[]{}_ 等墨迹探到基线下的）才加
   .has-descender 留 .25em 底部空间（v4.15.102）；无下伸不留，免得
   预留随字号放大、大字号行底部空白与字号成比例。 */
const EM_DESCENDER=/[gjpqyQ,;()\[\]{}_]/;
function emAlign(el){
  if(!el||!el.style||typeof el.style.setProperty!=='function')return;
  if(el.classList)el.classList.toggle('has-descender',EM_DESCENDER.test(el.textContent||''));
  if(!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(el.textContent||'')){
    el.style.removeProperty('--em-shift');return;
  }
  const cs=getComputedStyle(el);
  el.style.setProperty('--em-shift',emShift(cs.fontFamily,cs.fontWeight).toFixed(4)+'em');
}
/* 输入分类（本质逻辑匹配，不按外观猜）：先判数据（文本/数字/选项/常用值），
   再判单位（无/贴单位/可选/双选项），再判调法（图标拖/标签拖/步进/滑杆）。
   基础槽位只有
   [图标把手?] 输入 [步进?] [选项?]，旁侧常用值下拉在框外。
   默认基础型=无单位只调数字：number 无图标 / icon-number 带图标各一。
   无图标：text 纯输入 / number 数字步进 / plain-unit 带选项 /
   double 双选项 / preset 旁单列下拉选常用值；
   带图标同类：icon-text / icon-number / unit / icon-double / icon-preset。
   slider/firstpage/label-drag/wh-pair/margin/range 等常用形式
   都是基础槽位组合，不另起逻辑。 */
function fieldHTML(size, type, value, variant){
  size=pick(size,['small','medium','large'],'medium');
  type=pick(type,['text','icon-text','number','icon-number','percent','icon-percent','plain','icon','plain-unit','unit',
    'double','icon-double','preset','icon-preset','slider','firstpage'],'icon-number');
  value=escHTML(value);
  const vc = variant==='white' ? ' white' : variant==='white-shadow' ? ' white-shadow' : '';
  const drag = '<span class="drag" title="按住左右拖动调节" aria-hidden="true">'+ICON_DRAG+'</span>';
  if(type==='slider'){
    const pct=Math.min(100,Math.max(0,parseFloat(value)||0));
    return '<div class="field slider-type'+vc+'" data-size="'+size+'" data-type="slider">' +
    drag + '<input class="slider-val" aria-label="百分比数值" value="'+value+'">' +
    '<span class="slider-divider"></span>' +
    '<span class="slider-wrap"><input type="range" aria-label="百分比滑杆" class="slider" min="0" max="100" step="1" value="'+pct+'"></span></div>';}
  if(type==='firstpage') return '<div class="field firstpage'+vc+'" data-size="'+size+'" data-type="firstpage" data-unit-groups="[{"label":"分组一","options":["选项一","选项二"]},{"label":"分组二","options":["选项三"]}]">' +
    '<span class="drag" title="按住左右拖动调节" aria-hidden="true">'+ICON_ANGLE+'</span>' +
    '<input value="'+value+'" inputmode="decimal" aria-label="视角数值">' +
    stepperHTML() +
    '<button type="button" class="unit unit-box" aria-haspopup="listbox" aria-expanded="false" aria-label="选择选项"><span class="unit-label">选项一</span>'+ICON_CHEV+'</button></div>';
  const hasIcon=['icon-text','icon-number','icon-percent','icon','unit','icon-double','icon-preset'].includes(type);
  const baseType=type.replace(/^icon-/,'').replace(/^icon$/,'plain')
    .replace(/^unit$/,'plain-unit');
  /* 基础式=图标+数字：W/H 字母图标与 160% 拖拽图标同拖拽逻辑
     （同一 bindNumericDrag/dragSnap/Pointer Lock）；百分比是图标+数字的第三形式（纯数字 / 带选项 / 百分比贴数字）；
     有单位一类（% 毫米 px ′ 等）调用同一贴单位逻辑，只换 unit。 */
  if(baseType==='text')
    return '<div class="field'+(hasIcon?'':' no-icon')+vc+'" data-size="'+size+'" data-type="'+type+'">'
      +(hasIcon?'<span class="pre" aria-hidden="true">'+iconSVG('list',{weight:400})+'</span>':'')
      +'<input aria-label="文本" value="'+value+'"></div>';
  /* 带选项/双选项同尾段 输入|步进|选项；双选项再加前置选项槽位，
     两选项各自独立（前选类别、后选单位），不新增组合逻辑。 */
  const optionBtn='<button type="button" class="unit unit-box" aria-haspopup="listbox" aria-expanded="false" aria-label="选择单位"><span class="unit-label">%</span>'+ICON_CHEV+'</button>';
  const prefixOption=baseType==='double'
    ? '<select class="addon-select" aria-label="选择类别"><option>选项一</option><option>选项二</option></select>' : '';
  const tail=stepperHTML()+(['plain-unit','double'].includes(baseType)?optionBtn:'');
  const shownValue=(baseType==='percent'||type==='plain'||type==='icon')
    &&!String(value).includes('%')?value+'%':value;
  const inputHTML=(baseType==='percent'||type==='plain'||type==='icon')
    ? '<input class="adv-input" type="text" inputmode="decimal" data-attached-unit="%" min="0" max="300" step="1" aria-label="百分比数值" value="'+shownValue+'">'
    : '<input aria-label="数值" value="'+shownValue+'">';
  const inner='<div class="field'+(hasIcon?'':' no-icon')+vc+'" data-size="'+size+'" data-type="'+type+'">'
    +(hasIcon?drag:'')+prefixOption
    +inputHTML+tail+'</div>';
  if(baseType!=='preset')return inner;
  /* 旁单列下拉选常用值：框外独立钮+单列菜单，选中只把常用值填回
     输入框（不换单位、不改逻辑）；选项 value/desc 由宿主给。 */
  return '<div class="field-with-preset" data-size="'+size+'" data-presets="'
    +'[{&quot;value&quot;:&quot;50%&quot;,&quot;label&quot;:&quot;50%&quot;,&quot;desc&quot;:&quot;常用值&quot;},'
    +'{&quot;value&quot;:&quot;100%&quot;,&quot;label&quot;:&quot;100%&quot;,&quot;desc&quot;:&quot;默认值&quot;},'
    +'{&quot;value&quot;:&quot;160%&quot;,&quot;label&quot;:&quot;160%&quot;,&quot;desc&quot;:&quot;常用值&quot;}]">'
    +inner.replace('data-type="'+type+'"','data-type="'+(hasIcon?'icon':'plain')+'"')
    +'<button type="button" class="btn outline preset-btn" data-size="'+size
    +'" aria-haspopup="listbox" aria-expanded="false" aria-label="选择常用值">常用值'
    +ICON_CHEV+'</button></div>';
}

/* 标签位置包装：pos='top' 上标签 / 'left' 左标签，inner 为任意 field */
let labeledSeq=0;
function labeledHTML(size, pos, label, inner, opts){
  size=pick(size,['small','medium','large'],'medium');
  opts = opts || {};
  const seq=++labeledSeq, labId='see-lab-'+seq, helpId='see-help-'+seq;
  const req = opts.required ? '<span class="req" aria-hidden="true">*</span>' : '';
  const lock = opts.lock ? '<button type="button" class="lab-lock'+(opts.locked?' on':'')
    +'" aria-label="'+(opts.locked?'已锁定，点击解锁':'未锁定，点击锁定')+'" aria-pressed="'+!!opts.locked+'">'
    + iconSVG(opts.locked?'lock':'unlock',{weight:400}) + '</button>' : '';
  const help = opts.help ? '<div class="help'+(opts.error?' err':'')+'" id="'+helpId+'">'+escHTML(opts.help)+'</div>' : '';
  /* 标签与控件真关联：首个控件 aria-labelledby 指向标签，通用 aria-label 让位；
     帮助文字 aria-describedby，必填 aria-required。锁按钮在标签行内但不是标签元素，
     不会因点锁误聚焦控件。 */
  inner=String(inner);
  if(opts.locked){
    /* 锁定=不可用：整框 .disabled 灰字无反应，框内控件全部 disabled
       （含单位盒）；锁按钮在标签行、不在框内，仍可点解锁。 */
    inner=inner.replace('class="field','class="field disabled is-locked')
      .replace(/<(input|button|select|textarea)\b(?![^>]*\bdisabled\b)/g,'<$1 disabled');
  }
  inner=inner.replace(/<(input|button|select|textarea)\b([^>]*)>/,(m,tag,attrs)=>{
    attrs=attrs.replace(/\saria-label="[^"]*"/,'');
    return '<'+tag+attrs+' aria-labelledby="'+labId+'"'
      +(opts.help?' aria-describedby="'+helpId+'"':'')
      +(opts.required?' aria-required="true"':'')+'>';
  });
  return '<div class="labeled labeled-field'+(pos==='left'?' left':'')+(opts.lock?' has-lock':'')
    +'" data-size="'+size+'">'
    + '<span class="lab" id="'+labId+'"><span class="lab-text">'+req+escHTML(label)+'</span>'+lock+'</span>'
    + '<div style="flex:1;min-width:0">'+inner+help+'</div></div>';
}

/* ---------- 选择框：下拉组件（单选/带图标/可搜索/多选） ----------
   点开弹框选，不循环切换；选中项蓝色+对勾；不可选项灰色点不动；
   键盘：上下键打开并移动、回车/空格确认、Esc 关闭回焦点、Home/End 首尾；
   多选点选不关菜单，框内显示“已选 N 项”；可搜索在菜单顶部过滤。 */
const ICON_LIST = iconSVG('list',{weight:400});
let selectSeq=0;
function selectHTML(size, variant, kind, value, state){
  size=pick(size,['small','medium','large'],'medium');
  kind=pick(kind,['single','icon','search','multi'],'single');
  state=pick(state,['disabled','error','placeholder'],'');
  const vc = variant==='white' ? ' white' : variant==='white-shadow' ? ' white-shadow' : '';
  const st = state==='disabled' ? ' disabled' : state==='error' ? ' error'
    : state==='placeholder' ? ' placeholder' : '';
  const icon = kind==='icon' ? '<span class="select-icon">'+ICON_LIST+'</span>' : '';
  const menuId='see-select-menu-'+(++selectSeq);
  return '<div class="field select-field'+vc+st+(kind==='icon'?' has-icon':'')+'" data-size="'+size
    +'" data-type="select" data-kind="'+kind+'"'+(state?' data-state="'+state+'"':'')+'>'
    + '<button type="button" class="select-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="'+menuId+'"'
    + (state==='error' ? ' aria-invalid="true"' : '') + '>'
    + icon + '<span class="select-value">'+escHTML(value)+'</span>'
    + '<span class="chev">'+ICON_CHEV+'</span></button>'
    + '<div class="select-menu" id="'+menuId+'" role="listbox"'
    + (kind==='multi' ? ' aria-multiselectable="true"' : '') + '></div></div>';
}
function setupSelect(field,ctx){
  const kind = field.dataset.kind || 'single';
  const btn = field.querySelector('.select-btn');
  const valueEl = field.querySelector('.select-value');
  const menu = field.querySelector('.select-menu');
  if(menu) menu.dataset.size = field.dataset.size || 'medium'; /* 传送后承接档位变量：选项左距=--pad 红线 */
  const menuPortal = menu ? portalize(field,menu) : null;
  const options = kind==='icon' ? ['左对齐','居中','右对齐','两端对齐']
    : ['选项一','选项二','选项三','不可选'];
  const disabledIdx = options.length - 1;
  const selected = new Set();
  if(field.dataset.state !== 'placeholder'){
    if(kind==='multi'){ selected.add(0); selected.add(1); }
    else {
      const i = options.indexOf(valueEl.textContent.trim());
      selected.add(i >= 0 ? i : 0);
    }
  }
  let searchInput = null, emptyEl = null;
  if(kind==='search'){
    searchInput = document.createElement('input');
    searchInput.className = 'select-search';
    searchInput.placeholder = '搜索…';
    searchInput.setAttribute('aria-label','搜索选项');
    menu.appendChild(searchInput);
    emptyEl = document.createElement('div');
    emptyEl.className = 'select-empty';
    emptyEl.textContent = '无匹配选项';
    emptyEl.style.display = 'none';
    menu.appendChild(emptyEl);
  }
  const optBtns = options.map((label,i)=>{
    const b = document.createElement('div');
    b.className = 'select-option'+(i===disabledIdx?' disabled':'');
    b.setAttribute('role','option');
    b.setAttribute('tabindex','-1');
    if(i===disabledIdx) b.setAttribute('aria-disabled','true');
    b.dataset.label = label;
    b.disabled = i === disabledIdx; /* 内部标记，非原生属性 */
    b.innerHTML = (kind==='multi' ? '<span class="opt-box"></span>' : '')
      + '<span class="opt-label">'+label+'</span><span class="opt-check">'+iconSVG('check',{size:16,weight:700})+'</span>';
    menu.insertBefore(b, emptyEl);
    return b;
  });
  function update(){
    optBtns.forEach((b,i)=>{
      const on = selected.has(i);
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      const box = b.querySelector('.opt-box');
      if(box) box.innerHTML = on ? iconSVG('check',{size:16,weight:700}) : '';
    });
    if(kind==='multi'){
      valueEl.textContent = selected.size ? '已选 '+selected.size+' 项' : '请选择';
      field.classList.toggle('placeholder', selected.size === 0);
    } else if(selected.size){
      valueEl.textContent = options[[...selected][0]];
      field.classList.remove('placeholder');
    }
  }
  function close(){
    field.classList.remove('open');
    if(menu) menu.classList.remove('open');
    btn.setAttribute('aria-expanded','false');
  }
  function placeMenu(){
    /* 菜单 fixed + 传送到 body：祖先 overflow 不裁切、transform 不偏移，贴底翻上 */
    if(menuPortal) menuPortal.sync();
    const r=field.getBoundingClientRect();
    menu.style.width=r.width+'px';menu.style.left='0px';menu.style.top='0px';
    const mw=menu.offsetWidth||r.width, mh=menu.offsetHeight||0;
    menu.style.left=Math.max(4,Math.min(r.left,window.innerWidth-mw-4))+'px';
    let top=r.bottom+4;
    if(top+mh>window.innerHeight-4) top=Math.max(4,r.top-mh-4);
    menu.style.top=top+'px';
  }
  function open(focusIdx){
    document.querySelectorAll('.field.select-field.open').forEach(f=>{
      if(f !== field){
        f.classList.remove('open');
        const b = f.querySelector('.select-btn');
        if(b) b.setAttribute('aria-expanded','false');
      }
    });
    document.querySelectorAll('.select-menu.open').forEach(m=>{ if(m!==menu) m.classList.remove('open'); });
    field.classList.add('open');
    if(menu) menu.classList.add('open');
    btn.setAttribute('aria-expanded','true');
    placeMenu();
    if(searchInput){ searchInput.value=''; filter(''); searchInput.focus(); }
    else if(focusIdx !== undefined && optBtns[focusIdx] && !optBtns[focusIdx].disabled)
      optBtns[focusIdx].focus();
  }
  function filter(q){
    let visible = 0;
    optBtns.forEach(b=>{
      const show = b.dataset.label.includes(q);
      b.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    if(emptyEl) emptyEl.style.display = visible ? 'none' : '';
  }
  const visibleEnabled = ()=>optBtns.filter(b=>!b.disabled && b.style.display !== 'none');
  listen(ctx,btn,'click', e=>{
    if(field.classList.contains('disabled')||btn.disabled) return;
    e.stopPropagation();
    if(field.classList.contains('open')){ close(); if(e.detail>0) releaseFieldFocus(field); }
    else open();
  });
  listen(ctx,btn,'keydown', e=>{
    if(field.classList.contains('disabled')||btn.disabled) return;
    if(e.key==='ArrowDown' || e.key==='ArrowUp'){
      e.preventDefault();
      const cur = selected.size ? [...selected][0] : 0;
      open(cur);
    } else if(e.key==='Enter' || e.key===' '){
      e.preventDefault();
      field.classList.contains('open') ? close() : open();
    } else if(e.key==='Escape' && field.classList.contains('open')){
      e.preventDefault(); close();
    }
  });
  listen(ctx,menu,'click', e=>{
    if(field.classList.contains('disabled')||btn.disabled) return;
    e.stopPropagation();
    const b = e.target.closest('.select-option');
    if(!b || b.disabled) return;
    const i = optBtns.indexOf(b);
    if(kind==='multi'){
      selected.has(i) ? selected.delete(i) : selected.add(i);
      update(); /* 多选不关菜单 */
    } else {
      selected.clear(); selected.add(i);
      update(); close();
      if(e.detail>0) releaseFieldFocus(field); else btn.focus(); /* 鼠标选完退回 hover/default，键盘选完回按钮 */
    }
  });
  listen(ctx,menu,'keydown', e=>{
    const list = visibleEnabled();
    const idx = list.indexOf(document.activeElement);
    if(e.key==='ArrowDown' || e.key==='ArrowUp'){
      e.preventDefault();
      if(!list.length) return;
      const next = e.key==='ArrowDown'
        ? list[Math.min(list.length-1, idx+1)]
        : list[idx<0 ? list.length-1 : Math.max(0, idx-1)];
      next.focus();
    } else if(e.key==='Enter' || e.key===' '){
      const b=document.activeElement;
      if(b && optBtns.includes(b) && !b.disabled){ e.preventDefault(); b.click(); }
    } else if(e.key==='Home'){ e.preventDefault(); list[0] && list[0].focus(); }
    else if(e.key==='End'){ e.preventDefault(); list[list.length-1] && list[list.length-1].focus(); }
    else if(e.key==='Escape'){ e.preventDefault(); close(); btn.focus(); }
    else if(e.key==='Tab'){ close(); }
  });
  if(searchInput){
    listen(ctx,searchInput,'input', ()=>filter(searchInput.value.trim()));
    listen(ctx,searchInput,'click', e=>e.stopPropagation());
  }
  listen(ctx,document,'click', e=>{
    if(field.contains(e.target)||menu.contains(e.target)) return;
    if(field.classList.contains('open')) close();
    if(document.activeElement&&field.contains(document.activeElement)) releaseFieldFocus(field);
  });
  listen(ctx,window,'resize',()=>{ if(field.classList.contains('open')) close(); });
  listen(ctx,document,'scroll',e=>{ if(field.classList.contains('open')&&!menu.contains(e.target)) close(); },true);
  ctx.cleanups.push(()=>{ close();
    if(menuPortal) menuPortal();
    optBtns.forEach(b=>b.remove&&b.remove());
    if(searchInput&&searchInput.remove)searchInput.remove();
    if(emptyEl&&emptyEl.remove)emptyEl.remove(); });
  update();
}

/* ---------- 行为 ---------- */
const FONT_MM = 4.2; /* 段间距换算默认基准（演示字号 mm）；宿主可用
   data-font-mm 覆盖基准、data-px-per-mm 接当前设备实际像素（默认 CSS 96dpi） */
function parseNum(v){ const n = parseFloat(String(v).replace('%','')); return isNaN(n)?0:n; }
/* 步进先落到步长格点再逐格走：27.493 点上先到 28、点下先到 27，
   之后 29/26…，不再带着 .493 一直加减。已在格点上则直接走一格。
   step=0.1 时格点是十分位（13.35 上→13.4），细调不受影响。 */
function stepSnap(v,d,step){
  step=step>0?step:1;
  const q=v/step, r=Math.round(q);
  if(Math.abs(q-r)<1e-9) return (r+d)*step;
  return (d>0?Math.ceil(q):Math.floor(q))*step;
}
/* 拖动先落格点再滑动（v4.15.45，用户：385.899 先变 386 再左右滑，
   不带着小数一直走）：第一像素先按拖动方向落步长格点（同 stepSnap：385.899 右拖
   先到 386、左拖先到 385；步长 1→整数、
   0.1→十分位、0.001→千分位，同单位步进规则），之后每 1px 按
   步长等差走。图标拖/标签拖/通用线性拖同一规则。 */
function dragSnap(v,d,step){
  step=step>0?step:1;
  const q=v/step,r=Math.round(q);
  if(d===0||Math.abs(q-r)<1e-9)return Math.round((v+d*step)*1e9)/1e9;
  const grid=(d>0?Math.ceil(q):Math.floor(q))*step;
  return Math.round((grid+(d-(d>0?1:-1))*step)*1e9)/1e9;
}

/* ---------- 唯一输入组合逻辑（单核） ----------
   选组件先按逻辑匹配、再看外观：同一组合只按槽位与数据规则分工
   （前置把手/标签、输入、步进、单位/操作），数值解析/格式化/钳制/
   步进/拖动/单位菜单只留下面一套。`.field` 为唯一规范组合，
   `.addon` 仅旧宿主兼容别名；禁止再为某个页面复制一份输入逻辑。 */
function numericModel(input,opts){
  opts=opts||{};
  const attached=opts.attached||'',isRatio=!!opts.ratio;
  const attrNum=n=>parseFloat(input.getAttribute(n));
  const decimalsOf=v=>(String(v).split('.')[1]||'').length;
  const parse=opts.parse||(v=>{
    if(isRatio){const m=String(v).split(':');const a=parseFloat(m[0]),b=m.length>1?parseFloat(m[1]):1;
      return (isFinite(a)&&isFinite(b)&&b!==0)?a/b:NaN;}
    return parseFloat(v);});
  const trim=(v,dec)=>{let t=v.toFixed(Math.max(dec,isRatio?4:dec));
    if(t.includes('.'))t=t.replace(/0+$/,'').replace(/\.$/,'');return t;};
  const format=opts.format||((v,dec)=>isRatio?trim(v,dec)+':1'
    :attached?trim(v,dec)+attached:(dec?v.toFixed(dec):String(Math.round(v))));
  const clamp=opts.clamp||(v=>{
    const min=attrNum('min'),max=attrNum('max');
    if(isFinite(min))v=Math.max(min,v);
    if(isFinite(max))v=Math.min(max,v);
    return v;});
  const stepOf=opts.stepOf||(()=>attrNum('step')>0?attrNum('step'):1);
  const emit=()=>{input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));};
  const setValue=(v,o)=>{
    o=o||{};v=clamp(v);
    if(opts.show)return opts.show(v,o);
    const dec=o.decimals!=null?o.decimals:decimalsOf(stepOf());
    input.value=format(v,dec);
    if(o.emit!==false)emit();
    return v;};
  const stepBy=(dir,e,o)=>{
    o=o||{};
    if(input.disabled||input.readOnly||(opts.disabled&&opts.disabled()))return;
    const step=o.step>0?o.step:stepOf();
    const v=setValue(stepSnap(parse(input.value)||0,dir,step),
      {...o,decimals:o.decimals!=null?o.decimals:decimalsOf(step)});
    if(e&&e.detail>0&&o.release!==false)releaseFieldFocus(opts.field||input);
    return v;};
  const normalize=()=>{
    if((!attached&&!isRatio)||input.disabled||input.readOnly)return;
    const v=parse(input.value);if(!isFinite(v))return;
    const nv=format(v,decimalsOf(stepOf()));
    if(nv!==input.value){input.value=nv;emit();}};
  return {input,attached,isRatio,attrNum,decimalsOf,parse,format,clamp,stepOf,emit,setValue,stepBy,normalize};
}
function bindStepper(field,ctx,model,opts){
  opts=opts||{};
  let stepper=field.querySelector('.stepper');
  if(!stepper&&opts.create){
    model.input.insertAdjacentHTML('afterend',stepperHTML());
    stepper=field.querySelector('.stepper');
    ctx.cleanups.push(()=>{stepper.remove&&stepper.remove();});
  }
  if(!stepper)return null;
  const up=stepper.querySelector('.up'),down=stepper.querySelector('.down');
  if(up)listen(ctx,up,'click',e=>model.stepBy(1,e,opts.stepOptions&&opts.stepOptions(1,e)));
  if(down)listen(ctx,down,'click',e=>model.stepBy(-1,e,opts.stepOptions&&opts.stepOptions(-1,e)));
  return stepper;
}
function bindNumericDrag(field,ctx,model,handle,opts){
  opts=opts||{};
  if(!handle||handle.dataset.seeDrag)return;
  handle.dataset.seeDrag='1';
  ctx.cleanups.push(()=>{delete handle.dataset.seeDrag;});
  const dragStepOf=opts.dragStepOf||model.stepOf;
  setupIconDrag(field,model.input,handle,ctx,nv=>{
    const step=dragStepOf();
    model.setValue(nv,{decimals:model.decimalsOf(step)});
  },dragStepOf);
  if(opts.beforeDrag)listen(ctx,handle,'pointerdown',opts.beforeDrag,true);
}
/* 单位菜单只留一套：分组/键盘/传送/定位/关闭/焦点回收全在此；
   调用方只给当前值与选中后的换算回调，不复制菜单逻辑。 */
function setupUnitMenu(field,ctx,opts){
  const button=opts.button,input=opts.input;
  if(!button||button.dataset.seeUnit)return null;
  const groups=(opts.groups||[]).map(g=>({label:g.label,options:g.options.map(o=>
    typeof o==='string'?{value:o,label:o,face:o}
      :{...o,value:String(o.value),label:String(o.label||o.value),face:String(o.face||o.label||o.value)})}));
  if(!groups.length||groups.some(g=>!g.options.length))return null;
  button.dataset.seeUnit='1';
  if(!button.querySelector('svg'))button.insertAdjacentHTML('beforeend',ICON_CHEV);
  const menu=document.createElement('div');
  menu.className='unit-menu';menu.id='see-unit-menu-'+(++selectSeq);
  menu.dataset.size=field.dataset.size||'medium'; /* 选项左距=--pad 红线 */
  menu.setAttribute('role','listbox');
  menu.setAttribute('aria-label',opts.ariaLabel||button.getAttribute('aria-label')||'选择单位');
  button.setAttribute('aria-haspopup','listbox');
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-controls',menu.id);
  menu.innerHTML=groups.map(g=>'<div class="unit-menu-group"'
    +(g.label?' role="group" aria-label="'+escHTML(g.label)+'"':'')+'>'
    +(g.label?'<div class="unit-menu-heading" aria-hidden="true">'+escHTML(g.label)+'</div>':'')
    +g.options.map(o=>'<div role="option" tabindex="-1" data-unit="'+escHTML(o.value)
      +'" data-face="'+escHTML(o.face)+'">'+escHTML(o.label)+'</div>').join('')+'</div>').join('');
  field.appendChild(menu);menu._seeOwner=button;
  const menuPortal=portalize(field,menu);
  const flat=groups.flatMap(g=>g.options);
  const disabled=()=>field.classList.contains('disabled')||button.disabled||(input&&input.disabled);
  const close=()=>{menu.classList.remove('open');button.setAttribute('aria-expanded','false');};
  const markOn=()=>menu.querySelectorAll('[data-unit]').forEach(b=>{
    const on=b.dataset.unit===String(opts.current());
    b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
  const place=()=>{menuPortal.sync();const r=field.getBoundingClientRect();
    menu.style.left='0px';menu.style.top='0px';
    const mw=menu.offsetWidth||88,mh=menu.offsetHeight||0;
    menu.style.left=Math.max(4,Math.min(r.right-mw,window.innerWidth-mw-4))+'px';
    let top=r.bottom+4;if(top+mh>window.innerHeight-4)top=Math.max(4,r.top-mh-4);
    menu.style.top=top+'px';};
  const open=()=>{markOn();menu.classList.add('open');
    button.setAttribute('aria-expanded','true');place();};
  ctx.cleanups.push(()=>{menuPortal();menu.remove&&menu.remove();
    button.setAttribute('aria-expanded','false');delete button.dataset.seeUnit;});
  listen(ctx,button,'click',e=>{
    if(disabled())return;e.stopPropagation();
    document.querySelectorAll('.unit-menu.open').forEach(m=>{
      if(m!==menu){m.classList.remove('open');
        if(m._seeOwner)m._seeOwner.setAttribute('aria-expanded','false');}});
    if(menu.classList.contains('open')){close();if(e.detail>0)releaseFieldFocus(field);}
    else open();});
  listen(ctx,menu,'click',e=>{
    if(disabled())return;
    const b=e.target.closest('[data-unit]');if(!b)return;e.stopPropagation();
    const next=flat.find(o=>o.value===b.dataset.unit);
    close();
    if(next)opts.onSelect(next,e);
    if(e.detail>0)releaseFieldFocus(field);else button.focus();});
  listen(ctx,button,'keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();
      const c=menu.querySelector('[data-unit].on')||menu.querySelector('[data-unit]');c&&c.focus();}
    else if(e.key==='Escape'&&menu.classList.contains('open')){e.preventDefault();e.stopPropagation();close();}});
  listen(ctx,menu,'keydown',e=>{
    const list=[...menu.querySelectorAll('[data-unit]')],i=list.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
      const n=e.key==='ArrowDown'?list[Math.min(list.length-1,i+1)]:list[Math.max(0,i-1)];n&&n.focus();}
    else if(e.key==='Enter'||e.key===' '){const b=document.activeElement;
      if(b&&b.dataset&&b.dataset.unit){e.preventDefault();b.click();}}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();button.focus();}
    else if(e.key==='Tab')close();});
  listen(ctx,document,'click',e=>{
    if(field.contains(e.target)||menu.contains(e.target))return;
    if(menu.classList.contains('open'))close();
    if(opts.releaseOnOutside&&document.activeElement&&field.contains(document.activeElement))
      releaseFieldFocus(field);});
  listen(ctx,document,'keydown',e=>{
    if(e.key==='Escape'&&menu.classList.contains('open'))close();});
  listen(ctx,window,'resize',()=>{if(menu.classList.contains('open'))close();});
  listen(ctx,document,'scroll',e=>{
    if(menu.classList.contains('open')&&!menu.contains(e.target))close();},true);
  markOn();
  return {menu,close,open,markOn};
}
function parseUnitGroups(raw){
  try{const g=JSON.parse(raw||'null');
    if(Array.isArray(g)&&g.length&&g.every(x=>x&&typeof x.label==='string'
      &&Array.isArray(x.options)&&x.options.length))return g;
  }catch(_){}
  return null;
}

/* 初始化：核心脚本可能先于宿主/演示生成字段运行，故不能在脚本执行时
   直接 querySelectorAll 绑定（那样后生成的字段拖动/步进/下拉全是死的）。
   改为：DOM 就绪后自动 init 一次；动态新增字段宿主调用 SeeUI.init(root)。
   幂等：已绑字段跳过，重复 init 不会双绑。 */

/* 时间选择（自有面板）：原生 type=time 的弹窗在浏览器内部，选中项的
   黑色焦点框页面样式改不到（用户截图指出），故不用原生弹窗。
   时/分两列，选中蓝底白字、无黑框；可直接输入 HH:MM，失焦规范化。 */
function setupTimePicker(field,ctx){
  const input=field.querySelector('input');
  const toggle=field.querySelector('.time-toggle');
  if(!input||!toggle) return;
  const pad=n=>String(n).padStart(2,'0');
  const parse=v=>{const m=/^(\d{1,2}):(\d{1,2})$/.exec(String(v||'').trim());
    if(!m) return null;
    const h=+m[1],min=+m[2];
    return (h<=23&&min<=59)?[h,min]:null;};
  let cur=parse(input.value)||[9,30];
  input.value=pad(cur[0])+':'+pad(cur[1]);
  const panel=document.createElement('div');
  panel.className='time-panel';panel.id='see-time-panel-'+(++selectSeq);panel.setAttribute('role','dialog');
  input.setAttribute('aria-haspopup','dialog');input.setAttribute('aria-controls',panel.id);
  toggle.setAttribute('aria-haspopup','dialog');toggle.setAttribute('aria-controls',panel.id);
  panel.setAttribute('aria-label','选择时间');
  const cols=[0,1].map(part=>{
    const col=document.createElement('div');col.className='time-col';
    col.setAttribute('role','listbox');
    col.setAttribute('aria-label',part?'分钟':'小时');
    const max=part?59:23;
    for(let n=0;n<=max;n++){
      const b=document.createElement('button');
      b.type='button';b.className='time-option';b.textContent=pad(n);
      b.dataset.part=String(part);b.dataset.value=String(n);
      b.setAttribute('role','option');
      col.appendChild(b);
    }
    panel.appendChild(col);return col;
  });
  field.appendChild(panel);
  const panelPortal=portalize(field,panel);
  const opts=[...panel.querySelectorAll('.time-option')];
  const sync=()=>{
    input.value=pad(cur[0])+':'+pad(cur[1]);
    opts.forEach(b=>{
      const on=+b.dataset.value===cur[+b.dataset.part];
      b.classList.toggle('on',on);
      b.setAttribute('aria-selected',on?'true':'false');
    });
  };
  const setExpanded=v=>{
    input.setAttribute('aria-expanded',v?'true':'false');
    toggle.setAttribute('aria-expanded',v?'true':'false');
  };
  const place=()=>{
    panelPortal.sync();
    panel.dataset.size=field.dataset.size||'medium';
    const r=field.getBoundingClientRect();
    const ph=panel.offsetHeight||260,pw=panel.offsetWidth||128;
    let top=r.bottom+6;
    if(top+ph>window.innerHeight-8&&r.top-ph-6>=8) top=r.top-ph-6;
    panel.style.left=Math.max(8,Math.min(r.left,window.innerWidth-pw-8))+'px';
    panel.style.top=top+'px';
  };
  const isOpen=()=>panel.classList.contains('open');
  const close=()=>{panel.classList.remove('open');field.classList.remove('open');setExpanded(false);};
  const open=focusPart=>{
    if(field.classList.contains('disabled')||input.disabled||toggle.disabled) return;
    const v=parse(input.value); if(v) cur=v;
    sync();panel.classList.add('open');field.classList.add('open');setExpanded(true);place();
    cols.forEach((col,part)=>{
      const on=col.querySelector('.time-option.on');
      if(on) col.scrollTop=Math.max(0,on.offsetTop-col.clientHeight/2+on.offsetHeight/2);
    });
    if(focusPart!=null){
      const on=cols[focusPart].querySelector('.time-option.on');
      if(on) on.focus();
    }
  };
  sync();
  listen(ctx,toggle,'click',()=>{ isOpen()?close():open(); });
  listen(ctx,input,'click',()=>{ if(!isOpen()) open(); });
  listen(ctx,input,'keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();open(0);}
    else if(e.key==='Enter'){const v=parse(input.value);if(v)cur=v;sync();close();input.blur();}
    else if(e.key==='Escape'&&isOpen()){e.preventDefault();close();}
  });
  listen(ctx,input,'blur',()=>{const v=parse(input.value);if(v)cur=v;sync();});
  listen(ctx,panel,'click',e=>{
    const b=e.target.closest&&e.target.closest('.time-option');if(!b) return;
    cur[+b.dataset.part]=+b.dataset.value;sync();
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  listen(ctx,panel,'keydown',e=>{
    const b=e.target.closest&&e.target.closest('.time-option');if(!b) return;
    const part=+b.dataset.part,val=+b.dataset.value,max=part?59:23;
    const focusOpt=(p,v)=>{const t=cols[p].querySelector('[data-value="'+v+'"]');if(t)t.focus();};
    if(e.key==='ArrowDown'){e.preventDefault();focusOpt(part,Math.min(max,val+1));}
    else if(e.key==='ArrowUp'){e.preventDefault();focusOpt(part,Math.max(0,val-1));}
    else if(e.key==='ArrowRight'){e.preventDefault();focusOpt(1,cur[1]);}
    else if(e.key==='ArrowLeft'){e.preventDefault();focusOpt(0,cur[0]);}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click();}
    else if(e.key==='Escape'){e.preventDefault();close();input.focus();}
    else if(e.key==='Tab'){close();}
  });
  listen(ctx,document,'click',e=>{
    if(isOpen()&&!field.contains(e.target)&&!panel.contains(e.target)) close();
  });
  listen(ctx,window,'resize',()=>{ if(isOpen()) close(); });
  listen(ctx,document,'scroll',e=>{
    if(isOpen()&&!panel.contains(e.target)) close();
  },true);
  ctx.cleanups.push(()=>{close();panelPortal();panel.remove&&panel.remove();});
}


/* 颜色选择器（Figma 式）：SV 方块 + 色相/透明度条 + 吸管 +
   HSB/RGB/HSL/HEX 四格式 + 本页预设色。状态以 HSVA 为唯一真源，
   触发框 HEX 与透明度、面板各格式都由它派生，不各存一份。
   宿主标记：.field.color-field[data-color-picker] 内含色块按钮 +
   .color-hex 输入 + .color-alpha 输入；缺件时 init 自动补齐。 */
const colorClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function hsvToRgb(h,s,v){h=((h%360)+360)%360;s=colorClamp(s,0,100)/100;v=colorClamp(v,0,100)/100;
  const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
  const t=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return t.map(n=>Math.round((n+m)*255));}
function rgbToHsv(r,g,b){r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  let h=0; if(d){h=mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);}
  return [((h%360)+360)%360,mx?d/mx*100:0,mx*100];}
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
  let h=0; if(d){h=mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);}
  return [((h%360)+360)%360,d?d/(1-Math.abs(2*l-1))*100:0,l*100];}
function hslToRgb(h,s,l){h=((h%360)+360)%360;s=colorClamp(s,0,100)/100;l=colorClamp(l,0,100)/100;
  const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  const t=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return t.map(n=>Math.round((n+m)*255));}
function rgbToHex(r,g,b){return '#'+[r,g,b].map(n=>colorClamp(Math.round(n),0,255)
  .toString(16).padStart(2,'0')).join('').toUpperCase();}
function parseColor(v){
  v=String(v||'').trim();
  let m=/^#?([0-9a-f]{3,8})$/i.exec(v);
  if(m&&[3,4,6,8].includes(m[1].length)){
    let s=m[1]; if(s.length<6)s=[...s].map(c=>c+c).join('');
    const r=parseInt(s.slice(0,2),16),g=parseInt(s.slice(2,4),16),b=parseInt(s.slice(4,6),16);
    const a=s.length===8?parseInt(s.slice(6,8),16)/255*100:100;
    const[h,sv,val]=rgbToHsv(r,g,b); return{h,s:sv,v:val,a};}
  m=/^rgba?\(([^)]+)\)$/i.exec(v);
  if(m){const p=m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if(p.length>=3&&p.slice(0,3).every(n=>isFinite(n))){
      const[h,s,val]=rgbToHsv(...p.slice(0,3).map(n=>colorClamp(n,0,255)));
      return{h,s,v:val,a:p.length>3?colorClamp(p[3]<=1?p[3]*100:p[3],0,100):100};}}
  m=/^hsla?\(([^)]+)\)$/i.exec(v);
  if(m){const p=m[1].replace(/%/g,'').split(/[\s,/]+/).filter(Boolean).map(Number);
    if(p.length>=3&&p.slice(0,3).every(n=>isFinite(n))){
      const[h,s,val]=rgbToHsv(...hslToRgb(p[0],p[1],p[2]));
      return{h,s,v:val,a:p.length>3?colorClamp(p[3]<=1?p[3]*100:p[3],0,100):100};}}
  return null;
}
function setupColorPicker(field,ctx){
  let trigger=field.querySelector('.color-trigger');
  let hexInput=field.querySelector('.color-hex');
  let alphaInput=field.querySelector('.color-alpha');
  if(!trigger){trigger=document.createElement('button');trigger.type='button';
    trigger.className='color-trigger';trigger.innerHTML='<span class="color-chip"><i></i></span>';
    field.insertBefore(trigger,field.firstChild);}
  if(!hexInput){hexInput=document.createElement('input');hexInput.className='color-hex';field.appendChild(hexInput);}
  if(!alphaInput){const w=document.createElement('span');w.className='color-alpha-wrap';
    w.innerHTML='<input class="color-alpha" inputmode="numeric" aria-label="透明度"><span aria-hidden="true">%</span>';
    field.appendChild(w);alphaInput=w.querySelector('.color-alpha');}
  const chip=trigger.querySelector('.color-chip i')||trigger;
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-expanded','false');
  if(!trigger.getAttribute('aria-label'))trigger.setAttribute('aria-label','选择颜色');
  hexInput.setAttribute('aria-label',hexInput.getAttribute('aria-label')||'颜色十六进制值');
  hexInput.setAttribute('autocomplete','off');hexInput.setAttribute('spellcheck','false');
  let cur=parseColor(field.dataset.value||hexInput.value)||{h:222,s:84,v:58,a:100};
  if(field.dataset.alpha!=null&&isFinite(+field.dataset.alpha))cur.a=colorClamp(+field.dataset.alpha,0,100);
  let mode=field.dataset.format||'HSB'; if(!['HSB','RGB','HSL','HEX'].includes(mode))mode='HSB';
  const presets=(field.dataset.presets?field.dataset.presets.split(',')
    :['#F24E1E','#FF7262','#A259FF','#1ABCFE','#0FA968','#1257F5','#111827','#FFFFFF','#D9D9D9','transparent'])
    .map(x=>x.trim()).filter(Boolean);
  const panel=document.createElement('div');
  panel.className='color-panel';panel.id='see-color-panel-'+(++selectSeq);panel.setAttribute('role','dialog');panel.setAttribute('aria-label','颜色选择');
  trigger.setAttribute('aria-controls',panel.id);
  panel.innerHTML=
    '<div class="color-sv" tabindex="0" role="slider" aria-label="饱和度与明度" aria-valuemin="0" aria-valuemax="100">'
    +'<span class="color-thumb"></span></div>'
    +'<div class="color-sliders"><button type="button" class="color-eyedropper" aria-label="吸管取色" title="吸管取色">'
    +iconSVG('pipette',{size:20,weight:400})+'</button><div class="color-bars">'
    +'<div class="color-bar hue" tabindex="0" role="slider" aria-label="色相" aria-valuemin="0" aria-valuemax="360"><span class="color-thumb"></span></div>'
    +'<div class="color-bar alpha" tabindex="0" role="slider" aria-label="透明度" aria-valuemin="0" aria-valuemax="100"><i></i><span class="color-thumb"></span></div>'
    +'</div></div>'
    +'<div class="color-values"><select class="color-format" aria-label="颜色格式">'
    +['HSB','RGB','HSL','HEX'].map(x=>'<option'+(x===mode?' selected':'')+'>'+x+'</option>').join('')
    +'</select><div class="color-fields"></div></div>'
    +'<div class="color-presets"><div class="color-presets-head"><span>本页颜色</span>'
    +'<button type="button" class="color-copy">复制</button></div><div class="color-preset-row"></div></div>';
  field.appendChild(panel);
  const panelPortal=portalize(field,panel);
  const sv=panel.querySelector('.color-sv'),svThumb=sv.querySelector('.color-thumb');
  const hueBar=panel.querySelector('.color-bar.hue'),hueThumb=hueBar.querySelector('.color-thumb');
  const alphaBar=panel.querySelector('.color-bar.alpha'),alphaFill=alphaBar.querySelector('i'),alphaThumb=alphaBar.querySelector('.color-thumb');
  const formatSel=panel.querySelector('.color-format'),fieldsBox=panel.querySelector('.color-fields');
  const presetRow=panel.querySelector('.color-preset-row');
  const eyedropperBtn=panel.querySelector('.color-eyedropper');
  if(!window.EyeDropper){eyedropperBtn.disabled=true;eyedropperBtn.title='当前浏览器不支持吸管取色';}
  const rgb=()=>hsvToRgb(cur.h,cur.s,cur.v);
  const hex=()=>rgbToHex(...rgb());
  const rgba=()=>{const[r,g,b]=rgb();return 'rgba('+r+', '+g+', '+b+', '+(Math.round(cur.a)/100)+')';};
  const emit=()=>{hexInput.dispatchEvent(new Event('input',{bubbles:true}));
    hexInput.dispatchEvent(new Event('change',{bubbles:true}));};
  let builtMode=null;
  function buildFields(){
    const[r,g,b]=rgb(),hsl=rgbToHsl(r,g,b);
    const vals=mode==='HSB'?[Math.round(cur.h),Math.round(cur.s),Math.round(cur.v)]
      :mode==='RGB'?[r,g,b]:mode==='HSL'?hsl.map(Math.round):[hex().slice(1)];
    const labels=mode==='HSB'?['色相','饱和度','明度']:mode==='RGB'?['红','绿','蓝']
      :mode==='HSL'?['色相','饱和度','亮度']:['十六进制'];
    /* 同格式只更新值不重建节点：拖动每帧 sync，重建会累积监听与丢焦点 */
    if(builtMode===mode&&fieldsBox.querySelectorAll('input').length===vals.length+1){
      fieldsBox.querySelectorAll('input').forEach((inp,i)=>{
        if(document.activeElement!==inp)inp.value=i<vals.length?vals[i]:Math.round(cur.a);});
      return;}
    builtMode=mode;
    fieldsBox.innerHTML=vals.map((v,i)=>'<input data-part="'+i+'" value="'+v+'" aria-label="'+labels[i]
      +'" autocomplete="off" spellcheck="false">').join('')
      +'<input data-part="a" value="'+Math.round(cur.a)+'" aria-label="透明度" inputmode="numeric">'
      +'<span class="color-pct" aria-hidden="true">%</span>';
    fieldsBox.querySelectorAll('input').forEach(inp=>{
      listen(ctx,inp,'input',()=>{
        if(inp.dataset.part==='a'){const n=parseFloat(inp.value);
          if(isFinite(n)){cur.a=colorClamp(n,0,100);sync('panel');emit();}return;}
        const parts=[...fieldsBox.querySelectorAll('input:not([data-part="a"])')].map(x=>x.value.trim());
        if(mode==='HEX'){const p=parseColor(parts[0]);
          if(p){const a=cur.a;cur=p;cur.a=a;sync('panel');emit();}return;}
        const nums=parts.map(Number); if(!nums.every(isFinite))return;
        if(mode==='HSB')cur={h:((nums[0]%360)+360)%360,s:colorClamp(nums[1],0,100),v:colorClamp(nums[2],0,100),a:cur.a};
        else if(mode==='RGB'){const[h,s,v]=rgbToHsv(...nums.map(n=>colorClamp(n,0,255)));cur={h,s,v,a:cur.a};}
        else{const[h,s,v]=rgbToHsv(...hslToRgb(nums[0],nums[1],nums[2]));cur={h,s,v,a:cur.a};}
        sync('panel');emit();
      });
      listen(ctx,inp,'blur',()=>sync());
      listen(ctx,inp,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();sync();inp.blur();}
        else if(e.key==='Escape'){e.preventDefault();close();trigger.focus();}});
    });
  }
  function buildPresets(){
    presetRow.innerHTML='';
    presets.forEach(p=>{
      const parsed=p==='transparent'?{h:0,s:0,v:100,a:0}:parseColor(p); if(!parsed)return;
      const[r,g,b]=hsvToRgb(parsed.h,parsed.s,parsed.v);
      const btn=document.createElement('button');btn.type='button';btn.className='color-preset';
      btn.dataset.value=p;btn.setAttribute('aria-label','预设颜色 '+p);btn.title=p;
      btn.innerHTML='<i style="background:rgba('+r+','+g+','+b+','+(parsed.a/100)+')"></i>';
      listen(ctx,btn,'click',()=>{if(field.classList.contains('disabled'))return;cur={...parsed};sync();emit();});
      presetRow.appendChild(btn);
    });
  }
  function sync(source){
    const[r,g,b]=rgb(),hx=hex();
    field.dataset.value=hx;field.dataset.alpha=String(Math.round(cur.a));
    chip.style.background='rgba('+r+','+g+','+b+','+(cur.a/100)+')';
    if(source!=='hex')hexInput.value=hx;
    if(source!=='alpha')alphaInput.value=String(Math.round(cur.a));
    sv.style.setProperty('--hue-color','hsl('+Math.round(cur.h)+',100%,50%)');
    svThumb.style.left=cur.s+'%';svThumb.style.top=(100-cur.v)+'%';
    svThumb.style.background=hx;
    sv.setAttribute('aria-valuenow',String(Math.round(cur.s)));
    sv.setAttribute('aria-valuetext','饱和度 '+Math.round(cur.s)+'%，明度 '+Math.round(cur.v)+'%');
    hueThumb.style.left=(cur.h/360*100)+'%';hueThumb.style.background='hsl('+Math.round(cur.h)+',100%,50%)';
    hueBar.setAttribute('aria-valuenow',String(Math.round(cur.h)));
    hueBar.setAttribute('aria-valuetext','色相 '+Math.round(cur.h)+' 度');
    alphaFill.style.background='linear-gradient(to right,rgba('+r+','+g+','+b+',0),rgb('+r+','+g+','+b+'))';
    alphaThumb.style.left=cur.a+'%';alphaThumb.style.background=hx;
    alphaBar.setAttribute('aria-valuenow',String(Math.round(cur.a)));
    alphaBar.setAttribute('aria-valuetext','透明度 '+Math.round(cur.a)+'%');
    if(source!=='panel')buildFields();
    presetRow.querySelectorAll('.color-preset').forEach(btn=>{
      const p=btn.dataset.value==='transparent'?{a:0}:parseColor(btn.dataset.value);
      const on=p&&Math.round(p.a)===Math.round(cur.a)
        &&(p.a===0||rgbToHex(...hsvToRgb(p.h,p.s,p.v))===hx);
      btn.classList.toggle('on',!!on);btn.setAttribute('aria-pressed',on?'true':'false');});
  }
  const place=()=>{
    panelPortal.sync();
    panel.dataset.size=field.dataset.size||'medium';
    const r=field.getBoundingClientRect(),pw=panel.offsetWidth||264,ph=panel.offsetHeight||430;
    let top=r.bottom+8;
    if(top+ph>window.innerHeight-8&&r.top-ph-8>=8)top=r.top-ph-8;
    panel.style.left=Math.max(8,Math.min(r.left,window.innerWidth-pw-8))+'px';
    panel.style.top=Math.max(8,top)+'px';
  };
  const isOpen=()=>panel.classList.contains('open');
  const remember=()=>{const hx=hex();
    if(!presets.some(p=>p.toUpperCase()===hx)){presets.unshift(hx);presets.length=Math.min(presets.length,12);buildPresets();sync();}};
  const close=()=>{if(isOpen())remember();
    panel.classList.remove('open');field.classList.remove('open');trigger.setAttribute('aria-expanded','false');};
  const open=()=>{if(field.classList.contains('disabled')||trigger.disabled)return;
    sync();panel.classList.add('open');field.classList.add('open');
    trigger.setAttribute('aria-expanded','true');place();};
  buildPresets();sync();
  listen(ctx,trigger,'click',()=>{isOpen()?close():open();});
  listen(ctx,hexInput,'input',()=>{const p=parseColor(hexInput.value);
    if(p&&/^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hexInput.value.trim())){
      const a=hexInput.value.trim().replace('#','').length===8?p.a:cur.a;cur=p;cur.a=a;sync('hex');emit();}});
  listen(ctx,hexInput,'blur',()=>sync());
  listen(ctx,hexInput,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();sync();hexInput.blur();}
    else if(e.key==='ArrowDown'){e.preventDefault();open();sv.focus();}});
  listen(ctx,alphaInput,'input',()=>{const n=parseFloat(alphaInput.value);
    if(isFinite(n)){cur.a=colorClamp(n,0,100);sync('alpha');emit();}});
  listen(ctx,alphaInput,'blur',()=>sync());
  listen(ctx,alphaInput,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();sync();alphaInput.blur();}});
  listen(ctx,formatSel,'change',()=>{mode=formatSel.value;field.dataset.format=mode;buildFields();});
  const drag=(el,fn)=>{
    listen(ctx,el,'pointerdown',e=>{if(field.classList.contains('disabled'))return;
      e.preventDefault();el.focus();el.setPointerCapture&&el.setPointerCapture(e.pointerId);fn(e);
      const move=ev=>fn(ev);
      const up=()=>{el.removeEventListener('pointermove',move);
        el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);emit();};
      el.addEventListener('pointermove',move);
      el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);});
  };
  const ratio=(e,el)=>{const r=el.getBoundingClientRect();
    return[colorClamp((e.clientX-r.left)/r.width,0,1),colorClamp((e.clientY-r.top)/r.height,0,1)];};
  drag(sv,e=>{const[x,y]=ratio(e,sv);cur.s=x*100;cur.v=(1-y)*100;sync();});
  drag(hueBar,e=>{cur.h=ratio(e,hueBar)[0]*360;sync();});
  drag(alphaBar,e=>{cur.a=ratio(e,alphaBar)[0]*100;sync();});
  const keyBar=(el,get,set,max)=>{
    listen(ctx,el,'keydown',e=>{const step=e.shiftKey?10:1;let v=get();
      if(e.key==='ArrowRight'||e.key==='ArrowUp')v+=step;
      else if(e.key==='ArrowLeft'||e.key==='ArrowDown')v-=step;
      else if(e.key==='Home')v=0;else if(e.key==='End')v=max;
      else if(e.key==='Escape'){e.preventDefault();close();trigger.focus();return;}
      else return;
      e.preventDefault();set(colorClamp(v,0,max));sync();emit();});};
  keyBar(hueBar,()=>cur.h,v=>cur.h=v,360);
  keyBar(alphaBar,()=>cur.a,v=>cur.a=v,100);
  listen(ctx,sv,'keydown',e=>{const step=e.shiftKey?10:1;
    if(e.key==='ArrowRight')cur.s+=step;else if(e.key==='ArrowLeft')cur.s-=step;
    else if(e.key==='ArrowUp')cur.v+=step;else if(e.key==='ArrowDown')cur.v-=step;
    else if(e.key==='Escape'){e.preventDefault();close();trigger.focus();return;}
    else return;
    e.preventDefault();cur.s=colorClamp(cur.s,0,100);cur.v=colorClamp(cur.v,0,100);sync();emit();});
  listen(ctx,eyedropperBtn,'click',async()=>{
    if(!window.EyeDropper||eyedropperBtn.disabled)return;
    try{const res=await new window.EyeDropper().open();
      const p=parseColor(res&&res.sRGBHex);if(p){const a=cur.a;cur=p;cur.a=a;sync();emit();}}catch(_){}});
  listen(ctx,panel.querySelector('.color-copy'),'click',async e=>{
    const btn=e.currentTarget;let ok=false;
    try{await navigator.clipboard.writeText(cur.a<100?rgba():hex());ok=true;}catch(_){}
    btn.textContent=ok?'已复制':'复制失败';setTimeout(()=>btn.textContent='复制',1200);});
  listen(ctx,document,'click',e=>{if(isOpen()&&!field.contains(e.target)&&!panel.contains(e.target))close();});
  listen(ctx,document,'keydown',e=>{if(e.key==='Escape'&&isOpen())close();});
  listen(ctx,window,'resize',()=>{if(isOpen())close();});
  listen(ctx,document,'scroll',e=>{if(isOpen()&&!panel.contains(e.target))close();},true);
  ctx.cleanups.push(()=>{panel.classList.remove('open');field.classList.remove('open');
    trigger.setAttribute('aria-expanded','false');panelPortal();panel.remove&&panel.remove();});
}

/* 拖动调值：一套实现。输入类 lock:true 锁定、松手回按下处，
   仿真把手替身（系统同款 24×16 固定尺寸）；图形类不锁定、
   系统光标停落点。会话单例，松手/取消/销毁/锁定异常必清理。
   仿真把手经 .see-ui.see-portal 传送根挂 body（同浮层）：
   .fake-cursor 样式在 @scope (.see-ui) 内，直接挂 body 时
   宿主 body 无 .see-ui 就无样式、把手落到文档末尾视口外，
   锁定又藏了系统光标，拖动中鼠标看不见（demo body 带
   .see-ui 故不暴露）。结束整根 remove，不经 portalize 清理
   （那会把把手塞回输入框留残影）。 */
let activeDrag=null;
function dragSession(field,drag,ctx,opts){
  ctx.cleanups.push(()=>{if(activeDrag&&activeDrag.drag===drag)activeDrag.end();});
  listen(ctx,drag,'pointerdown',e=>{
    if(activeDrag||e.button!==0||(opts.disabled&&opts.disabled()))return;
    e.preventDefault();
    document.querySelectorAll('.see-portal>.fake-cursor').forEach(n=>{
      if(n.parentElement&&n.parentElement.remove)n.parentElement.remove();});
    const v0=opts.value(),x0=e.clientX,y0=e.clientY;
    let delta=0,lastX=x0,ended=false,lockPending=!!opts.lock;
    const fake=opts.lock?document.createElement('div'):null;
    const portal=opts.lock?document.createElement('div'):null;
    if(fake){fake.className='fake-cursor';fake.setAttribute('aria-hidden','true');
      fake.innerHTML='<svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true"><path d="M1.5 8 6.5 3.5v3h11v-3L22.5 8l-5 4.5v-3h-11v3z" fill="#000" stroke="#fff" stroke-linejoin="round"/></svg>';
      fake.style.display='none';portal.className='see-ui see-portal';
      portal.appendChild(fake);document.body.appendChild(portal);}
    const locked=()=>document.pointerLockElement===drag;
    const place=()=>{if(fake)fake.style.transform=
      'translate('+(x0+delta)+'px,'+y0+'px) translate(-50%,-50%)';};
    const onLock=()=>{lockPending=false;
      if(ended){document.removeEventListener('pointerlockchange',onLock);
        if(locked())document.exitPointerLock();return;}
      if(fake)fake.style.display=locked()?'':'none';place();};
    const move=ev=>{delta+=locked()?(ev.movementX||0):ev.clientX-lastX;
      lastX=ev.clientX;place();opts.show(delta,v0);};
    const end=()=>{if(ended)return;ended=true;activeDrag=null;
      removeEventListener('pointermove',move);
      removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
      if(portal&&portal.remove)portal.remove();
      if(locked())document.exitPointerLock();
      if(!lockPending)document.removeEventListener('pointerlockchange',onLock);
      drag.classList.remove('dragging');field.classList.remove('dragging');
      releaseFieldFocus(field);if(opts.onEnd)opts.onEnd();};
    activeDrag={drag,end};
    drag.classList.add('dragging');field.classList.add('dragging');
    try{drag.setPointerCapture(e.pointerId);}catch(_){}
    addEventListener('pointermove',move);
    addEventListener('pointerup',end);addEventListener('pointercancel',end);
    if(opts.onStart)opts.onStart(e);
    if(opts.lock){
      document.addEventListener('pointerlockchange',onLock);
      const fail=()=>{lockPending=false;
        if(ended)document.removeEventListener('pointerlockchange',onLock);};
      const req=o=>{try{const r=drag.requestPointerLock(o);
        if(r&&r.catch)r.catch(()=>o?req():fail());}catch(_){o?req():fail();}};
      if(drag.requestPointerLock)req({unadjustedMovement:true});else fail();
    }
  });
}
function setupIconDrag(field,input,drag,ctx,showValue,stepOf){
  dragSession(field,drag,ctx,{lock:true,
    disabled:()=>field.classList.contains('disabled')||input.disabled||input.readOnly,
    value:()=>parseNum(input.value),
    show:(d,v0)=>{const step=stepOf?stepOf():1;
      showValue(dragSnap(v0,d,step));}});
}
/* SeeUI.dragValue(handle,{field,lock,value,step,map,apply,disabled,onStart,onEnd}) */
function bindDragValue(handle,opts){
  const ctx={cleanups:[],listeners:[]};let step=1;
  dragSession(opts.field||handle,handle,ctx,{lock:!!opts.lock,
    disabled:()=>!!(opts.disabled&&opts.disabled()),value:()=>opts.value(),
    show:(d,v0)=>opts.apply(opts.map?opts.map(d,v0):dragSnap(v0,d,step)),
    onStart:e=>{step=typeof opts.step==='function'?opts.step():opts.step;
      if(!(step>0))step=1;if(opts.onStart)opts.onStart(e);},
    onEnd:()=>{if(opts.onEnd)opts.onEnd();}});
  return ()=>{ctx.cleanups.forEach(f=>{try{f()}catch(_){}});
    ctx.listeners.forEach(([t,ty,f,o])=>t.removeEventListener(ty,f,o));};
}

/* 长度单位步进规则（v4.15.44，用户定版入规范）：距离类输入的单位表，
   不含点 pt/皮卡 pc（距离不用印刷小单位）。拖动等差、1px 增量随单位
   变大而变小——毫米 1/px 变化均匀明显，厘米 0.1、米 0.001、千米
   0.000001 依次更慢（各单位 1px≈1mm 实际量，手感均匀）；步进键/上下键 step = 10px 拖动量；decimals 为
   切换/步进显示精度（米 1 位 0.5m，拖动中显百分位保顺滑；千米/英里
   在常用距离下 1 位会变 0.0，故 4 位）。factor=折合毫米倍数。
   宿主：data-unit-groups=JSON.stringify(SeeUI.lengthUnitGroups)。 */
const LENGTH_UNIT_GROUPS=[
 {label:'公制',options:[
  {value:'millimeters',label:'毫米 mm',face:'mm',factor:1,step:10,dragStep:1,decimals:0},
  {value:'centimeters',label:'厘米 cm',face:'cm',factor:10,step:1,dragStep:0.1,decimals:1},
  {value:'meters',label:'米 m',face:'m',factor:1000,step:0.01,dragStep:0.001,decimals:1},
  {value:'kilometers',label:'千米 km',face:'km',factor:1000000,step:0.00001,dragStep:0.000001,decimals:4}]},
 {label:'英制',options:[
  {value:'inches',label:'英寸 in',face:'in',factor:25.4,step:0.5,dragStep:0.05,decimals:2},
  {value:'feet',label:'英尺 ft',face:'ft',factor:304.8,step:0.05,dragStep:0.005,decimals:2},
  {value:'yards',label:'码 yd',face:'yd',factor:914.4,step:0.01,dragStep:0.001,decimals:2},
  {value:'miles',label:'英里 mi',face:'mi',factor:1609344,step:0.00001,dragStep:0.000001,decimals:4}]}];
/* 物理字高单位随距离单位制式（v4.15.49 用户纠正）：不是与距离同单位——
   距离选公制（毫米/厘米/米/千米）物理字高用 mm，选英制（英寸/英尺/
   码/英里）用 pt（1pt=25.4/72mm）。perMm=1mm 折合该单位数。 */
const physHeightUnit=value=>['inches','feet','yards','miles'].includes(value)
  ?{face:'pt',perMm:72/25.4}:{face:'mm',perMm:1};
/* 输入组数字步进：.addon 内 adv-input[type=number]（非只读/禁用）自动补
   上下步进（同 .field 几何，移入数字区/步进区才显示）；步长取 step 属性
   （缺省 1），守 min/max，小数位随步长，派发 input/change 让宿主联动照常。
   前置图标 .pre[data-drag] 走核心等差拖动（同 .field）；宿主旧把手 .sd-drag 仍由宿主承接。 */
/* 文字选择（全输入类共用一套，.field 与 .addon 不得各写各的）：
   第一次点进全选；再点光标落到点的位置，之后再点还是光标（不交替）；
   拖选局部高亮那一块；拖动没选中任何东西松开全选；键盘 Tab 进入全选；
   按下瞬间只出光标、松开按规则定选区。状态以显式记账为准，不看按下前
   实际选区，双击原生选词恢复回记账选区。位移 ≤4px 算点击、>4px 算拖动。
   type=number 不支持选区（selectionStart 为 null、setSelectionRange 抛错），
   数字输入一律 text+inputmode=decimal（同首页面型/贴单位形式），
   min/max/step 属性保留供步进/拖动逻辑读取。 */
function setupInputSelection(input,ctx,opts){
  opts=opts||{};
  if(!input||input.dataset.seeSelection) return null;
  input.dataset.seeSelection='1';
  ctx.cleanups.push(()=>{delete input.dataset.seeSelection;});
  if(input.type==='number'){
    input.dataset.seeNumeric='1'; /* 转 text 后仍认得出数字框：宿主先调 inputSelection、或 destroy 后重新 init，步进/拖动不缺席 */
    input.type='text';
    if(!input.getAttribute('inputmode'))input.setAttribute('inputmode','decimal');
    input.setAttribute('autocomplete','off');input.setAttribute('spellcheck','false');
  }
  const disabled=()=>input.disabled||(opts.disabled&&opts.disabled());
  let suppressFocusSelect=false,selectionMode=null,lastSelectionRange=null;
  const remember=(mode,start,end)=>{selectionMode=mode;lastSelectionRange=[start,end];};
  const sync=()=>{
    if(document.activeElement!==input){selectionMode=null;lastSelectionRange=null;return;}
    const a=input.selectionStart,b=input.selectionEnd;
    if(a===null||b===null){selectionMode=null;lastSelectionRange=null;return;}
    remember(a===b?'caret':(a===0&&b===input.value.length?'all':'partial'),a,b);
  };
  let downX=null,downY=null,anchor=null,bounds=null,wasFocused=false,modeBefore=null;
  /* 字符位置实测：镜像 span 复制全部字体样式（含等宽数字），Range 量每个
     字符边界的真实渲染宽度；按下时量一次缓存，拖动全程同一组边界。 */
  const measureBounds=()=>{
    const cs=getComputedStyle(input);
    let span=measureBounds.span;
    if(!span){
      span=measureBounds.span=document.createElement('span');
      span.setAttribute('aria-hidden','true');span.dataset.seeMeasure='1';
      span.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
      document.body.appendChild(span);
    }
    span.style.fontFamily=cs.fontFamily;span.style.fontSize=cs.fontSize;
    span.style.fontWeight=cs.fontWeight;span.style.fontStyle=cs.fontStyle;
    span.style.fontVariantNumeric=cs.fontVariantNumeric;
    span.style.letterSpacing=cs.letterSpacing;span.style.textTransform=cs.textTransform;
    span.textContent=input.value;
    const out=[0],node=span.firstChild;
    if(node){
      const range=document.createRange();
      for(let i=1;i<=input.value.length;i++){
        range.setStart(node,0);range.setEnd(node,i);
        out.push(range.getBoundingClientRect().width);
      }
    }
    return out;
  };
  const caretIndex=clientX=>{
    const rect=input.getBoundingClientRect(),cs=getComputedStyle(input);
    const x=clientX-rect.left-parseFloat(cs.borderLeftWidth||0)
      -parseFloat(cs.paddingLeft||0)+(input.scrollLeft||0);
    let best=0,bestDist=Infinity;
    for(let i=0;i<bounds.length;i++){
      const d=Math.abs(bounds[i]-x);
      if(d<bestDist){bestDist=d;best=i;}
    }
    return best;
  };
  listen(ctx,input,'pointerdown',e=>{
    if(disabled()||(e.button!==undefined&&e.button!==0))return;
    suppressFocusSelect=true; /* 鼠标进入：focus 不全选，松开再按规则定 */
    wasFocused=document.activeElement===input;
    modeBefore=wasFocused?selectionMode:null;
    downX=e.clientX;downY=e.clientY;
    e.preventDefault(); /* 阻止原生拖选与自定义选区打架；按下瞬间只出光标 */
    if(!wasFocused)input.focus({preventScroll:true});
    bounds=measureBounds();anchor=caretIndex(e.clientX);
    input.setSelectionRange(anchor,anchor);
    try{input.setPointerCapture(e.pointerId);}catch(_){}
  });
  listen(ctx,input,'pointermove',e=>{
    if(downX===null||Math.hypot(e.clientX-downX,e.clientY-downY)<=4)return;
    const cur=caretIndex(e.clientX);
    input.setSelectionRange(Math.min(anchor,cur),Math.max(anchor,cur),
      cur<anchor?'backward':'forward');
  });
  const reset=()=>{downX=downY=anchor=bounds=null;wasFocused=false;modeBefore=null;
    setTimeout(()=>{suppressFocusSelect=false;},0);};
  listen(ctx,input,'pointerup',e=>{
    if(downX===null)return;
    const moved=Math.hypot(e.clientX-downX,e.clientY-downY),cur=caretIndex(e.clientX);
    const action=moved>4?(anchor===cur?'all':'partial'):(modeBefore===null?'all':'caret');
    if(action==='all'){input.select();remember('all',0,input.value.length);}
    else if(action==='caret'){input.setSelectionRange(anchor,anchor);remember('caret',anchor,anchor);}
    else{const a=Math.min(anchor,cur),b=Math.max(anchor,cur);
      input.setSelectionRange(a,b,cur<anchor?'backward':'forward');remember('partial',a,b);}
    reset();
  });
  listen(ctx,input,'pointercancel',()=>{reset();sync();});
  const restoreRecorded=e=>{
    if(selectionMode===null||!lastSelectionRange)return;
    e.preventDefault();
    const len=input.value.length;
    input.setSelectionRange(Math.min(lastSelectionRange[0],len),
      Math.min(lastSelectionRange[1],len));
  };
  listen(ctx,input,'dblclick',restoreRecorded);
  listen(ctx,input,'click',e=>{if(e.detail>1)restoreRecorded(e);});
  listen(ctx,input,'focus',()=>{
    if(disabled()){input.blur();return;}
    if(opts.onFocus)opts.onFocus();
    if(!suppressFocusSelect){input.select();remember('all',0,input.value.length);}
  });
  listen(ctx,input,'blur',()=>{selectionMode=null;lastSelectionRange=null;});
  listen(ctx,input,'keyup',e=>{
    if(e.shiftKey||e.key==='Home'||e.key==='End'
      ||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'))sync();
  });
  return {remember,sync,
    reset:()=>{selectionMode=null;lastSelectionRange=null;}};
}
/* 宿主旧式数字框（非 .field/.addon）调用同一套选择：SeeUI.inputSelection(el) */
function bindInputSelection(input){
  if(!input)return null;
  return setupInputSelection(input,{listeners:[],cleanups:[]});
}
function setupInputGroup(field,ctx){
  const input=field.querySelector('.adv-input[type=number],.adv-input[data-see-numeric],.adv-input[data-attached-unit],.adv-input[data-ratio]');
  if(!input)return; /* 只读/禁用也照常绑定、各入口守卫：初始化时锁定、之后解锁不能缺席 */
  setupInputSelection(input,ctx,{disabled:()=>field.classList.contains('disabled')});
  const model=numericModel(input,{
    field,attached:input.dataset.attachedUnit||'',ratio:input.hasAttribute('data-ratio')});
  if(model.attached||model.isRatio){
    listen(ctx,input,'blur',model.normalize);
    listen(ctx,input,'keydown',e=>{
      if(input.disabled||input.readOnly)return;
      if(e.key==='Enter'){e.preventDefault();model.normalize();input.blur();}
      else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();
        model.stepBy(e.key==='ArrowUp'?1:-1,e,{release:false});}});
  }
  /* 前置图标/标签文字都是同一拖把手槽位：等差拖动、1px=dragStep，
     单位切换改 dragStep 时现读；贴单位/比例拖前先规范显示。 */
  const dragHandle=field.querySelector('.pre[data-drag],.drag-label');
  const dragStepOf=()=>dragHandle&&parseFloat(dragHandle.dataset.dragStep)>0
    ?parseFloat(dragHandle.dataset.dragStep):model.stepOf();
  bindNumericDrag(field,ctx,model,dragHandle,{dragStepOf,
    beforeDrag:(model.attached||model.isRatio)?()=>{
      const v=model.parse(input.value);if(isFinite(v))input.value=model.format(v,3);}:null});
  /* 单位盒：选项与换算规则由 data-unit-groups 给出，菜单走单核；
     切换按 factor 换算保持实际量，同步 step/min/max 与按钮状态。 */
  const unitBtn=field.querySelector('.unit-box,.unit');
  const groups=unitBtn?parseUnitGroups(unitBtn.dataset.unitGroups):null;
  if(unitBtn&&groups){
    const flat=groups.flatMap(g=>g.options.map(o=>typeof o==='string'?{value:o,label:o,face:o}:o));
    let cur=flat.find(o=>String(o.value)===unitBtn.dataset.unit)||flat[0];
    const applyBtn=()=>{
      unitBtn.dataset.unit=String(cur.value);
      unitBtn.dataset.factor=String(parseFloat(cur.factor)>0?parseFloat(cur.factor):1);
      if(parseFloat(cur.dragStep)>0&&dragHandle)
        dragHandle.dataset.dragStep=String(cur.dragStep);
      const lab=unitBtn.querySelector('.unit-label');
      if(lab)lab.textContent=cur.face||cur.label||cur.value;};
    applyBtn();
    setupUnitMenu(field,ctx,{button:unitBtn,input,groups,
      ariaLabel:unitBtn.getAttribute('aria-label')||'选择单位',
      current:()=>cur.value,
      onSelect:next=>{
        if(String(next.value)===String(cur.value))return;
        const from=cur,fFrom=parseFloat(from.factor)>0?parseFloat(from.factor):1,
          fTo=parseFloat(next.factor)>0?parseFloat(next.factor):1,ratio=fFrom/fTo;
        const v=parseFloat(input.value);
        if(isFinite(v)){
          const dec=next.decimals!=null?+next.decimals:4;
          /* 内部保留 6 位小数，来回切换不漂移；只补齐显示精度 */
          let text=(Math.round(v*ratio*1e6)/1e6).toFixed(6);
          if(text.includes('.'))text=text.replace(/0+$/,'').replace(/\.$/,'');
          const curDec=(text.split('.')[1]||'').length;
          if(curDec<dec)text+=(curDec?'':'.')+'0'.repeat(dec-curDec);
          input.value=text;}
        ['min','max'].forEach(k=>{const mv=parseFloat(input[k]);
          if(isFinite(mv))input[k]=String(Math.round(mv*ratio*1e6)/1e6);});
        if(parseFloat(next.step)>0)input.step=String(next.step);
        cur=next;applyBtn();model.emit();
        field.dispatchEvent(new CustomEvent('see-unit-change',{bubbles:true,
          detail:{from:String(from.value),to:String(next.value),value:input.value}}));}});
  }
  /* 顺序恒为 输入｜步进｜单位：步进紧贴数值、单位最右 */
  bindStepper(field,ctx,model,{create:true});
}

function setupPreset(field,ctx){
  const btn=field.querySelector('.preset-btn'),input=field.querySelector(':is(.field,.addon) input');
  if(!btn||!input)return;
  let options=[];
  try{options=JSON.parse(field.dataset.presets||'[]');}catch(_){options=[];}
  if(!Array.isArray(options)||!options.length)return;
  setupUnitMenu(field,ctx,{button:btn,input,
    groups:[{label:'',options}],ariaLabel:field.dataset.presetLabel||btn.getAttribute('aria-label')||'选择常用值',
    current:()=>input.value,
    onSelect:next=>{input.value=String(next.value);
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.dispatchEvent(new Event('change',{bubbles:true}));}});
}
function initField(field){
  if(field.dataset.seeInit) return;
  field.dataset.seeInit = '1';
  const ctx={listeners:[],cleanups:[]};
  boundFields.set(field,ctx);
  if(field.classList.contains('field-with-preset')){setupPreset(field,ctx);return;}
  /* 区号下拉：套窄箭头 wrap（箭头紧贴区号、后隔 8px 接输入，见 CSS）。
     宿主已自带 wrap 时不重复套、destroy 也不拆宿主的 wrap。 */
  /* 唯一输入组合：.field 规范形与 .addon 旧别名按槽位进同一逻辑；
     带 adv-input 数值槽位的 field 不再另走一套。 */
  if(field.classList.contains('addon')
    ||field.querySelector('.adv-input[type=number],.adv-input[data-see-numeric],.adv-input[data-attached-unit],.adv-input[data-ratio]')){
    setupInputGroup(field,ctx);return;}
  if(field.classList.contains('addon-select')){
    const parent=field.parentElement;
    let wrap=parent&&parent.classList.contains('addon-select-wrap')?parent:null;
    if(parent&&!wrap){
      wrap=document.createElement('span');
      wrap.className='addon-select-wrap';
      parent.insertBefore(wrap,field);
      wrap.appendChild(field);
      wrap.insertAdjacentHTML('beforeend',ICON_CHEV);
      ctx.cleanups.push(()=>{ if(wrap.parentElement) wrap.parentElement.insertBefore(field,wrap); wrap.remove(); });
    }
    /* select hidden 时 wrap（含箭头）必须跟着隐藏，否则箭头孤悬
       （图片尺寸弹框单位下拉电子媒介隐藏、只剩箭头，2026-12-21）；
       宿主之后 toggle hidden 同步跟随，destroy 断开观察。 */
    if(wrap){
      const syncHidden=()=>{wrap.hidden=!!field.hidden;};
      syncHidden();
      if(typeof MutationObserver!=='undefined'){
        const mo=new MutationObserver(syncHidden);
        mo.observe(field,{attributes:true,attributeFilter:['hidden']});
        ctx.cleanups.push(()=>mo.disconnect());
      }
    }
    /* 尾部单位下拉（非整框、wrap 在尾段）与单位盒同形：CSS
       field-sizing:content 按当前选中文字收宽，单位紧挨箭头；
       不支持的浏览器在此实测选中文字宽兜底，change 时重测。 */
    const host=wrap&&wrap.parentElement;
    if(wrap&&host&&(host.classList.contains('addon')||host.classList.contains('field'))&&!host.classList.contains('select-only')
      &&wrap===host.lastElementChild
      &&!(typeof CSS!=='undefined'&&CSS.supports&&CSS.supports('field-sizing','content'))){
      const fitUnit=()=>{
        const opt=field.selectedOptions&&field.selectedOptions[0];
        if(!opt||typeof document==='undefined')return;
        const cs=getComputedStyle(field);
        const cv=document.createElement('canvas').getContext('2d');
        if(!cv)return;
        cv.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
        field.style.width=(cv.measureText(opt.textContent.trim()).width
          +parseFloat(cs.paddingRight)+0.5)+'px';
      };
      fitUnit();
      listen(ctx,field,'change',fitUnit);
      ctx.cleanups.push(()=>{field.style.width='';});
    }
    /* 箭头区已由 CSS 让 select 伸到箭头底下承接点击；wrap 内边距区
       （箭头右/文字左的小条）点击同样打开，不留死区 */
    if(wrap) listen(ctx,wrap,'click',e=>{
      if(field.disabled||e.target===field) return;
      field.focus();
      try{ if(field.showPicker) field.showPicker(); }catch(_){}
    });
    /* 原生下拉蓝框释放（同自定义 select-field 点外部 releaseFieldFocus）：
       原生 select 鼠标选完、或点框外空白后焦点常留在 select 上
       （Safari 点非可聚焦处不失焦），:focus-within 蓝框一直挂着
       （用户 2026-12-24 文章下拉点外部仍高亮）。鼠标选完（change
       前有 pointerdown）即释放；点框外在 pointerdown 捕获阶段释放
       （画布平移 preventDefault 也挡不住）；键盘 Tab/方向键改值无
       pointerdown，焦点保留作键盘指示。 */
    let mousePick=false;
    listen(ctx,field,'pointerdown',e=>{if(!e.pointerType||e.pointerType==='mouse')mousePick=true;});
    listen(ctx,field,'keydown',()=>{mousePick=false;});
    listen(ctx,field,'blur',()=>{mousePick=false;});
    listen(ctx,field,'change',()=>{if(mousePick){mousePick=false;field.blur();}});
    listen(ctx,document,'pointerdown',e=>{
      if(document.activeElement!==field) return;
      const box=wrap||field;
      if(box.contains&&box.contains(e.target)) return;
      mousePick=false;field.blur();
    },true);
    return;
  }
  const input = field.querySelector('input:not(.slider)');
  /* 不可用：控件全部禁用且不绑任何行为，移入/点击/键盘都无反应 */
  if(field.classList.contains('disabled')){
    field.setAttribute('aria-disabled','true');
    const prev=[...field.querySelectorAll('input,button')].map(el=>[el,el.disabled]);
    prev.forEach(([el])=>{ el.disabled = true; });
    ctx.cleanups.push(()=>{prev.forEach(([el,d])=>{ el.disabled=d; });
      field.removeAttribute('aria-disabled');});
    /* 不提前 return：行为照常绑定但各入口守卫 disabled，
       这样动态加/去 .disabled 不会留下半绑状态 */
  }
  if(field.hasAttribute&&field.hasAttribute('data-time-picker')){ setupTimePicker(field,ctx); return; }
  if(field.hasAttribute&&field.hasAttribute('data-color-picker')){ setupColorPicker(field,ctx); return; }
  const type = field.dataset.type;
  if(type === 'select'){ setupSelect(field,ctx); return; }
  /* 通用 .field（搜索/密码/日期/颜色/只读/多行等无 data-type，或无数值 input）：
     只套样式不绑数值行为，init 不得抛错把整批字段带崩。 */
  if(!['number','icon-number','percent','icon-percent','plain','icon','plain-unit','unit','double','icon-double','slider','firstpage'].includes(type) || !input){
    if(input && !['date','color','file'].includes(input.type))
      listen(ctx,input,'keydown', e=>{ if(e.key==='Enter'&&!field.classList.contains('disabled')&&!input.disabled){ e.preventDefault(); input.blur(); } });
    /* 密码显隐（核心行为，宿主动态字段 init 后同样生效）：
       隐藏态眼睛图标，点击显示后换隐藏图标（eye-off），再点换回 */
    const pwBtn=field.querySelector('.pw-toggle');
    if(pwBtn&&input){
      pwBtn.setAttribute('aria-pressed',input.type==='text'?'true':'false');
      pwBtn.setAttribute('aria-label',input.type==='text'?'隐藏密码':'显示密码');
      pwBtn.innerHTML=iconSVG(input.type==='text'?'eye-off':'eye',{weight:400});
      listen(ctx,pwBtn,'click',()=>{
        if(field.classList.contains('disabled')||input.disabled||pwBtn.disabled) return;
        const show=input.type==='password';
        input.type=show?'text':'password';
        pwBtn.innerHTML=iconSVG(show?'eye-off':'eye',{weight:400});
        pwBtn.setAttribute('aria-pressed',show?'true':'false');
        pwBtn.setAttribute('aria-label',show?'隐藏密码':'显示密码');
      });
    }
    return;
  }
  const isPercent = ['percent','icon-percent','plain','icon','slider'].includes(type);
  const hasOption=['plain-unit','unit','double','icon-double','firstpage'].includes(type);
  let unit = type === 'firstpage' ? '选项一' : '%';

  function clamp(v){
    if(type==='slider') return Math.min(sliderMax, Math.max(sliderMin, v));
    if(isPercent&&type!=='slider') return Math.min(300, Math.max(0, v));
    return Math.max(0, v);
  }
  const sliderEl = field.querySelector('input.slider');
  /* 滑杆型小数（v4.15.66）：步长/上下限读滑杆 min/max/step，显示小数位
     随 step（step=0.1 显示 95.0%，缺省 step=1 显示整数，同旧行为）；
     箭头/步进/图标拖动同 step，Shift 为 10 倍 step。宿主如覆盖率
     95.0%/99.9% 不再被取整成整数。 */
  const sliderStep=sliderEl&&parseFloat(sliderEl.step)>0?parseFloat(sliderEl.step):1;
  const sliderMin=sliderEl&&isFinite(parseFloat(sliderEl.min))?parseFloat(sliderEl.min):0;
  const sliderMax=sliderEl&&isFinite(parseFloat(sliderEl.max))?parseFloat(sliderEl.max):100;
  const sliderDec=(String(sliderStep).split('.')[1]||'').length;
  const fmtSlider=v=>v.toFixed(sliderDec)+'%';
  /* 拖动气泡：旋钮上方小标签显示当前百分比，拖动/键盘调节时出现、松手消失 */
  let sliderBubble=null,sliderBubblePortal=null;
  const placeSliderBubble=()=>{
    if(!sliderBubble||!sliderEl.getBoundingClientRect) return;
    const r=sliderEl.getBoundingClientRect();
    if(!r.width) return;
    const thumb=field.dataset&&field.dataset.size==='large'?20:field.dataset&&field.dataset.size==='medium'?16:14;
    const pct=parseFloat(sliderBubble.style.getPropertyValue('--pct'))||0;
    const x=r.left+thumb/2+pct*(r.width-thumb);
    sliderBubble.style.left=Math.min(Math.max(x,16),(window.innerWidth||x+16)-16)+'px';
    sliderBubble.style.top=(r.top+r.height/2-thumb/2-7)+'px';
  };
  if(sliderEl){
    sliderBubble=document.createElement('span');
    sliderBubble.className='slider-bubble';sliderBubble.setAttribute('aria-hidden','true');
    sliderEl.parentElement.appendChild(sliderBubble);
    sliderBubblePortal=portalize(field,sliderBubble);
    ctx.cleanups.push(()=>{sliderBubblePortal();sliderBubble.remove();});
  }
  function syncSlider(v){
    if(!sliderEl) return;
    sliderEl.value = v;
    const fill=sliderMax>sliderMin?Math.min(100,Math.max(0,(v-sliderMin)/(sliderMax-sliderMin)*100)):0;
    sliderEl.style.background =
      'linear-gradient(to right,var(--see-blue) '+fill+'%,var(--see-line) '+fill+'%)';
    if(sliderBubble){sliderBubble.textContent=fmtSlider(v);
      sliderBubble.style.setProperty('--pct',String(fill/100));placeSliderBubble();}
  }
  const sel=setupInputSelection(input,ctx,{
    disabled:()=>field.classList.contains('disabled'),
    onFocus:()=>{if(isPercent)model.setValue(model.parse(input.value));}});
  function show(v){
    v = clamp(type === 'firstpage' ? Math.round(v*1000)/1000
      : type === 'slider' ? Math.round(v*10**sliderDec)/10**sliderDec : Math.round(v));
    input.value = type === 'slider' ? fmtSlider(v) : isPercent ? v+'%' : String(v);
    syncSlider(v);
    /* 程序改值会把选区冲成光标：状态同步为 caret（未聚焦则 null）；
       已进入时下一次点击仍是光标，不交替回全选；
       需要保留选区的调用方随后自行恢复并 sync */
    if(document.activeElement === input)
      sel.remember('caret', input.value.length, input.value.length);
    else sel.reset();
    return v;
  }
  const model=numericModel(input,{field,parse:parseNum,clamp,show,
    stepOf:()=>type==='slider'?sliderStep:1,
    disabled:()=>field.classList.contains('disabled')});
  if(sliderEl){
    syncSlider(parseNum(input.value));
    listen(ctx,sliderEl,'input', ()=>{ if(!field.classList.contains('disabled')&&!input.disabled){model.setValue(parseFloat(sliderEl.value));placeSliderBubble();sliderBubble.classList.add('on');} });
    listen(ctx,sliderEl,'pointerdown', ()=>{ if(!field.classList.contains('disabled')&&!input.disabled){placeSliderBubble();sliderBubble.classList.add('on');} });
    listen(ctx,sliderEl,'keydown', e=>{ if(e.key.startsWith('Arrow')){placeSliderBubble();sliderBubble.classList.add('on');} });
    listen(ctx,sliderEl,'blur', ()=>sliderBubble.classList.remove('on'));
    listen(ctx,sliderEl,'pointercancel', ()=>sliderBubble.classList.remove('on'));
    listen(ctx,sliderEl,'pointerup', ()=>{sliderBubble.classList.remove('on');releaseFieldFocus(field);}); /* 拖完松手气泡消失、退回 hover/default，键盘调保留焦点 */
  }
  /* 百分比规则：% 一直显示（上下键/步进/拖动保留）；局部改一位 % 不消失，
     只有全选重输输入中纯数字、完成补回 %。文字选择走 setupInputSelection
     共用逻辑（点击全选/再点光标/拖选局部/Tab 全选）。 */
  if(isPercent){
    /* 改值后恢复选区（夹到新长度内），不把局部选区冲成全选 */
    const showKeepSelection = v=>{
      const s = input.selectionStart, e = input.selectionEnd;
      model.setValue(v);
      if(s !== null && e !== null){
        const len = input.value.length;
        input.setSelectionRange(Math.min(s, len), Math.min(e, len));
      }
      sel.sync();
    };
    /* 改字时 % 怎么处理（整块规则）：
       · 局部改一位/插入/删数字：% 没被删就不许消失，立刻保留
         （如选中 34% 的 4 打 5，马上是 35%，不是 35）；
       · 全选重输：输入过程中纯数字，完成（回车/失焦）补回 %；
       · 用户明确删掉 % 本身：暂不强加，完成时再补回。
       用 beforeinput 记改字前的选区，判断这次到底动没动 %。 */
    let beforeEdit = null;
    listen(ctx,input,'beforeinput', e=>{
      if(field.classList.contains('disabled')||input.disabled){e.preventDefault();return;}
      beforeEdit = { value: input.value, start: input.selectionStart,
        end: input.selectionEnd, type: e.inputType || '' };
    });
    listen(ctx,input,'input', ()=>{
      const b = beforeEdit; beforeEdit = null;
      const s = input.selectionStart, e = input.selectionEnd;
      const setVal = v=>{
        input.value = v;
        if(s !== null && e !== null){
          const len = v.length;
          input.setSelectionRange(Math.min(s, len), Math.min(e, len));
        }
      };
      if(b && b.value.includes('%')){
        const pctAt = b.value.indexOf('%');
        const fullRetype = b.start === 0 && b.end === b.value.length
          && b.type.startsWith('insert');
        const deletedPct = (b.start !== null && b.end !== null && (
          (b.start <= pctAt && pctAt < b.end) /* 选区包含 % */
          || (b.start === b.end && b.type === 'deleteContentBackward' && b.start === pctAt + 1)
          || (b.start === b.end && b.type === 'deleteContentForward' && b.start === pctAt)));
        if(fullRetype){
          setVal(input.value.replace(/%/g,'')); /* 全选重输：暂纯数字 */
        } else if(!deletedPct && !input.value.includes('%')){
          setVal(input.value + '%'); /* 没删 %：立刻补回，光标不动 */
        } else if(!deletedPct && input.value.includes('%')){
          /* % 还在：只规范成末尾一个，位置不乱跳 */
          const digits = input.value.replace(/%/g,'');
          if(input.value !== digits + '%') setVal(digits + '%');
        }
      }
      sel.sync(); /* 打字后多为光标：下一次点击仍是光标 */
    });
    /* 键盘上下键：调整数值且 % 一直显示，不进入纯数字输入状态，
       也不强制全选——原来选中的那一位还选中着 */
    listen(ctx,input,'keydown', e=>{
      if(field.classList.contains('disabled')||input.disabled||input.readOnly) return;
      if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
        e.preventDefault();
        const s0=input.selectionStart,e0=input.selectionEnd;
        model.stepBy(e.key==='ArrowUp'?1:-1,e,
          {step:type==='slider'?sliderStep*(e.shiftKey?10:1):1,release:false});
        if(s0!==null&&e0!==null){const len=input.value.length;
          input.setSelectionRange(Math.min(s0,len),Math.min(e0,len));}
        sel.sync();
      } else if(e.key === 'Enter'){
        e.preventDefault();
        model.setValue(model.parse(input.value)); /* 输入完成：自动变回 50% 形式 */
        input.blur(); /* 操作完成释放焦点，蓝框退回 hover/default */
      }
    });
    /* 失焦即输入完成：自动补回紧贴数字的 % */
    listen(ctx,input,'blur', ()=>{if(!field.classList.contains('disabled')&&!input.disabled&&!input.readOnly)model.setValue(model.parse(input.value));});
  } else {
    listen(ctx,input,'blur', ()=>{if(!field.classList.contains('disabled')&&!input.disabled&&!input.readOnly)model.setValue(model.parse(input.value));});
    if(type === 'firstpage'){
      /* 上下键先取整再逐格（Shift ±0.1 细调保留小数），回车定版 */
      listen(ctx,input,'keydown', e=>{
        if(field.classList.contains('disabled')||input.disabled||input.readOnly) return;
        if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
          e.preventDefault();
          const d = e.key === 'ArrowUp' ? 1 : -1;
          if(e.shiftKey)model.setValue(model.parse(input.value)+0.1*d);
          else model.stepBy(d,e,{release:false});
        } else if(e.key === 'Enter'){ e.preventDefault(); model.setValue(model.parse(input.value)); input.blur(); }
      });
    }
  }
  bindStepper(field,ctx,model);
  bindNumericDrag(field,ctx,model,field.querySelector('.drag'));
  /* 单位/选项选择走单核菜单；这里只给换算规则：
     段间距 %/mm/px 保持实际量，首页面型只换选项标签。 */
  const unitBtn=field.querySelector('.unit,.unit-box');
  if(unitBtn){
    const unitGroups=parseUnitGroups(field.dataset.unitGroups)
      ||[{label:'',options:type==='firstpage'?['选项一','选项二','选项三']:['%','mm','px']}];
    const flat=unitGroups.flatMap(g=>g.options);
    const cur=flat.find(o=>(typeof o==='string'?o:String(o.value))===unit)
      ||flat.find(o=>(typeof o==='string'?o:String(o.face||o.label||o.value))===unit);
    if(cur)unit=typeof cur==='string'?cur:String(cur.value);
    setupUnitMenu(field,ctx,{button:unitBtn,input,groups:unitGroups,
      ariaLabel:type==='firstpage'?'选项':'单位',current:()=>unit,
      releaseOnOutside:true,
      onSelect:next=>{
        const target=next.value;
        if(target===unit)return;
        const label=unitBtn.querySelector('.unit-label');
        if(type==='firstpage'){
          unit=target;
          if(label)label.textContent=next.face||unit;
          return;}
        const fontMM=parseFloat(field.dataset.fontMm)>0?parseFloat(field.dataset.fontMm):FONT_MM;
        const pxPerMM=parseFloat(field.dataset.pxPerMm)>0?parseFloat(field.dataset.pxPerMm):96/25.4;
        const curVal=model.parse(input.value);
        const pct=unit==='%'?curVal:unit==='mm'?curVal/fontMM*100:curVal/(fontMM*pxPerMM)*100;
        unit=target;
        input.value=String(unit==='%'?Math.round(pct)
          :unit==='mm'?Math.round(pct/100*fontMM*100)/100
          :Math.round(pct/100*fontMM*pxPerMM));
        if(label)label.textContent=unit;}});
  }
}
function fieldsIn(root){
  if(!root) return [...boundFields.keys()];
  const list=[...(root.querySelectorAll?root.querySelectorAll('.field,.field-with-preset,[data-time-picker],[data-color-picker],.addon,.addon-select'):[])];
  if(root.classList&&(root.classList.contains('field')||root.classList.contains('field-with-preset')||root.classList.contains('addon')||root.classList.contains('addon-select')||root.hasAttribute&&(root.hasAttribute('data-time-picker')||root.hasAttribute('data-color-picker')))) list.unshift(root);
  return list;
}
/* 锁定字段=不可用态：整框 .disabled（灰字、无阴影、hover/focus 无反应、
   步进不显示），框内输入/步进/单位盒/下拉全部 disabled；标签旁锁按钮
   在框外不受影响，仍可点解锁。解锁恢复锁定前各自的 disabled 状态。 */
function setFieldLocked(field,on){
  if(!field||!field.classList) return;
  on=!!on;
  field.classList.toggle('disabled',on);
  field.classList.toggle('is-locked',on);
  if(on) field.setAttribute('aria-disabled','true'); else field.removeAttribute('aria-disabled');
  field.querySelectorAll('input,button,select,textarea').forEach(el=>{
    if(on){
      if(el.dataset.seeLockWasDisabled===undefined)
        el.dataset.seeLockWasDisabled=el.disabled?'1':'0';
      el.disabled=true;
    }else if(el.dataset.seeLockWasDisabled!==undefined){
      el.disabled=el.dataset.seeLockWasDisabled==='1';
      delete el.dataset.seeLockWasDisabled;
    }
  });
  if(on){
    field.querySelectorAll('.unit-menu.open,.select-menu.open').forEach(m=>m.classList.remove('open'));
    field.querySelectorAll('[aria-controls]').forEach(el=>{
      const m=document.getElementById&&document.getElementById(el.getAttribute('aria-controls'));
      if(m&&m.classList) m.classList.remove('open');
    });
    field.querySelectorAll('[aria-expanded="true"]').forEach(el=>el.setAttribute('aria-expanded','false'));
    releaseFieldFocus(field);
  }
}
/* 宿主写死的 fixed 层（模态遮罩/抽屉/toast）同样传送到 body，
   否则宿主祖先 transform/filter 会让 inset:0 只盖住祖先盒。
   原位置登记在案，destroy 时放回；重复 init 只同步样式/主题。 */
const portalLayers=new Map();
function portalHostLayers(root){
  const scope=root||document;
  if(!scope.querySelectorAll) return;
  scope.querySelectorAll('.overlay,.drawer-wrap,.toasts').forEach(el=>{
    if(el.closest&&el.closest('.see-portal')) return;
    const prev=portalLayers.get(el);
    if(prev){ prev.portal.sync(); return; }
    const owner=el.closest?el.closest('.see-ui'):el;
    const home=el.parentElement, next=el.nextSibling;
    const portal=portalize(owner||el,el);
    portalLayers.set(el,{home,next,portal});
  });
}
function restoreHostLayers(root){
  [...portalLayers.entries()].forEach(([el,rec])=>{
    if(root&&rec.home&&root!==document&&rec.home!==root&&!(root.contains&&root.contains(rec.home))) return;
    rec.portal();
    if(rec.home&&rec.home.insertBefore&&rec.next&&rec.next.parentElement===rec.home)
      rec.home.insertBefore(el,rec.next);
    portalLayers.delete(el);
  });
}

/* 滑动表格横滑状态：离左端 .is-xscrolled（边界阴影出现），到底 .is-xend。 */
const boundFixScrolls=new WeakMap();
const fixScrolls=root=>{const scope=root&&root.querySelectorAll?root:document;
  const els=[...scope.querySelectorAll('.scroll-table,.tbl-scroll,.fix-scroll')];
  if(root&&root.matches&&root.matches('.scroll-table,.tbl-scroll,.fix-scroll'))els.unshift(root);
  return els;};
function initFixScrolls(root){fixScrolls(root).forEach(el=>{
  if(boundFixScrolls.has(el))return;
  const sync=()=>{const max=el.scrollWidth-el.clientWidth;
    el.classList.toggle('is-xscrolled',el.scrollLeft>2);
    el.classList.toggle('is-xscrollable',max>2);
    el.classList.toggle('is-xend',max>2&&el.scrollLeft>=max-2);};
  el.addEventListener('scroll',sync,{passive:true});
  boundFixScrolls.set(el,()=>el.removeEventListener('scroll',sync));sync();});}
/* 连体宽高比例锁定：data-wh-pair="locked" 锁死（无按钮、不可解锁，
   改一值另一按比例联动）；data-wh-pair="toggle" 带 .wh-lock 按钮
   可锁定/解锁（锁定连体+蓝色态，未锁分离）。比例在聚焦/按下时
   按当前 W/H 捕获（宿主换图改值后自动跟新比例）。 */
const boundWhPairs=new Map();
function setupWhPair(pair){
  if(boundWhPairs.has(pair))return;
  const inputs=[...pair.querySelectorAll(':is(.field,.addon) .adv-input')].slice(0,2);
  if(inputs.length<2)return;
  const [w,h]=inputs, btn=pair.querySelector('.wh-lock');
  let ratio=parseFloat(w.value)/parseFloat(h.value);
  const capture=()=>{const a=parseFloat(w.value),b=parseFloat(h.value);
    if(a>0&&b>0)ratio=a/b;};
  const locked=()=>pair.classList.contains('locked');
  const fmt=v=>{let t=v.toFixed(2);if(t.includes('.'))t=t.replace(/0+$/,'').replace(/\.$/,'');return t;};
  const sync=(src,dst,div)=>{if(!locked()||!(ratio>0))return;
    const v=parseFloat(src.value); if(v>0)dst.value=fmt(div?v/ratio:v*ratio);};
  const onW=()=>sync(w,h,true), onH=()=>sync(h,w,false);
  const onBtn=()=>{capture();pair.classList.toggle('locked');
    const on=locked();btn.classList.toggle('on',on);
    btn.setAttribute('aria-pressed',String(on));
    btn.setAttribute('aria-label',on?'解锁长宽比':'锁定长宽比');};
  w.addEventListener('input',onW);h.addEventListener('input',onH);
  pair.addEventListener('focusin',capture);
  pair.addEventListener('pointerdown',capture,true);
  if(btn)btn.addEventListener('click',onBtn);
  boundWhPairs.set(pair,()=>{w.removeEventListener('input',onW);
    h.removeEventListener('input',onH);pair.removeEventListener('focusin',capture);
    pair.removeEventListener('pointerdown',capture,true);
    if(btn)btn.removeEventListener('click',onBtn);boundWhPairs.delete(pair);});
}
function initWhPairs(root){const scope=root&&root.querySelectorAll?root:document;
  const els=[...scope.querySelectorAll('[data-wh-pair]')];
  if(root&&root.matches&&root.matches('[data-wh-pair]'))els.unshift(root);
  els.forEach(setupWhPair);}

/* 全屏真尺寸预览（v4.15.53）：克隆内容进覆盖层，真全屏优先、
   被拒 fixed 铺满兜底；Esc/退出钮关闭，焦点还给触发钮。
   opts:{title, emOff, returnFocus}；content 为节点（克隆）或 HTML。 */
function openTrueFullscreen(content,opts){
  opts=opts||{};
  document.querySelectorAll('.true-fullscreen').forEach(n=>n.remove());
  let portal=document.querySelector('.see-ui.see-portal');
  if(!portal){portal=document.createElement('div');portal.className='see-ui see-portal';document.body.appendChild(portal);}
  const ov=document.createElement('div');
  ov.className='true-fullscreen'+(opts.emOff?' em-off':'');
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',opts.title||'全屏预览');
  const head=document.createElement('div');head.className='true-fullscreen-head';
  const title=document.createElement('span');title.textContent=opts.title||'全屏预览';
  const close=document.createElement('button');close.type='button';close.className='true-fullscreen-close';
  close.innerHTML=iconSVG('close',{size:16,weight:400})+'退出全屏';
  head.append(title,close);
  const view=document.createElement('div');view.className='true-fullscreen-view';view.tabIndex=0;
  if(content&&content.nodeType===1)view.appendChild(content.cloneNode(true));
  else view.innerHTML=content||'';
  ov.append(head,view);portal.appendChild(ov);
  let entered=false;
  const cleanup=()=>{document.removeEventListener('fullscreenchange',onFs);
    document.removeEventListener('keydown',onKey,true);ov.remove();
    if(opts.returnFocus&&opts.returnFocus.focus)opts.returnFocus.focus();};
  const onFs=()=>{if(document.fullscreenElement===ov)entered=true;
    else if(entered)cleanup();};
  const onKey=e=>{if(e.key==='Escape'&&!document.fullscreenElement)cleanup();};
  document.addEventListener('fullscreenchange',onFs);
  document.addEventListener('keydown',onKey,true);
  close.addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen();else cleanup();});
  if(ov.requestFullscreen)ov.requestFullscreen().catch(()=>{});
  close.focus();
  return ov;
}
function initTrueFullButtons(root){
  (root&&root.querySelectorAll?root:document).querySelectorAll('[data-true-full]').forEach(btn=>{
    if(btn.dataset.trueFullInit)return;btn.dataset.trueFullInit='1';
    btn.addEventListener('click',()=>{
      const host=btn.closest('.true-preview');if(!host)return;
      const inner=host.querySelector('.true-preview-inner');if(!inner)return;
      const badge=host.querySelector('.true-preview-badge');
      openTrueFullscreen(inner,{title:badge?badge.textContent.trim():'全屏预览',
        emOff:!!btn.closest('.em-off'),returnFocus:btn});
    });
  });
}

/* 边距 MarginInput（Figma 式，v4.15.53）：收起=左右/上下两框
   （改左右同步左=右、改上下同步上=下）；右侧联动钮展开四边
   左/上/右/下逐边改，展开态钮蓝色；收起时右=左、下=上。
   宿主听 root 的 input/change（detail={left,top,right,bottom,unit}），
   或读 data-left/top/right/bottom。marginHTML(size,values,opts)
   生成标记，init 自动绑定 [data-margin-input]。
   可选单位下拉（v4.15.90，同段间距尾部单位下拉形）：opts.units
   如 ['mm','%','px']、opts.unit 当前单位，一组边距共一个单位；
   框内与 data-* 都是当前单位的显示值，换算口径（% 的基准、
   px 的基准、默认单位）由宿主定——切单位时库只派发 root 的
   input/change（detail.unit=新单位），宿主把显示值换算改写，
   实际边距不变。无 units 时与旧版逐字同形。 */
function marginHTML(size,values,opts){
  size=pick(size,['small','medium','large'],'small');
  values=values||{};opts=opts||{};
  const v=k=>{const n=parseFloat(values[k]);return isFinite(n)?n:0;};
  const min=opts.min!=null?' min="'+opts.min+'"':'', max=opts.max!=null?' max="'+opts.max+'"':'';
  const step=' step="'+(opts.step!=null?opts.step:1)+'"';
  const units=Array.isArray(opts.units)?opts.units.filter(u=>typeof u==='string'&&u):[];
  const unit=units.indexOf(opts.unit)>=0?opts.unit:units[0];
  const fld=(side,icon,label,val)=>'<span class="field margin-fld margin-'+side+'" data-size="'+size+'"><span class="pre" data-drag title="左右拖动调节">'+iconSVG(icon,{size:16,weight:400})+'</span><input class="adv-input" type="number" data-margin-side="'+side+'" value="'+val+'"'+min+max+step+' aria-label="'+label+'"></span>';
  const unitHTML=units.length?'<span class="field select-only margin-unit" data-size="'+size+'"><select class="addon-select" data-margin-unit aria-label="边距单位" title="边距单位">'
    +units.map(u=>'<option value="'+escHTML(u)+'"'+(u===unit?' selected':'')+'>'+escHTML(u)+'</option>').join('')+'</select></span>':'';
  return '<div class="margin-input'+(units.length?' has-unit':'')+'" data-margin-input data-size="'+size+'" role="group" aria-label="'+escHTML(opts.label||'边距')+'" data-left="'+v('left')+'" data-top="'+v('top')+'" data-right="'+v('right')+'" data-bottom="'+v('bottom')+'"'+(units.length?' data-unit="'+escHTML(unit)+'"':'')+'>'
    +fld('h','margin-horizontal','左右边距',v('left'))
    +fld('v','margin-vertical','上下边距',v('top'))
    +fld('left','margin-left','左边距',v('left'))
    +fld('top','margin-top','上边距',v('top'))
    +fld('right','margin-right','右边距',v('right'))
    +fld('bottom','margin-bottom','下边距',v('bottom'))
    +unitHTML
    +'<button type="button" class="margin-link" aria-expanded="false" aria-label="展开四边边距" title="展开四边边距">'+iconSVG('margin-all',{size:16,weight:400})+'</button></div>';
}
const boundMargins=new Map();
function setupMarginInput(rootEl){
  if(boundMargins.has(rootEl))return;
  const inp={};rootEl.querySelectorAll('[data-margin-side]').forEach(i=>inp[i.dataset.marginSide]=i);
  const btn=rootEl.querySelector('.margin-link');if(!btn||!inp.left)return;
  const unitSel=rootEl.querySelector('[data-margin-unit]');
  if(unitSel)rootEl.classList.add('has-unit'); // 手写标记漏加类时补齐（不用 :has，兼容版 CSS 无 :has）
  const num=i=>{const n=parseFloat(i.value);return isFinite(n)?Math.max(parseFloat(i.min)||0,n):0;};
  const vals=()=>({left:num(inp.left),top:num(inp.top),right:num(inp.right),bottom:num(inp.bottom),
    unit:unitSel?unitSel.value:(rootEl.dataset.unit||undefined)});
  const emit=()=>{const d=vals();['left','top','right','bottom'].forEach(k=>rootEl.dataset[k]=d[k]);
    rootEl.dispatchEvent(new CustomEvent('input',{bubbles:true,detail:d}));
    rootEl.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:d}));};
  const onPair=pair=>()=>{const v=num(inp[pair]);
    if(pair==='h'){inp.left.value=v;inp.right.value=v;}else{inp.top.value=v;inp.bottom.value=v;}emit();};
  const onSide=side=>()=>{inp[side==='left'||side==='right'?'h':'v'].value=num(inp[side]);emit();};
  const handlers=[['h',onPair('h')],['v',onPair('v')],['left',onSide('left')],['top',onSide('top')],['right',onSide('right')],['bottom',onSide('bottom')]];
  handlers.forEach(([k,fn])=>inp[k].addEventListener('input',fn));
  const onBtn=()=>{const open=rootEl.classList.toggle('expanded');
    btn.classList.toggle('on',open);btn.setAttribute('aria-expanded',String(open));
    const lab=open?'收起为左右/上下边距':'展开四边边距';
    btn.setAttribute('aria-label',lab);btn.title=lab;
    if(open){inp.left.value=num(inp.h);inp.right.value=num(inp.h);inp.top.value=num(inp.v);inp.bottom.value=num(inp.v);}
    else{inp.right.value=num(inp.left);inp.bottom.value=num(inp.top);inp.h.value=num(inp.left);inp.v.value=num(inp.top);}
    emit();};
  btn.addEventListener('click',onBtn);
  const onUnit=unitSel?()=>{rootEl.dataset.unit=unitSel.value;emit();}:null;
  if(unitSel)unitSel.addEventListener('change',onUnit);
  boundMargins.set(rootEl,()=>{handlers.forEach(([k,fn])=>inp[k].removeEventListener('input',fn));
    btn.removeEventListener('click',onBtn);
    if(unitSel)unitSel.removeEventListener('change',onUnit);
    boundMargins.delete(rootEl);});
}
function initMarginInputs(root){const scope=root&&root.querySelectorAll?root:document;
  const els=[...scope.querySelectorAll('[data-margin-input]')];
  if(root&&root.matches&&root.matches('[data-margin-input]'))els.unshift(root);
  els.forEach(setupMarginInput);}

function initSeeUI(root){
  portalHostLayers(root||document);
  initTrueFullButtons(root);
  fieldsIn(root||document).forEach(initField);
  initFixScrolls(root);
  initWhPairs(root);
  initMarginInputs(root);
  (root||document).querySelectorAll&&((root||document).querySelectorAll('.em-text')||[]).forEach(emAlign);
}
/* 解绑 root 内（或全部）字段：移除全部监听、生成菜单与状态标记，可重新 init。
   返回解绑字段数。宿主移除 DOM 前调用，避免 document/window 监听残留。 */
function destroySeeUI(root){
  let n=0;
  fieldsIn(root).forEach(field=>{
    const ctx=boundFields.get(field);
    if(!ctx) return;
    ctx.cleanups.slice().reverse().forEach(fn=>{ try{fn();}catch(_){} });
    ctx.listeners.forEach(([t,type,fn,opts])=>t.removeEventListener(type,fn,opts));
    boundFields.delete(field);
    delete field.dataset.seeInit;
    field.classList.remove('dragging');
    n++;
  });
  (root&&root.querySelectorAll?[...root.querySelectorAll('[data-wh-pair]')]:[...boundWhPairs.keys()]).forEach(el=>{const off=boundWhPairs.get(el);if(off)off();});
  (root&&root.querySelectorAll?[...root.querySelectorAll('[data-margin-input]')]:[...boundMargins.keys()]).forEach(el=>{const off=boundMargins.get(el);if(off)off();});
  restoreHostLayers(root);
  fixScrolls(root).forEach(el=>{const off=boundFixScrolls.get(el);
    if(off){off();boundFixScrolls.delete(el);}
    el.classList.remove('is-xscrolled','is-xscrollable','is-xend');});
  if(!boundFields.size){
    document.querySelectorAll&&document.querySelectorAll('[data-see-measure]').forEach(s=>s.remove&&s.remove());
  }
  return n;
}
window.SeeUI = {init:initSeeUI, destroy:destroySeeUI, version:'4.15.105', iconSVG, icons:ICONS, iconWeights:ICON_WEIGHTS, iconGlyphStrokes:ICON_GLYPH_STROKES, fieldHTML, selectHTML, labeledHTML, emTextHTML, emAlign, emShift, setLocked:setFieldLocked, dragValue:bindDragValue, inputSelection:bindInputSelection, lengthUnitGroups:LENGTH_UNIT_GROUPS, physHeightUnit, trueFullscreen:openTrueFullscreen, marginHTML,
  color:{parse:parseColor,hsvToRgb,rgbToHsv,rgbToHsl,hslToRgb,rgbToHex}};
if(document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', ()=>initSeeUI());
else initSeeUI();
})();
