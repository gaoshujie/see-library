/* SEE 组件库共享脚本：图标/字段/选择等行为；演示区初始化自动跳过 */
window.SEE_UI=window.SEE_UI||{};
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
['eye-off','隐藏','文件与内容','闭眼 eye off hide','<path d="M4 4l16 16M9.9 6.3A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.5M6.6 8A16.4 16.4 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.2 3.3-.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>','<path d="M3.2 2.5 21.5 20.8l-1.7 1.7-2.9-2.9A12.6 12.6 0 0 1 12 20.6C5.2 20.6 1.4 14.6 1 13.6c.2-.5 1.4-2.7 3.7-4.7L1.5 5.7zM8.8 8.6A12 12 0 0 0 4.2 13c1.2 1.7 3.8 4.4 7.8 4.4.8 0 1.6-.1 2.3-.3l-2.5-2.5a3.6 3.6 0 0 1-3-3.6c0-.5.1-1 .3-1.4zM12 3.4c6.8 0 10.6 6 11 7-.2.5-1.2 2.3-3.1 4.1l-2.3-2.3c.9-.8 1.6-1.5 2-2-1.2-1.7-3.8-4.4-7.6-4.4-.7 0-1.3.1-1.9.2L7.7 3.6c1.3-.1 2.7-.2 4.3-.2Z"/>'],
['grid','网格','界面与工具','宫格 grid apps','<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>','<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>'],
['list','列表','界面与工具','清单 list','<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>','<circle cx="4" cy="6" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="4" cy="18" r="1.8"/><rect x="8" y="4.8" width="13" height="2.4" rx="1.2"/><rect x="8" y="10.8" width="13" height="2.4" rx="1.2"/><rect x="8" y="16.8" width="13" height="2.4" rx="1.2"/>'],
['layout','布局','界面与工具','版式 layout','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>','<path fill-rule="evenodd" d="M3 3h18v18H3zm2.4 2.4v2.8h13.2V5.4zm0 5.2v8h2.8v-8zm5.2 0v8h7.6v-8z"/>'],
['sidebar','侧栏','界面与工具','侧边栏 sidebar','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>','<path fill-rule="evenodd" d="M3 3h18v18H3zm2.4 2.4v13.2h2.8V5.4zm5.2 0v13.2h7.6V5.4z"/>'],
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
['building','建筑','界面与工具','公司 building office','<path d="M6 21V4h9v17M15 9h4v12M3 21h18M9 8h3M9 12h3M9 16h3"/>','<path fill-rule="evenodd" d="M5 2h11v20H5zm11 6h5v14h-5zM2 20h20v2H2zM8 6h3v2.4H8zm0 4.5h3v2.4H8zm0 4.5h3v2.4H8z"/>']

];
const ICON_MAP=Object.fromEntries(ICONS.map(i=>[i[0],i]));
/* 汉字笔画基准：只参考「十」原粗细，不再加粗。
   Regular 400 约0.07em（1000网格70）；500/700/900 按「十」笔画
   随字重的比例约84/113/141。换算到24画布：笔画×24/1000。 */
const ICON_GLYPH_STROKES={400:70,500:84,700:113,900:141};
const ICON_WEIGHTS={400:1.68,500:2.02,700:2.71,900:3.38};
function iconSVG(name,opts){
  if(typeof opts==='string') opts={style:opts};
  opts=opts||{};
  const item=ICON_MAP[name]; if(!item) return '';
  const style=opts.style==='filled'?'filled':'outline';
  const size=opts.size||16;
  const weight=ICON_WEIGHTS[opts.weight]?+opts.weight:400;
  const body=item[style==='filled'?5:4];
  const paint=style==='filled'
    ? 'fill="currentColor" stroke="none"'
    : 'fill="none" stroke="currentColor" stroke-width="'+ICON_WEIGHTS[weight]+'" stroke-linecap="round" stroke-linejoin="round"';
  if(opts.standalone)
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size
      +'" viewBox="0 0 24 24" '+paint+'>'+body+'</svg>';
  return '<svg class="see-icon'+(opts.class?' '+opts.class:'')+'" data-icon-size="'+size+'" data-icon-weight="'+weight
    +'" style="font-size:'+size+'px" viewBox="0 0 24 24" '+paint
    +' aria-hidden="true" focusable="false">'+body+'</svg>';
}
const ICON_DRAG = iconSVG('drag');
/* 用户导出的上下箭头 SVG（8×12），下箭头为上箭头翻转 */
const ICON_UP   = '<svg viewBox="0 0 12 8"><path d="M3 5.5L6 2L9 5.5H3Z" fill="currentColor"/></svg>';
const ICON_DOWN = '<svg viewBox="0 0 12 8"><path d="M3 2.5L6 6L9 2.5H3Z" fill="currentColor"/></svg>';
const ICON_CHEV = '<svg viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6l3 3 3-3"/></svg>';
/* 视角语义图标（第一页定版，不可换成通用图标）：角的两边 + 弧 */
const ICON_ANGLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.68" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4.5 5.5 12 20 19.5"/><path d="M12.6 8.3a7.6 7.6 0 0 1 0 7.4"/></svg>';

function stepperHTML(){
  return '<span class="stepper">' +
    '<button type="button" class="up" aria-label="增加"><span class="ic">'+ICON_UP+'</span></button>' +
    '<button type="button" class="down" aria-label="减少"><span class="ic">'+ICON_DOWN+'</span></button></span>';
}
function fieldHTML(size, type, value, variant){
  const vc = variant==='white' ? ' white' : variant==='white-shadow' ? ' white-shadow' : '';
  const drag = '<span class="drag" title="按住左右拖动调节">'+ICON_DRAG+'</span>';
  if(type==='slider') return '<div class="field slider-type'+vc+'" data-size="'+size+'" data-type="slider">' +
    drag + '<input class="slider-val" value="'+value+'">' +
    '<span class="slider-divider"></span>' +
    '<span class="slider-wrap"><input type="range" class="slider" min="0" max="100" step="1" value="50"></span></div>';
  if(type==='firstpage') return '<div class="field firstpage'+vc+'" data-size="'+size+'" data-type="firstpage">' +
    '<span class="drag" title="按住左右拖动调节">'+ICON_ANGLE+'</span>' +
    '<input value="'+value+'" aria-label="视角数值">' + stepperHTML() +
    '<button type="button" class="unit unit-box" aria-haspopup="listbox"><span class="unit-label">角分</span>'+ICON_CHEV+'</button></div>';
  const tail = stepperHTML() + (type==='unit'
    ? '<button type="button" class="unit"><span class="unit-label">%</span>'+ICON_CHEV+'</button>' : '');
  return '<div class="field'+vc+'" data-size="'+size+'" data-type="'+type+'">' +
    drag + '<input value="'+value+'">' + tail + '</div>';
}

/* 标签位置包装：pos='top' 上标签 / 'left' 左标签，inner 为任意 field */
function labeledHTML(size, pos, label, inner, opts){
  opts = opts || {};
  const req = opts.required ? '<span class="req" aria-hidden="true">*</span>' : '';
  const lock = opts.lock ? '<button type="button" class="lab-lock'+(opts.locked?' on':'')
    +'" aria-label="'+(opts.locked?'已锁定，点击解锁':'未锁定，点击锁定')+'" aria-pressed="'+!!opts.locked+'">'
    + iconSVG(opts.locked?'lock':'unlock') + '</button>' : '';
  const help = opts.help ? '<div class="help'+(opts.error?' err':'')+'">'+opts.help+'</div>' : '';
  return '<div class="labeled'+(pos==='left'?' left':'')+'" data-size="'+size+'">'
    + '<span class="lab">'+req+label+lock+'</span>'
    + '<div style="flex:1;min-width:0">'+inner+help+'</div></div>';
}

/* ---------- 选择框：下拉组件（单选/带图标/可搜索/多选） ----------
   点开弹框选，不循环切换；选中项蓝色+对勾；不可选项灰色点不动；
   键盘：上下键打开并移动、回车/空格确认、Esc 关闭回焦点、Home/End 首尾；
   多选点选不关菜单，框内显示“已选 N 项”；可搜索在菜单顶部过滤。 */
const ICON_LIST = iconSVG('list');
function selectHTML(size, variant, kind, value, state){
  const vc = variant==='white' ? ' white' : variant==='white-shadow' ? ' white-shadow' : '';
  const st = state==='disabled' ? ' disabled' : state==='error' ? ' error'
    : state==='placeholder' ? ' placeholder' : '';
  const icon = kind==='icon' ? '<span class="select-icon">'+ICON_LIST+'</span>' : '';
  return '<div class="field select-field'+vc+st+(kind==='icon'?' has-icon':'')+'" data-size="'+size
    +'" data-type="select" data-kind="'+kind+'"'+(state?' data-state="'+state+'"':'')+'>'
    + '<button type="button" class="select-btn" aria-haspopup="listbox" aria-expanded="false"'
    + (state==='error' ? ' aria-invalid="true"' : '') + '>'
    + icon + '<span class="select-value">'+value+'</span>'
    + '<span class="chev">'+ICON_CHEV+'</span></button>'
    + '<div class="select-menu" role="listbox"'
    + (kind==='multi' ? ' aria-multiselectable="true"' : '') + '></div></div>';
}
function setupSelect(field){
  const kind = field.dataset.kind || 'single';
  const btn = field.querySelector('.select-btn');
  const valueEl = field.querySelector('.select-value');
  const menu = field.querySelector('.select-menu');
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
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'select-option';
    b.setAttribute('role','option');
    b.dataset.label = label;
    if(i === disabledIdx) b.disabled = true;
    b.innerHTML = (kind==='multi' ? '<span class="opt-box"></span>' : '')
      + '<span class="opt-label">'+label+'</span><span class="opt-check">✓</span>';
    menu.insertBefore(b, emptyEl);
    return b;
  });
  function update(){
    optBtns.forEach((b,i)=>{
      const on = selected.has(i);
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      const box = b.querySelector('.opt-box');
      if(box) box.textContent = on ? '✓' : '';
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
    btn.setAttribute('aria-expanded','false');
  }
  function open(focusIdx){
    document.querySelectorAll('.field.select-field.open').forEach(f=>{
      if(f !== field){
        f.classList.remove('open');
        const b = f.querySelector('.select-btn');
        if(b) b.setAttribute('aria-expanded','false');
      }
    });
    field.classList.add('open');
    btn.setAttribute('aria-expanded','true');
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
  btn.addEventListener('click', e=>{
    e.stopPropagation();
    field.classList.contains('open') ? close() : open();
  });
  btn.addEventListener('keydown', e=>{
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
  menu.addEventListener('click', e=>{
    e.stopPropagation();
    const b = e.target.closest('.select-option');
    if(!b || b.disabled) return;
    const i = optBtns.indexOf(b);
    if(kind==='multi'){
      selected.has(i) ? selected.delete(i) : selected.add(i);
      update(); /* 多选不关菜单 */
    } else {
      selected.clear(); selected.add(i);
      update(); close(); btn.focus();
    }
  });
  menu.addEventListener('keydown', e=>{
    const list = visibleEnabled();
    const idx = list.indexOf(document.activeElement);
    if(e.key==='ArrowDown' || e.key==='ArrowUp'){
      e.preventDefault();
      if(!list.length) return;
      const next = e.key==='ArrowDown'
        ? list[Math.min(list.length-1, idx+1)] : list[Math.max(0, idx-1)];
      next.focus();
    } else if(e.key==='Home'){ e.preventDefault(); list[0] && list[0].focus(); }
    else if(e.key==='End'){ e.preventDefault(); list[list.length-1] && list[list.length-1].focus(); }
    else if(e.key==='Escape'){ e.preventDefault(); close(); btn.focus(); }
    else if(e.key==='Tab'){ close(); }
  });
  if(searchInput){
    searchInput.addEventListener('input', ()=>filter(searchInput.value.trim()));
    searchInput.addEventListener('click', e=>e.stopPropagation());
  }
  document.addEventListener('click', e=>{
    if(!field.contains(e.target)) close();
  });
  update();
}

/* 演示区：主网格 / 滑杆 / 状态行，灰底与白底共用同一套生成 */
const SIZES = [['small','小 26'],['medium','中 32'],['large','大 40']];
function buildMainGrids(variant){
  const suffix = variant ? '-'+variant : '';
  const grid = document.getElementById('grid-main'+suffix);
  SIZES.forEach(([size,label])=>{
    grid.insertAdjacentHTML('beforeend',
      '<div class="rowlab">'+label+'</div>' +
      '<div>'+fieldHTML(size,'icon','160%',variant)+'</div>' +
      '<div>'+fieldHTML(size,'unit','80',variant)+'</div>');
  });
  const gridSlider = document.getElementById('grid-slider'+suffix);
  SIZES.forEach(([size,label])=>{
    gridSlider.insertAdjacentHTML('beforeend',
      '<div class="rowlab">'+label+'</div><div>'+fieldHTML(size,'slider','50%',variant)+'</div>');
  });
  const gridFirst = document.getElementById('grid-firstpage'+suffix);
  SIZES.forEach(([size,label])=>{
    gridFirst.insertAdjacentHTML('beforeend',
      '<div class="rowlab">'+label+'</div><div>'+fieldHTML(size,'firstpage','274.873',variant)+'</div>');
  });
  const gridLabel = document.getElementById('grid-label'+suffix);
  if(gridLabel){SIZES.forEach(([size,label])=>{
    gridLabel.insertAdjacentHTML('beforeend',
      '<div class="rowlab">输入 '+label+'</div>'
      + '<div>'+labeledHTML(size,'top','行高',fieldHTML(size,'icon','160%',variant),{required:true})+'</div>'
      + '<div>'+labeledHTML(size,'left','行高',fieldHTML(size,'icon','160%',variant),{required:true})+'</div>');
  });
  SIZES.forEach(([size,label])=>{
    gridLabel.insertAdjacentHTML('beforeend',
      '<div class="rowlab">下拉 '+label+'</div>'
      + '<div>'+labeledHTML(size,'top','字重',selectHTML(size,variant,'single','选项一'))+'</div>'
      + '<div>'+labeledHTML(size,'left','字重',selectHTML(size,variant,'single','选项一'))+'</div>');
  });
  gridLabel.insertAdjacentHTML('beforeend',
    '<div class="rowlab">首页面型 大</div>'
    + '<div>'+labeledHTML('large','top','视角',fieldHTML('large','firstpage','274.873',variant),{lock:true})+'</div>'
    + '<div>'+labeledHTML('large','left','视角',fieldHTML('large','firstpage','274.873',variant),{lock:true,locked:true})+'</div>');}
  /* 状态只演示不可用：默认/移入/操作在上方输入框上直接可见，不重复摆行 */
  const mountAttr = variant==='white' ? 'data-mount-w' : variant==='white-shadow' ? 'data-mount-ws' : 'data-mount';
  document.querySelector('['+mountAttr+'="disabled"]').innerHTML =
    fieldHTML('small','icon','34%',variant);
  document.querySelector('['+mountAttr+'="disabled"] .field').classList.add('disabled');
}
if(document.getElementById('grid-main')){buildMainGrids('');buildMainGrids('white');buildMainGrids('white-shadow');}
/* lab-lock toggle：标签旁锁按钮点按切换锁定态 */
document.addEventListener('click', e=>{
  const b=e.target.closest('.lab-lock'); if(!b) return;
  const on=b.classList.toggle('on');
  b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', on?'已锁定，点击解锁':'未锁定，点击锁定');
  b.innerHTML=iconSVG(on?'lock':'unlock');
});

/* 选择框演示区：灰底/白底各一份，三档 × 全部类型与状态 */
(function(){
  const sizes=[['small','小'],['medium','中'],['large','大']];
  function chkRow(variant,size){
    const vc=variant==='white'?' white':'';
    return '<div class="choice-row">'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="checkbox">未选</label>'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="checkbox" checked>已选</label>'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="checkbox" data-indeterminate="1">半选</label>'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="checkbox" checked disabled>禁用</label></div>';
  }
  function radioRow(variant,size){
    const vc=variant==='white'?' white':'';
    const name='radio-'+(variant||'grey')+'-'+size;
    return '<div class="choice-row">'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="radio" name="'+name+'">未选</label>'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="radio" name="'+name+'" checked>已选</label>'
      +'<label class="chk'+vc+'" data-size="'+size+'"><input type="radio" name="'+name+'" disabled>禁用</label></div>';
  }
  function switchRow(variant,size){
    const vc=variant==='white'?' white':'';
    return '<div class="choice-row">'
      +'<button type="button" class="switch'+vc+'" data-size="'+size+'" role="switch" aria-checked="false" aria-label="关"></button>'
      +'<button type="button" class="switch on'+vc+'" data-size="'+size+'" role="switch" aria-checked="true" aria-label="开"></button>'
      +'<button type="button" class="switch on'+vc+'" data-size="'+size+'" role="switch" aria-checked="true" aria-label="禁用" disabled></button></div>';
  }
  function segHTML(variant,size,disabled){
    const vc=variant==='white'?' white':'';
    return '<div class="seg'+vc+(disabled?' disabled':'')+'" data-size="'+size+'" role="group" aria-label="分段选择">'
      +'<button type="button" class="on" aria-pressed="true"'+(disabled?' disabled':'')+'>左</button>'
      +'<button type="button" aria-pressed="false"'+(disabled?' disabled':'')+'>中</button>'
      +'<button type="button" aria-pressed="false"'+(disabled?' disabled':'')+'>右</button></div>';
  }
  function build(id,variant){
    const g=document.getElementById(id); if(!g) return;
    const row=(label,cells)=>'<div class="rowlab">'+label+'</div>'
      +cells.map(c=>'<div>'+c+'</div>').join('');
    g.insertAdjacentHTML('beforeend',
      '<div></div><div class="hd">小 26</div><div class="hd">中 32</div><div class="hd">大 40</div>'
      +row('下拉单选',sizes.map(([z])=>selectHTML(z,variant,'single','选项一')))
      +row('带图标下拉',sizes.map(([z])=>selectHTML(z,variant,'icon','左对齐')))
      +row('可搜索下拉',sizes.map(([z])=>selectHTML(z,variant,'search','选项二')))
      +row('多选下拉',sizes.map(([z])=>selectHTML(z,variant,'multi','已选 2 项')))
      +row('下拉状态',[selectHTML('small',variant,'single','选项一','disabled'),
                        selectHTML('medium',variant,'single','选项一','error'),
                        selectHTML('large',variant,'single','请选择','placeholder')])
      +row('勾选',sizes.map(([z])=>chkRow(variant,z)))
      +row('单选',sizes.map(([z])=>radioRow(variant,z)))
      +row('开关',sizes.map(([z])=>switchRow(variant,z)))
      +row('分段选择',sizes.map(([z])=>segHTML(variant,z,false)))
      +row('分段状态',[segHTML(variant,'small',true),segHTML(variant,'medium',true),segHTML(variant,'large',true)])
    );
  }
  build('grid-select','');
  build('grid-select-white','white');
  document.querySelectorAll('[data-indeterminate]').forEach(i=>{ i.indeterminate=true; });
})();

/* ---------- 行为 ---------- */
const FONT_MM = 4.2; /* 演示字号，段间距换算基准 */
function parseNum(v){ const n = parseFloat(String(v).replace('%','')); return isNaN(n)?0:n; }

document.querySelectorAll('.field').forEach(field=>{
  const input = field.querySelector('input:not(.slider)');
  /* 不可用：控件全部禁用且不绑任何行为，移入/点击/键盘都无反应 */
  if(field.classList.contains('disabled')){
    field.setAttribute('aria-disabled','true');
    field.querySelectorAll('input,button').forEach(el=>{ el.disabled = true; });
    return;
  }
  const type = field.dataset.type;
  if(type === 'select'){ setupSelect(field); return; }
  const isPercent = type === 'icon' || type === 'slider';
  let unit = type === 'firstpage' ? '角分' : '%';

  function clamp(v){
    if(type==='slider') return Math.min(100, Math.max(0, v));
    if(type==='icon') return Math.min(300, Math.max(0, v));
    return Math.max(0, v);
  }
  const sliderEl = field.querySelector('input.slider');
  function syncSlider(v){
    if(!sliderEl) return;
    sliderEl.value = v;
    sliderEl.style.background =
      'linear-gradient(to right,var(--blue) '+v+'%,#e2e6ee '+v+'%)';
  }
  /* 选择状态记账（显式记录，不靠按下前实际选区推断）：
     null 未进入 / 'all' 全选 / 'caret' 只有光标 / 'partial' 局部高亮。
     不交替：未进入时点一下全选；已进入后点一下变光标，
     之后再点还是光标（落到点的位置），不会又变全选。
     显式状态不受快速连点时浏览器双击选词的影响，
     双击的原生选词也在 dblclick 时恢复回记账的选区。 */
  let suppressFocusSelect = false;
  let selectionMode = null;
  let lastSelectionRange = null;
  const rememberSelection = (mode, start, end)=>{
    selectionMode = mode;
    lastSelectionRange = [start, end];
  };
  const syncSelectionMode = ()=>{
    if(document.activeElement !== input){
      selectionMode = null; lastSelectionRange = null; return;
    }
    const a = input.selectionStart, b = input.selectionEnd;
    if(a === null || b === null){ selectionMode = null; lastSelectionRange = null; return; }
    rememberSelection(a === b ? 'caret'
      : (a === 0 && b === input.value.length ? 'all' : 'partial'), a, b);
  };
  function show(v){
    v = clamp(type === 'firstpage' ? Math.round(v*1000)/1000 : Math.round(v));
    input.value = isPercent ? v+'%' : String(v);
    syncSlider(v);
    /* 程序改值会把选区冲成光标：状态同步为 caret（未聚焦则 null）；
       已进入时下一次点击仍是光标，不交替回全选；
       需要保留选区的调用方随后自行恢复并 sync */
    if(document.activeElement === input)
      rememberSelection('caret', input.value.length, input.value.length);
    else { selectionMode = null; lastSelectionRange = null; }
    return v;
  }
  if(sliderEl){
    syncSlider(parseNum(input.value));
    sliderEl.addEventListener('input', ()=>show(parseFloat(sliderEl.value)));
  }
  /* 百分比与文字选择（现行规则）：
     · % 一直显示（上下键/步进/拖动都保留）；局部改一位 % 不消失
       （34% 选 4 改 5 立刻 35%）；只有全选重输时输入中是纯数字，
       完成（回车/失焦）自动补回 %；
     · 第一次点进输入区全选；再点光标落到点的位置；之后再点还是
       光标，不交替回全选；拖选到东西高亮那一块（如只选 160% 的 0），
       之后点一下变光标；拖动没选中任何东西，松开全选；
     · 按下瞬间只出光标，松开按规则定选区；键盘 Tab 进入全选；
       上下键/回车改值保留原选区。位移 ≤4px 算点击，>4px 算拖动；
     · 状态以显式 selectionMode 记账，不看按下前实际选区，
       双击原生选词会被恢复回记账选区。 */
  {
    let downX=null, downY=null, anchor=null, bounds=null;
    let wasFocused=false, modeBefore=null;
    /* 字符位置实测：镜像 span 复制输入框全部字体样式（含等宽数字
       tabular-nums/字距），用 Range 量每个字符边界的真实渲染宽度；
       按下时量一次缓存，拖动全程用同一组边界，选区不偏移不跳。
       （canvas measureText 量不到等宽数字，不可用。） */
    const measureBounds = ()=>{
      const cs=getComputedStyle(input);
      let span=measureBounds.span;
      if(!span){
        span=measureBounds.span=document.createElement('span');
        span.setAttribute('aria-hidden','true');
        span.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
        document.body.appendChild(span);
      }
      span.style.fontFamily=cs.fontFamily;
      span.style.fontSize=cs.fontSize;
      span.style.fontWeight=cs.fontWeight;
      span.style.fontStyle=cs.fontStyle;
      span.style.fontVariantNumeric=cs.fontVariantNumeric;
      span.style.letterSpacing=cs.letterSpacing;
      span.style.textTransform=cs.textTransform;
      span.textContent=input.value;
      const out=[0];
      const node=span.firstChild;
      if(node){
        const range=document.createRange();
        for(let i=1;i<=input.value.length;i++){
          range.setStart(node,0); range.setEnd(node,i);
          out.push(range.getBoundingClientRect().width);
        }
      }
      return out;
    };
    const caretIndex = clientX=>{
      const rect=input.getBoundingClientRect();
      const cs=getComputedStyle(input);
      const x=clientX-rect.left
        -parseFloat(cs.borderLeftWidth||0)
        -parseFloat(cs.paddingLeft||0)
        +(input.scrollLeft||0);
      let best=0, bestDist=Infinity;
      for(let i=0;i<bounds.length;i++){
        const d=Math.abs(bounds[i]-x);
        if(d<bestDist){ bestDist=d; best=i; }
      }
      return best;
    };
    /* 松开时选区怎么定：'all' 全选 / 'caret' 落光标 / 'partial' 保留拖选高亮。
       点击不交替：未进入（prevMode 为 null）→ 全选；
       已进入（全选/局部高亮/只有光标）→ 落光标，之后再点还是光标。 */
    const releaseAction = (moved, anchorPos, curPos, prevMode)=>{
      if(moved > 4) return anchorPos === curPos ? 'all' : 'partial';
      return prevMode === null ? 'all' : 'caret';
    };
    input.addEventListener('pointerdown', e=>{
      if(e.button !== undefined && e.button !== 0) return;
      suppressFocusSelect=true; /* 鼠标进入：focus 不全选，松开再按规则定 */
      /* 按下前状态：是否已聚焦；看显式记账状态，未聚焦视为未进入 */
      wasFocused = document.activeElement === input;
      modeBefore = wasFocused ? selectionMode : null;
      downX=e.clientX; downY=e.clientY;
      /* 阻止原生拖选/拖字与自定义选区打架；手动聚焦并在落点放光标
         （按下瞬间只出光标，松开才按规则全选/高亮） */
      e.preventDefault();
      if(!wasFocused) input.focus({preventScroll:true});
      bounds=measureBounds();
      anchor=caretIndex(e.clientX);
      input.setSelectionRange(anchor, anchor);
      try{ input.setPointerCapture(e.pointerId); }catch(_){}
    });
    input.addEventListener('pointermove', e=>{
      if(downX===null) return;
      if(Math.hypot(e.clientX-downX, e.clientY-downY)<=4) return;
      const cur=caretIndex(e.clientX);
      input.setSelectionRange(Math.min(anchor,cur), Math.max(anchor,cur),
        cur<anchor?'backward':'forward');
    });
    const reset = ()=>{
      downX=downY=anchor=bounds=null; wasFocused=false; modeBefore=null;
      setTimeout(()=>{ suppressFocusSelect=false; },0);
    };
    input.addEventListener('pointerup', e=>{
      if(downX===null) return;
      const moved=Math.hypot(e.clientX-downX, e.clientY-downY);
      const cur=caretIndex(e.clientX);
      const action=releaseAction(moved, anchor, cur, modeBefore);
      if(action==='all'){
        input.select();
        rememberSelection('all', 0, input.value.length);
      } else if(action==='caret'){
        input.setSelectionRange(anchor, anchor); /* 光标落到点的位置 */
        rememberSelection('caret', anchor, anchor);
      } else {
        const a=Math.min(anchor,cur), b=Math.max(anchor,cur);
        input.setSelectionRange(a, b, cur<anchor?'backward':'forward');
        rememberSelection('partial', a, b); /* 高亮拖的那一块 */
      }
      reset();
    });
    input.addEventListener('pointercancel', ()=>{ reset(); syncSelectionMode(); });
    /* 快速连点会触发双击：原生选词不许改掉记账结果，恢复记账选区 */
    const restoreRecordedSelection = e=>{
      if(selectionMode === null || !lastSelectionRange) return;
      e.preventDefault();
      const len=input.value.length;
      input.setSelectionRange(Math.min(lastSelectionRange[0],len),
        Math.min(lastSelectionRange[1],len));
    };
    input.addEventListener('dblclick', restoreRecordedSelection);
    input.addEventListener('click', e=>{
      if(e.detail > 1) restoreRecordedSelection(e);
    });
  }
  input.addEventListener('focus', ()=>{
    if(isPercent) show(parseNum(input.value));
    if(!suppressFocusSelect){
      input.select(); /* 键盘进入全选；鼠标进入松开时按规则定选区 */
      rememberSelection('all', 0, input.value.length);
    }
  });
  input.addEventListener('blur', ()=>{
    selectionMode = null; lastSelectionRange = null; /* 离开后下次点进重新全选 */
  });
  /* 键盘选字（Shift+方向/Home/End、全选）后同步记账状态 */
  input.addEventListener('keyup', e=>{
    if(e.shiftKey || e.key==='Home' || e.key==='End'
      || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='a'))
      syncSelectionMode();
  });
  if(isPercent){
    /* 改值后恢复选区（夹到新长度内），不把局部选区冲成全选 */
    const showKeepSelection = v=>{
      const s = input.selectionStart, e = input.selectionEnd;
      show(v);
      if(s !== null && e !== null){
        const len = input.value.length;
        input.setSelectionRange(Math.min(s, len), Math.min(e, len));
      }
      syncSelectionMode();
    };
    /* 改字时 % 怎么处理（整块规则）：
       · 局部改一位/插入/删数字：% 没被删就不许消失，立刻保留
         （如选中 34% 的 4 打 5，马上是 35%，不是 35）；
       · 全选重输：输入过程中纯数字，完成（回车/失焦）补回 %；
       · 用户明确删掉 % 本身：暂不强加，完成时再补回。
       用 beforeinput 记改字前的选区，判断这次到底动没动 %。 */
    let beforeEdit = null;
    input.addEventListener('beforeinput', e=>{
      beforeEdit = { value: input.value, start: input.selectionStart,
        end: input.selectionEnd, type: e.inputType || '' };
    });
    input.addEventListener('input', ()=>{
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
      syncSelectionMode(); /* 打字后多为光标：下一次点击仍是光标 */
    });
    /* 键盘上下键：调整数值且 % 一直显示，不进入纯数字输入状态，
       也不强制全选——原来选中的那一位还选中着 */
    input.addEventListener('keydown', e=>{
      if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
        e.preventDefault();
        showKeepSelection(parseNum(input.value) + (e.key === 'ArrowUp' ? 1 : -1));
      } else if(e.key === 'Enter'){
        e.preventDefault();
        showKeepSelection(parseNum(input.value)); /* 输入完成：自动变回 50% 形式 */
      }
    });
    /* 失焦即输入完成：自动补回紧贴数字的 % */
    input.addEventListener('blur', ()=>show(parseNum(input.value)));
  } else {
    input.addEventListener('blur', ()=>show(parseNum(input.value)));
    if(type === 'firstpage'){
      /* 上下键 ±1（Shift ±0.1），回车定版，保留小数 */
      input.addEventListener('keydown', e=>{
        if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
          e.preventDefault();
          const step = (e.shiftKey ? 0.1 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
          show(parseNum(input.value) + step);
        } else if(e.key === 'Enter'){ e.preventDefault(); show(parseNum(input.value)); }
      });
    }
  }
  /* 上下箭头 ±1，保留 % */
  const up = field.querySelector('.stepper .up');
  const down = field.querySelector('.stepper .down');
  if(up) up.addEventListener('click', ()=>show(parseNum(input.value)+1));
  if(down) down.addEventListener('click', ()=>show(parseNum(input.value)-1));
  /* 拖图标调节：等差 1px=1，限位。光标拖完回到开始拖的位置，
     浏览器里只有 Pointer Lock 能做到：锁定期间真光标停在按下处
     但被浏览器隐藏，只读 movementX；退出锁定真光标回按下处。
     锁定期间显示同款 ew-resize 仿真光标（.fake-cursor），
     位置=按下处+累计 movementX/Y，随拖动移动，松手消失。
     锁定失败不做普通拖动兜底：中止本次拖动、恢复原值并明示原因；
     unadjustedMovement 失败（同步/异步）再试普通锁定；
     松手后锁定才生效则立即退出；锁定前后位移统一累计不跳值。
     注意：嵌在不允许 pointer-lock 的 iframe 预览里浏览器会拒绝
     锁定，须在浏览器标签页直接打开本文件才有效。 */
  const drag = field.querySelector('.drag');
  if(drag){
    const status = document.getElementById('lock-status');
    const setStatus = t=>{ if(status) status.textContent = t; };
    /* 仿真光标：全页单例，形状与拖动区 ew-resize 光标一致（黑身白边双向箭头） */
    let fakeCursor = document.querySelector('.fake-cursor');
    if(!fakeCursor){
      fakeCursor = document.createElement('div');
      fakeCursor.className = 'fake-cursor';
      fakeCursor.setAttribute('aria-hidden','true');
      fakeCursor.innerHTML = '<svg width="22" height="14" viewBox="0 0 24 16">'
        + '<path d="M2 8 L7 3 V6 H17 V3 L22 8 L17 13 V10 H7 V13 Z" '
        + 'fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      document.body.appendChild(fakeCursor);
    }
    const showFakeCursor = (x,y)=>{
      fakeCursor.style.left = x + 'px';
      fakeCursor.style.top = y + 'px';
      fakeCursor.style.display = 'block';
    };
    const hideFakeCursor = ()=>{ fakeCursor.style.display = 'none'; };
    drag.addEventListener('pointerdown', e=>{
      if(e.button !== 0) return;
      e.preventDefault();
      drag.classList.add('dragging');
      const v0 = parseNum(input.value);
      let delta = 0, lastX = e.clientX, locked = false, ended = false, failed = false;
      const startX = e.clientX, startY = e.clientY;
      /* 仿真光标位移：锁定后累计 movementX/Y，位置=按下处+累计位移，
         随拖动移动；锁定前真光标可见，位移按 client 坐标差记，
         锁定生效瞬间仿真光标出现在真光标当时位置，不跳 */
      let curDX = 0, curDY = 0;
      const mv = ev=>{
        if(failed) return;
        if(locked){
          delta += ev.movementX || 0;
          curDX += ev.movementX || 0;
          curDY += ev.movementY || 0;
          showFakeCursor(startX + curDX, startY + curDY);
        }
        else {
          delta += ev.clientX - lastX; lastX = ev.clientX;
          curDX = ev.clientX - startX; curDY = ev.clientY - startY;
        }
        show(v0 + delta);
      };
      const cleanup = ()=>{
        hideFakeCursor();
        drag.classList.remove('dragging');
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', end);
        document.removeEventListener('pointerlockchange', lockChange);
        document.removeEventListener('pointerlockerror', lockError);
      };
      const end = ()=>{
        if(ended) return;
        ended = true;
        cleanup();
        if(document.pointerLockElement === drag){
          document.exitPointerLock(); /* 光标回到按下处 */
          setStatus('锁定成功，松手光标已回开始位置');
        }
      };
      const lockChange = ()=>{
        locked = document.pointerLockElement === drag;
        if(locked && ended){ document.exitPointerLock(); return; }
        if(locked){ lastX = null; showFakeCursor(startX + curDX, startY + curDY); setStatus('锁定中…'); }
        else if(!ended) end(); /* Esc 等外部解除：结束拖动，光标回按下处 */
      };
      const lockError = ()=>{
        if(ended || locked) return;
        failed = true;
        show(v0); /* 中止：恢复原值，不做普通拖动兜底 */
        setStatus('锁定被浏览器拒绝（多半是预览 iframe 不允许 pointer-lock，或刚退出锁定需稍等约1秒再拖）；本次拖动已取消，请在浏览器标签页直接打开本文件再试');
        end();
      };
      addEventListener('pointermove', mv);
      addEventListener('pointerup', end);
      document.addEventListener('pointerlockchange', lockChange);
      document.addEventListener('pointerlockerror', lockError);
      if(!drag.requestPointerLock){ lockError(); return; }
      const tryPlain = ()=>{
        if(ended || locked) return;
        try{
          const p2 = drag.requestPointerLock();
          if(p2 && p2.catch) p2.catch(lockError);
        }catch(_){ lockError(); }
      };
      try{
        const p = drag.requestPointerLock({unadjustedMovement:true});
        if(p && p.catch) p.catch(tryPlain);
      }catch(_){ tryPlain(); }
    });
  }
  /* 单位选择：点开弹框选，保持实际量不变。
     段间距 %/mm/px；首页面型 角分/度/弧度（1度=60角分，1弧度=180×60/π 角分） */
  const unitBtn = field.querySelector('.unit');
  if(unitBtn){
    const menu = document.createElement('div');
    menu.className = 'unit-menu';
    const unitOptions = type === 'firstpage' ? ['角分','度','弧度'] : ['%','mm','px'];
    menu.innerHTML = unitOptions.map(u =>
      '<button type="button" data-unit="'+u+'">'+u+'</button>').join('');
    field.appendChild(menu);
    function markOn(){
      menu.querySelectorAll('button').forEach(b =>
        b.classList.toggle('on', b.dataset.unit === unit));
    }
    markOn();
    unitBtn.addEventListener('click', e=>{
      e.stopPropagation();
      document.querySelectorAll('.unit-menu.open').forEach(m=>{
        if(m !== menu) m.classList.remove('open');
      });
      markOn();
      menu.classList.toggle('open');
    });
    menu.addEventListener('click', e=>{
      const b = e.target.closest('button[data-unit]');
      if(!b) return;
      e.stopPropagation();
      const target = b.dataset.unit;
      if(target !== unit && type === 'firstpage'){
        const cur = parseNum(input.value);
        const toArcmin = {'角分':1,'度':60,'弧度':180*60/Math.PI};
        const arcmin = cur * toArcmin[unit];
        unit = target;
        const next = arcmin / toArcmin[unit];
        input.value = String(Math.round(next*1000000)/1000000);
        unitBtn.querySelector('.unit-label').textContent = unit;
      } else if(target !== unit){
        const cur = parseNum(input.value);
        const pct = unit==='%' ? cur
          : unit==='mm' ? cur/FONT_MM*100
          : cur/(FONT_MM*96/25.4)*100;
        unit = target;
        const next = unit==='%' ? Math.round(pct)
          : unit==='mm' ? Math.round(pct/100*FONT_MM*100)/100
          : Math.round(pct/100*FONT_MM*96/25.4);
        input.value = String(next);
        unitBtn.querySelector('.unit-label').textContent = unit;
      }
      menu.classList.remove('open');
    });
    document.addEventListener('click', ()=>menu.classList.remove('open'));
    document.addEventListener('keydown', e=>{
      if(e.key === 'Escape') menu.classList.remove('open');
    });
  }
});

/* 常用补充类型 */
(function(){
 const g=document.getElementById('grid-common'); if(!g) return;
 const gw=document.getElementById('grid-common-white');
 const eye=iconSVG('eye');
 const search=iconSVG('search');
 const rows=[
  ['搜索','<div class="field" data-size="SIZE"><span class="drag" style="cursor:default">'+search+'</span><input placeholder="搜索…"></div>'],
  ['密码','<div class="field" data-size="SIZE"><input type="password" value="123456"><button type="button" class="icon-btn pw-toggle" aria-label="显示密码">'+eye+'</button></div>'],
  ['前后缀','<div class="field" data-size="SIZE"><span class="affix">¥</span><input value="100"><span class="affix suffix">元</span></div>'],
  ['日期/时间','<div class="field" data-size="SIZE"><input type="date" value="2026-12-19"></div>'],
  ['颜色','<div class="field" data-size="SIZE"><input type="color" value="#1257f5"><input class="hex" value="#1257F5"></div>'],
  ['只读/复制','<div class="field readonly" data-size="SIZE"><input value="只读内容" readonly><button type="button" class="text-btn copy-btn">复制</button></div>'],
  ['错误状态','<div><div class="field error" data-size="SIZE"><input value="abc"></div><div class="err">请输入数字</div></div>'],
 ];
 ['small','medium','large'].forEach(size=>{
   rows.forEach(([lab,tpl])=>{
     g.insertAdjacentHTML('beforeend','<div class="rowlab">'+lab+' '+size+'</div><div>'+tpl.replaceAll('SIZE',size)+'</div><div></div><div></div>');
     if(gw) gw.insertAdjacentHTML('beforeend','<div class="rowlab">'+lab+' '+size+'</div><div>'+tpl.replaceAll('SIZE',size).replace('class="field','class="field white')+'</div><div></div><div></div>');
   });
 });
 const extra =
  '<div class="rowlab">多行文本</div><div style="grid-column:span 2"><div class="field textarea VAR"><textarea>多行文本…</textarea></div></div><div></div>';
 g.insertAdjacentHTML('beforeend',extra.replaceAll('VAR',''));
 if(gw) gw.insertAdjacentHTML('beforeend',extra.replaceAll('VAR','white'));

 document.querySelectorAll('.pw-toggle').forEach(b=>b.onclick=()=>{const i=b.previousElementSibling;i.type=i.type==='password'?'text':'password';});
 document.querySelectorAll('.copy-btn').forEach(b=>b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(b.previousElementSibling.value);b.textContent='已复制';setTimeout(()=>b.textContent='复制',1200);});
 document.querySelectorAll('.switch').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on')?'true':'false');});
 document.querySelectorAll('.seg').forEach(seg=>seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;seg.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});}));
 document.querySelectorAll('input[type=color]').forEach(c=>c.addEventListener('input',()=>{c.nextElementSibling.value=c.value.toUpperCase();}));
})();

/* 按钮整套：灰底/白底环境各一份，三档 × 全部类型与状态 */
(function(){
 const plus=iconSVG('plus');
 const trash=iconSVG('trash');
 const chev=ICON_CHEV.replace('<svg','<svg class="chev-ic"');
 function build(white){
  const ctx=white?' white-ctx':'';
  const B=(cls,size,label,extra='')=>'<button type="button" class="btn '+cls+ctx+'" data-size="'+size+'" '+extra+'>'+label+'</button>';
  let out='';
  ['small','medium','large'].forEach(size=>{
   out+='<div class="rowlab">'+size+'</div><div class="btn-row">'
    +B('primary',size,'确定')+B('secondary',size,'取消')+B('outline',size,'线框')
    +B('text',size,'文字按钮')+B('text neutral',size,'中性文字')
    +B('danger',size,'删除')+B('danger-outline',size,'危险线框')+B('text danger-text',size,'危险文字')
    +'</div>';
   out+='<div class="rowlab">图标 '+size+'</div><div class="btn-row">'
    +B('primary',size,plus+'新建')+B('outline',size,plus+'添加')+B('secondary',size,trash+'删除')
    +B('icon-only secondary',size,plus,'aria-label="添加" title="添加"')
    +B('icon-only outline',size,trash,'aria-label="删除" title="删除"')
    +B('icon-only primary',size,plus,'aria-label="新建" title="新建"')
    +B('icon-only text',size,plus,'aria-label="添加" title="添加"')
    +'</div>';
  });
  const size='medium';
  out+='<div class="rowlab">状态</div><div class="btn-row">'
   +B('primary',size,'默认')+B('primary',size,'不可用','disabled')
   +B('secondary',size,'不可用','disabled')+B('outline',size,'不可用','disabled')
   +B('text',size,'不可用','disabled')+B('danger',size,'不可用','disabled')
   +B('icon-only secondary',size,plus,'disabled aria-label="添加"')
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
  out+='<div class="rowlab">整行</div><div style="max-width:320px">'
   +B('primary block',size,'整行主按钮')+'</div>';
  return out;
 }
 const g=document.getElementById('grid-buttons'); if(g) g.innerHTML=build(false);
 const gw=document.getElementById('grid-buttons-white'); if(gw) gw.innerHTML=build(true);
 document.querySelectorAll('.btn-group').forEach(gr=>gr.addEventListener('click',e=>{
   const b=e.target.closest('button'); if(!b||b.disabled) return;
   gr.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});
 }));
})();

/* 组件库补全：同一模板克隆到灰底/白底两环境，事件统一委托 */
(function(){
 const tpl=document.getElementById('lib-template');
 document.querySelectorAll('[data-lib]').forEach(host=>{
   if(tpl) host.appendChild(tpl.content.cloneNode(true));
 });
 const modal=document.getElementById('lib-modal');
 const drawer=document.getElementById('lib-drawer');
 const toasts=document.getElementById('lib-toasts');
 function toast(msg,cls){
   const t=document.createElement('div');
   t.className='toast'+(cls?' '+cls:''); t.textContent=msg;
   toasts.appendChild(t); setTimeout(()=>t.remove(),2600);
 }
 document.addEventListener('click',e=>{
   const tab=e.target.closest('.tabs button:not(:disabled)');
   if(tab){tab.parentElement.querySelectorAll('button').forEach(b=>{
     b.classList.toggle('on',b===tab);b.setAttribute('aria-selected',b===tab?'true':'false');});return;}
   const pg=e.target.closest('.pager button:not(:disabled)');
   if(pg && /^[0-9]+$/.test(pg.textContent.trim())){
     pg.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===pg));return;}
   const star=e.target.closest('.rate button');
   if(star){const bs=[...star.parentElement.children];const i=bs.indexOf(star);
     bs.forEach((b,j)=>b.classList.toggle('on',j<=i));return;}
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
   if(e.target.closest('[data-open-modal]')){modal.classList.add('open');return;}
   if(e.target.closest('[data-close]')||e.target===modal){modal.classList.remove('open');return;}
   if(e.target.closest('[data-open-drawer]')){drawer.classList.add('open');return;}
   if(e.target.closest('[data-close-drawer]')){drawer.classList.remove('open');return;}
   const ok=e.target.closest('[data-toast]');
   if(ok){toast('✓ '+ok.dataset.toast,'ok');return;}
   const err=e.target.closest('[data-toast-err]');
   if(err){toast('✕ '+err.dataset.toastErr,'err2');return;}
 });
 document.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   modal.classList.remove('open');drawer.classList.remove('open');
   document.querySelectorAll('.pop.open').forEach(p=>p.classList.remove('open'));
 });
})();

/* 表格全状态 + 图表：模板克隆灰/白两环境，事件委托，状态互不串扰 */
(function(){
 const tt=document.getElementById('table-template');
 document.querySelectorAll('[data-tables]').forEach(h=>{if(tt)h.appendChild(tt.content.cloneNode(true));});
 const ct=document.getElementById('chart-template');
 document.querySelectorAll('[data-charts]').forEach(h=>{if(ct)h.appendChild(ct.content.cloneNode(true));});
 /* 白底环境环形图中心孔颜色跟随卡片底色 */
 document.querySelectorAll('.white-ctx [style*="--donut-hole"]').forEach(el=>el.style.setProperty('--donut-hole','#f7f8fa'));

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
   pager.innerHTML='<button type="button" data-page-btn="prev" '+(page<=1?'disabled':'')+' aria-label="上一页">‹</button>'
     +Array.from({length:pages},(_,i)=>'<button type="button" data-page-btn="'+(i+1)+'" class="'+(i+1===page?'on':'')+'">'+(i+1)+'</button>').join('')
     +'<button type="button" data-page-btn="next" '+(page>=pages?'disabled':'')+' aria-label="下一页">›</button>';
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
     h.setAttribute('aria-sort','none');h.querySelector('.sort-ic').textContent='↕';});
   th.setAttribute('aria-sort',next);
   th.querySelector('.sort-ic').textContent=next==='ascending'?'↑':next==='descending'?'↓':'↕';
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
       const tbody=root.querySelector('tbody');const n=mainRows(root).length+1;
       const tr=document.createElement('tr');
       tr.dataset.row='';tr.dataset.status='待处理';tr.dataset.name='新区域'+n;
       tr.innerHTML='<td><input type="checkbox" class="tbl-check row-check" aria-label="选择新区域'+n+'"></td>'
        +'<td><button type="button" class="icon-act expand-btn" data-expand aria-expanded="false">›</button></td>'
        +'<td><div class="cell-main"><span class="avatar sm">新</span><span>新区域'+n+'<div class="cell-sub">刚新增</div></span></div></td>'
        +'<td data-col="status"><span class="badge amber"><span class="dot"></span>待处理</span></td>'
        +'<td class="num" data-sort-val="100">100</td>'
        +'<td><span class="mini-progress"><i style="width:10%"></i></span>10%</td>'
        +'<td class="num trend-up">↑ +0.0%</td><td class="editable" title="双击编辑备注">新备注</td>'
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
     if(msg)msg.textContent=act.dataset.stateAction;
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


/* 进阶补全：模板克隆灰/白，事件委托 */
(function(){
 const at=document.getElementById('adv-template');
 document.querySelectorAll('[data-adv]').forEach(h=>{if(at)h.appendChild(at.content.cloneNode(true));});
 /* 日历：2026-12，1日周二，范围10-16，今天19 */
 document.querySelectorAll('[data-cal-days]').forEach(g=>{
   let html='<button type="button" class="dim" disabled>30</button>';
   for(let d=1;d<=31;d++){
     const cls=d===19?'today':(d===10||d===16)?'on':(d>10&&d<16)?'range':'';
     html+='<button type="button" class="'+cls+'" data-day="'+d+'">'+d+'</button>';
   }
   g.innerHTML=html;
 });
 /* 虚拟列表演示数据 */
 document.querySelectorAll('[data-vlist]').forEach(v=>{
   let html='';for(let i=1;i<=100;i++)html+='<div>列表项 '+i+'<span>#'+i+'</span></div>';
   v.innerHTML=html;
 });
 /* 轮播 */
 const slides=[['第一张','#1257f5'],['第二张','#0d9488'],['第三张','#d97706']];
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
   if(toastBtn){const t=document.createElement('div');t.className='toast ok';t.textContent='✓ '+toastBtn.dataset.advToast;
     const host=document.getElementById('lib-toasts');if(host){host.appendChild(t);setTimeout(()=>t.remove(),2600);}return;}
   const cas=e.target.closest('[data-cas]');
   if(cas){const root=cas.closest('[data-cascader]');
     cas.closest('ul').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===cas));
     const path=[...root.querySelectorAll('ul')].map(ul=>{const on=ul.querySelector('button.on');return on?on.textContent.replace('›','').trim():'';}).filter(Boolean);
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
     cal.querySelector('[data-cal-text]').textContent='已选：12 月 '+day.dataset.day+' 日';return;}
   const sw=e.target.closest('[data-swatches] button');
   if(sw){sw.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===sw));return;}
   const nav=e.target.closest('[data-side-nav] button,[data-top-nav] button');
   if(nav){nav.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===nav));return;}
   const car=e.target.closest('[data-car]');
   if(car){const c=car.closest('[data-carousel]');carShow(c,+c.dataset.i+ +car.dataset.car);return;}
   const dot=e.target.closest('[data-dot]');
   if(dot){carShow(dot.closest('[data-carousel]'),+dot.dataset.dot);return;}
   const gal=e.target.closest('[data-gallery] button');
   if(gal){gal.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===gal));
     gal.closest('.lib-item').querySelector('[data-gallery-text]').textContent='预览：'+gal.textContent+'（点选切换）';return;}
   const rm=e.target.closest('[data-file-remove]');
   if(rm){rm.closest('.file-item').remove();return;}
   if(e.target.closest('[data-backtop]')){window.scrollTo({top:0,behavior:'smooth'});return;}
   const cp=e.target.closest('[data-copy-code]');
   if(cp){if(navigator.clipboard)navigator.clipboard.writeText('const size = 32; // medium\nfield.height = size;');
     cp.textContent='已复制';setTimeout(()=>cp.textContent='复制',1200);return;}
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
     tag.innerHTML=v.replace(/</g,'&lt;')+'<button type="button" aria-label="移除">×</button>';
     tagIn.before(tag);tagIn.value='';return;}
 });
 document.addEventListener('input',e=>{
   const otp=e.target.closest&&e.target.closest('[data-otp] input');
   if(otp&&otp.value){const inputs=[...otp.parentElement.children];const i=inputs.indexOf(otp);
     if(i<inputs.length-1)inputs[i+1].focus();}
 });
})();


/* 对照补全 + 分类目录 + 全局查找（Ant Design 七大类） */
(function(){
 const mt=document.getElementById('missing-template');
 document.querySelectorAll('[data-missing]').forEach(h=>{if(mt)h.appendChild(mt.content.cloneNode(true));});

 /* ---- 图标系统：占位填充 + 用法样板 + 可搜索目录 ---- */
 (function(){
   document.querySelectorAll('[data-see-icon]').forEach(el=>{
     el.innerHTML=iconSVG(el.dataset.seeIcon,{
       size:+el.dataset.iconSize||16,
       style:el.dataset.iconStyle||'outline',
       weight:+el.dataset.iconWeight||400});
   });
   const sizeOf={small:16,medium:20,large:24};
   document.querySelectorAll('[data-icon-usage]').forEach(host=>{
     const white=host.dataset.iconUsage==='white';
     const vc=white?' white':'';
     host.innerHTML=['small','medium','large'].map(size=>
       '<div class="field'+vc+'" data-size="'+size+'">'
       +'<span class="drag" style="cursor:default" aria-hidden="true">'
       +iconSVG('search',{size:sizeOf[size]})+'</span>'
       +'<input value="搜索关键词" readonly tabindex="-1" aria-label="图标用法样板">'
       +'<span class="icon-btn" style="cursor:default" aria-hidden="true">'
       +iconSVG('close',{size:sizeOf[size]})+'</span></div>'
     ).join('')
     +'<div class="lib-row">'
     +'<button type="button" class="btn outline'+(white?' white-ctx':'')+'" data-size="medium">'
     +iconSVG('plus',{size:20,weight:500})+'新建</button>'
     +'<button type="button" class="btn primary" data-size="medium">'
     +iconSVG('check',{size:20,weight:500})+'保存</button>'
     +'<button type="button" class="btn icon-only secondary'+(white?' white-ctx':'')
     +'" data-size="medium" aria-label="已收藏" title="已收藏（实心）">'
     +iconSVG('star',{size:20,style:'filled'})+'</button>'
     +'<span style="font-size:13px;color:var(--muted)">文字同基线 '
     +iconSVG('info',{size:16})+' 说明</span></div>';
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
     style=b.dataset.iconStyle; render();
   });
   section.querySelector('[data-icon-weight-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-weight]'); if(!b) return;
     weight=+b.dataset.iconWeight; render();
   });
   section.querySelector('[data-icon-size-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-preview]'); if(!b) return;
     size=+b.dataset.iconPreview; render();
   });
   section.querySelector('[data-icon-env-switch]').addEventListener('click',e=>{
     const b=e.target.closest('[data-icon-env]'); if(!b) return;
     section.classList.toggle('white-ctx',b.dataset.iconEnv==='white');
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
   if(fl){const a=fl.parentElement.querySelector('[data-float-actions]');const open=a.classList.toggle('open');fl.setAttribute('aria-expanded',open);fl.textContent=open?'✕':'＋';return;}
   const dd=e.target.closest('[data-dropdown]');
   document.querySelectorAll('.dd-menu.open').forEach(m=>{if(!dd||m!==dd.nextElementSibling){m.classList.remove('open');const b=m.previousElementSibling;if(b)b.setAttribute('aria-expanded','false');}});
   if(dd){const m=dd.nextElementSibling;const open=m.classList.toggle('open');dd.setAttribute('aria-expanded',open);return;}
   const ts=e.target.closest('[data-treeselect]');
   if(ts){const panel=ts.parentElement.querySelector('[data-tree-panel]');panel.hidden=!panel.hidden;ts.setAttribute('aria-expanded',!panel.hidden);return;}
   const pick=e.target.closest('[data-tree-pick]');
   if(pick){const item=pick.closest('.lib-item');item.querySelectorAll('[data-tree-pick]').forEach(x=>x.classList.toggle('on',x===pick));
     item.querySelector('[data-treeselect]').textContent=pick.textContent+' ▾';item.querySelector('[data-tree-panel]').hidden=true;return;}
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
   if(bn){bn.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===bn));return;}
   const th=e.target.closest('[data-theme]');
   if(th){const demo=th.closest('.lib-item').querySelector('[data-theme-demo]');demo.style.background=th.dataset.theme;demo.style.borderColor=th.dataset.theme;return;}
 });
 /* Splitter 拖动 */
 document.querySelectorAll('[data-splitter]').forEach(sp=>{
   const bar=sp.querySelector('[data-split-bar]'),pane=sp.querySelector('[data-pane]');
   bar.addEventListener('pointerdown',ev=>{ev.preventDefault();bar.setPointerCapture(ev.pointerId);
     const move=e2=>{const r=sp.getBoundingClientRect();const pct=Math.min(80,Math.max(15,(e2.clientX-r.left)/r.width*100));pane.style.flex='0 0 '+pct+'%';};
     const up=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',up);};
     bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',up);});
   bar.addEventListener('keydown',ev=>{if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
     const cur=parseFloat(pane.style.flexBasis)||42;pane.style.flex='0 0 '+Math.min(80,Math.max(15,cur+(ev.key==='ArrowRight'?4:-4)))+'%';});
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
   if(like){like.textContent='♥ 已赞 13';like.style.color='#dc2626';return;}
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
   if(mb){mb.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===mb));return;}
   const tg=e.target.closest('[data-toggle-group] button');
   if(tg){tg.parentElement.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===tg);b.setAttribute('aria-pressed',b===tg);});return;}
   const pp=e.target.closest('[data-people] button');
   if(pp){pp.classList.toggle('on');return;}
   const tile=e.target.closest('[data-tiles] .tile');
   if(tile){tile.parentElement.querySelectorAll('.tile').forEach(t=>t.classList.toggle('on',t===tile));return;}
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

 /* ---- 目录数据：[分类, 英文说明, [[名称, 查找词],...]] ---- */
 const CATS=[
  ['通用','General',[['按钮 Button','按钮'],['图标 Icon','图标 Icon'],['排版 Typography','排版 Typography'],['悬浮按钮 FloatButton','悬浮按钮'],['链接 Link','代码块'],['评论 Comment','评论 Comment'],['页头 PageHeader','页头 PageHeader'],['设计令牌 Tokens','设计令牌']]],
  ['布局','Layout',[['分割线 Divider','面包屑'],['布局 Layout','布局 Layout'],['弹性 Flex','弹性'],['栅格 Grid','栅格'],['间距 Space','弹性'],['分割面板 Splitter','分割面板'],['瀑布流 Masonry','瀑布流'],['卡片 Card','卡片 Card']]],
  ['导航','Navigation',[['锚点 Anchor','顶部导航'],['面包屑 Breadcrumb','面包屑'],['下拉菜单 Dropdown','下拉菜单'],['菜单 Menu','菜单 Menu'],['分页 Pagination','分页 Pagination'],['步骤条 Steps','步骤条'],['标签页 Tabs','标签页'],['侧边导航 Sidebar','侧边导航'],['顶部导航','顶部导航'],['固钉 Affix','固钉'],['回到顶部','顶部导航'],['应用栏 AppBar','应用栏'],['底部导航','底部导航'],['菜单栏 Menubar','菜单栏'],['命令栏 CommandBar','菜单栏']]],
  ['数据录入','Data Entry',[['输入框 Input','三档'],['数字输入 InputNumber','三档'],['滑杆 Slider','滑杆型'],['首页面型 FirstPageInput','首页面型'],['白阴影版 WhiteShadowInput','白阴影版'],['标签位置 LabelPosition','标签位置'],['选择框 Select','选择框'],['勾选 Checkbox','选择框'],['单选 Radio','选择框'],['开关 Switch','选择框'],['分段 Segmented','选择框'],['搜索/密码/日期/颜色','常用补充'],['多行文本 Textarea','常用补充'],['表单 Form','表单 Form'],['自动完成 AutoComplete','自动完成'],['提及 Mentions','自动完成'],['标签输入','标签输入'],['验证码 OTP','验证码'],['密码强度','密码强度'],['级联 Cascader','级联选择'],['树选择 TreeSelect','树选择'],['穿梭框 Transfer','穿梭框'],['日历/日期范围','日历 Calendar'],['时间选择 TimePicker','时间选择'],['双滑杆/刻度','时间选择'],['颜色选择 ColorPicker','时间选择'],['评分 Rate','评分 Rate'],['上传 Upload','评分 Rate'],['文件列表','文件列表'],['输入组 Addon','输入组'],['动态输入 DynamicInput','动态输入'],['人员选择 PeoplePicker','人员卡']]],
  ['数据展示','Data Display',[['表格 Table','主表格'],['图表 Chart','指标卡'],['列表 List','列表 List'],['头像 Avatar','头像 Avatar'],['徽标 Badge','徽标 Badge'],['标签 Tag','徽标 Badge'],['日历 Calendar','日历 Calendar'],['轮播 Carousel','轮播'],['折叠面板 Collapse','折叠面板'],['描述列表 Descriptions','描述列表'],['空状态 Empty','骨架屏'],['图片 Image','图片 Image'],['气泡卡片 Popover','文字提示'],['二维码 QRCode','二维码'],['统计 Statistic','统计数值'],['时间轴 Timeline','时间轴'],['文字提示 Tooltip','文字提示'],['新手引导 Tour','新手引导'],['树形 Tree','树形 Tree'],['看板 Kanban','看板'],['虚拟列表','虚拟列表'],['图片画廊','图片画廊'],['数字动画','数字动画'],['跑马灯 Marquee','跑马灯'],['纵横比 AspectRatio','纵横比'],['结构列表','结构列表'],['文本省略 Ellipsis','文本省略']]],
  ['反馈','Feedback',[['警告 Alert','警告提示'],['抽屉 Drawer','弹框 / 抽屉'],['全局提示 Message','全局提示'],['弹框 Modal','弹框 / 抽屉'],['通知 Notification','通知 Notification'],['气泡确认 Popconfirm','气泡确认'],['进度 Progress','进度条'],['结果 Result','结果页'],['骨架屏 Skeleton','骨架屏'],['加载 Spin','加载中 Spin'],['水印 Watermark','加载遮罩'],['轻提示 Toast','弹框 / 抽屉'],['异常页 403/404/500','异常页'],['倒计时','加载遮罩'],['行内加载 InlineLoading','复合按钮']]],
  ['其他进阶','Other',[['命令面板','命令面板'],['代码块 Code','代码块'],['快捷键 kbd','代码块'],['主题配置 ConfigProvider','主题配置'],['边框光效 BorderBeam','边框光效'],['应用外壳 App','边框光效'],['日志 Log','日志 Log'],['无限滚动','无限滚动'],['右键菜单 ContextMenu','右键菜单'],['悬停卡 HoverCard','悬停卡'],['开关按钮组 ToggleGroup','开关按钮组']]]
 ];
 /* ---- 查找索引：分区标题 + 每个组件条目 + 生成行标签 ---- */
 const index=[];const sideItems=[];
 function addIndex(el,title,cat){
   if(!el||!title)return;
   if(!el.id)el.id='find-'+index.length;
   index.push({el,title:title.trim(),cat:cat||'',key:(title+' '+(cat||'')).toLowerCase()});
 }
 document.querySelectorAll('h2[id]').forEach(h=>addIndex(h,h.textContent,'分区'));
 document.querySelectorAll('.lib-item').forEach(item=>{
   const lab=item.querySelector('.lib-lab');
   if(lab)addIndex(item,lab.textContent,'组件');
 });
 document.querySelectorAll('.rowlab').forEach(lab=>{
   const t=lab.textContent.trim();if(t)addIndex(lab.nextElementSibling||lab,t,'输入/按钮');
 });
 function jump(entry){
   if(!entry)return;
   entry.el.scrollIntoView({behavior:'smooth',block:'start'});
   entry.el.classList.add('find-flash');
   setTimeout(()=>entry.el.classList.remove('find-flash'),1600);
   history.replaceState(null,'','#'+entry.el.id);
   const btn=sideItems.find(b=>findByTerm(b.dataset.term)===entry);
   if(btn&&typeof setActiveSide==='function')setActiveSide(btn);
 }
 function findByTerm(term){
   const t=term.toLowerCase();
   return index.find(e=>e.title.toLowerCase().includes(t))||index.find(e=>e.key.includes(t));
 }
 /* ---- 文档目录：左侧分类 + 总览卡片（点击跳到组件） ---- */
 const sideGroups=document.getElementById('side-groups');
 const overviewGroups=document.getElementById('overview-groups');
 const countEl=document.getElementById('dir-count');
 function previewFor(name,cat){
   const rules=[
     [/按钮|Button/,'按钮',''],[/输入|Input|数字/,'160%','grey'],[/滑杆|Slider/,'50%  ━●━','soft'],[/首页面型|FirstPage/,'274.873 角分','grey'],
     [/表格|Table/,'▦ 表格','lines'],[/图表|Chart/,'▂▅▇','soft'],[/二维码|QRCode/,'▦','grey'],
     [/排版|Typography/,'Aa','soft'],[/图标|Icon/,'SVG 16/20/24','soft'],[/头像|人员/,'乐',''],
     [/日历|日期|时间/,'2026-12','grey'],[/颜色/,'#1257F5',''],[/上传|文件/,'⇧ 上传','soft'],
     [/搜索/,'⌕ 搜索','grey'],[/菜单|导航|分页|标签页|步骤/,'首页  组件','grey'],
     [/弹框|抽屉|通知|提示|警告|结果|异常/,'提示','soft'],[/进度|加载|骨架/,'72% ━━━','soft'],
     [/布局|栅格|弹性|分割|瀑布/,'▦ 布局','lines'],[/卡片|列表|看板|评论|页头/,'卡片','grey'],
     [/选择|勾选|单选|开关|分段|级联|穿梭|评分/,'✓ 已选','soft']];
   for(const [re,text,cls] of rules)if(re.test(name))return [text,cls];
   return [cat,'soft'];
 }
 function setActiveSide(btn){
   sideItems.forEach(b=>b.classList.toggle('on',b===btn));
   document.querySelector('[data-side-overview]')?.classList.toggle('on',!btn);
   if(btn)btn.scrollIntoView({block:'nearest'});
 }
 function goToComponent(term,btn){
   const entry=findByTerm(term);
   if(!entry)return;
   setActiveSide(btn||sideItems.find(b=>b.dataset.term===term));
   jump(entry);
 }
 let total=0;
 if(sideGroups&&overviewGroups)CATS.forEach(([cat,en,items])=>{
   total+=items.length;
   const sideCat=document.createElement('div');sideCat.className='side-cat';
   sideCat.innerHTML='<b>'+cat+'</b><span>'+en+'</span>';sideGroups.appendChild(sideCat);
   const section=document.createElement('section');section.className='overview-cat';section.dataset.cat=cat;
   section.innerHTML='<h2>'+cat+'<span>'+items.length+'</span></h2>';
   const grid=document.createElement('div');grid.className='overview-grid';
   items.forEach(([name,term])=>{
     const side=document.createElement('button');side.type='button';side.className='side-item';
     side.textContent=name;side.dataset.term=term;side.dataset.name=name;
     side.addEventListener('click',()=>goToComponent(term,side));
     sideGroups.appendChild(side);sideItems.push(side);
     const [preview,cls]=previewFor(name,cat);
     const card=document.createElement('button');card.type='button';card.className='overview-card';
     card.dataset.term=term;card.dataset.search=(name+' '+cat+' '+en).toLowerCase();
     card.innerHTML='<div class="card-title">'+name+'</div><div class="card-preview"><span class="preview-mark '+cls+'">'+preview+'</span></div>';
     card.setAttribute('aria-label','查看'+name);
     card.addEventListener('click',()=>goToComponent(term,side));
     grid.appendChild(card);
   });
   section.appendChild(grid);overviewGroups.appendChild(section);
 });
 if(countEl)countEl.textContent='共 '+total+' 个组件入口 · '+CATS.length+' 大类 · 左侧目录和总览卡片都可以直接点';
 document.querySelector('[data-side-overview]')?.addEventListener('click',()=>setActiveSide(null));
 /* 总览内搜索：即时筛选卡片 */
 const overviewSearch=document.getElementById('overview-search');
 const overviewEmpty=document.getElementById('overview-empty');
 overviewSearch?.addEventListener('input',()=>{
   const q=overviewSearch.value.trim().toLowerCase();let visible=0;
   overviewGroups.querySelectorAll('.overview-cat').forEach(section=>{
     let sectionVisible=0;
     section.querySelectorAll('.overview-card').forEach(card=>{
       const show=!q||card.dataset.search.includes(q);
       card.hidden=!show;if(show){visible++;sectionVisible++;}
     });
     section.hidden=sectionVisible===0;
   });
   if(overviewEmpty)overviewEmpty.style.display=visible?'none':'block';
 });
 /* 滚动时左侧同步当前组件（同一目标只认第一个入口） */
 const targetToSide=new Map();
 sideItems.forEach(btn=>{
   const entry=findByTerm(btn.dataset.term);
   if(entry&&!targetToSide.has(entry.el))targetToSide.set(entry.el,btn);
 });
 if('IntersectionObserver' in window){
   const spy=new IntersectionObserver(entries=>{
     entries.forEach(e=>{
       if(e.isIntersecting&&targetToSide.has(e.target))setActiveSide(targetToSide.get(e.target));
     });
   },{rootMargin:'-84px 0px -72% 0px'});
   targetToSide.forEach((btn,el)=>spy.observe(el));
 }
 /* ---- 顶部搜索：即时结果 + 键盘 ---- */
 const input=document.getElementById('finder-search');
 const results=document.getElementById('finder-results');
 let cur=-1,shown=[];
 function render(){
   const q=input.value.trim().toLowerCase();
   if(!q){results.classList.remove('open');results.innerHTML='';shown=[];return;}
   const seen=new Set();shown=[];
   index.forEach(e=>{
     if(e.key.includes(q)&&!seen.has(e.title)){seen.add(e.title);shown.push(e);}
   });
   shown=shown.slice(0,12);cur=shown.length?0:-1;
   results.innerHTML=shown.length
     ? shown.map((e,i)=>'<button type="button" role="option" data-i="'+i+'" class="'+(i===0?'on':'')+'"><span>'+e.title+'</span><span class="cat">'+e.cat+'</span></button>').join('')
     : '<div class="none">没找到，换个词试试（如 表格、按钮、QRCode）</div>';
   results.classList.add('open');
   results.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
     jump(shown[+b.dataset.i]);results.classList.remove('open');}));
 }
 input?.addEventListener('input',render);
 input?.addEventListener('focus',render);
 input?.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();if(!shown.length)return;
     cur=(cur+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;
     results.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===cur));
   }else if(e.key==='Enter'){
     e.preventDefault();if(shown[cur]){jump(shown[cur]);results.classList.remove('open');}
   }else if(e.key==='Escape'){results.classList.remove('open');input.blur();}
 });
 document.addEventListener('click',e=>{
   if(results&&!e.target.closest('.finder'))results.classList.remove('open');
 });
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input?.focus();input?.select();}
 });
})();

/* ---- 宿主适配：主网页第一页 .cell .field-ico ----
   根源：共享脚本此前只绑组件库自己的 .field .drag；主网页三字段是旧结构
   .cell>.field-ico+input，仍走宿主旧 mousedown/clientX 拖动（无指针锁定），
   所以只套了样式、光标拖完停在拖到的位置。此适配在 pointerdown 捕获阶段
   接管图标拖动（preventDefault 抑制旧 mousedown），调值公式与旧逻辑一致
   （每像素起始值 0.4%），派发 input 事件复用宿主联动；拖动用 Pointer Lock，
   仿真光标随累计 movementX/Y 移动，松手退出锁定真光标回按下处。
   锁定被拒（预览 iframe 等）则中止并恢复原值，不做普通拖动兜底。 */
(function(){
  document.querySelectorAll('.see-ui .cell').forEach(cell=>{
    const ico=cell.querySelector('.field-ico');
    const inp=cell.querySelector('input[type=number]');
    if(!ico||!inp||ico.dataset.seeDrag)return;
    ico.dataset.seeDrag='1';
    /* 步进：与组件库首页面型一致的自定义上下箭头（原生 spin 已隐藏），±1 派发 input */
    if(!cell.querySelector('.see-stepper')){
      const st=document.createElement('span');st.className='see-stepper';
      st.innerHTML='<button type="button" class="up" aria-label="增加"><span class="ic"><svg viewBox="0 0 12 8"><path d="M3 5.5L6 2L9 5.5H3Z" fill="currentColor"/></svg></span></button>'
        +'<button type="button" class="down" aria-label="减少"><span class="ic"><svg viewBox="0 0 12 8"><path d="M3 2.5L6 6L9 2.5H3Z" fill="currentColor"/></svg></span></button>';
      const wrap=cell.querySelector('.unit-wrap');
      if(wrap)cell.insertBefore(st,wrap);else cell.appendChild(st);
      st.querySelector('.up').addEventListener('click',()=>{if(cell.classList.contains('is-locked'))return;inp.value=String(parseFloat(((parseFloat(inp.value)||0)+1).toFixed(3)));inp.dispatchEvent(new Event('input',{bubbles:true}));});
      st.querySelector('.down').addEventListener('click',()=>{if(cell.classList.contains('is-locked'))return;inp.value=String(parseFloat(Math.max(0,(parseFloat(inp.value)||0)-1).toFixed(3)));inp.dispatchEvent(new Event('input',{bubbles:true}));});
    }
    /* 单位盒宽度=文字宽+左12+距箭头4+箭头16+右10，与组件库 unit-box 一致 */
    const sel=cell.querySelector('.unit-wrap select'),face=cell.querySelector('.unit-face');
    if(sel&&face){
      const syncW=()=>{const c=document.createElement('canvas').getContext('2d');c.font='15px system-ui';sel.style.width=Math.ceil(c.measureText(face.textContent).width+42)+'px';sel.style.minWidth=sel.style.width;sel.style.maxWidth=sel.style.width;};
      sel.addEventListener('change',()=>setTimeout(syncW,0));syncW();
    }
    ico.addEventListener('pointerdown',e=>{
      if(e.button!==0||cell.classList.contains('is-locked'))return;
      e.preventDefault();e.stopPropagation();
      const startX=e.clientX,startY=e.clientY;
      const v0=parseFloat(inp.value),startVal=(isFinite(v0)&&v0>0)?v0:0;
      let delta=0,curDX=0,curDY=0,lastX=startX,locked=false,ended=false,failed=false,moved=false;
      let fake=document.querySelector('.see-fake-cursor');
      if(!fake){
        fake=document.createElement('div');fake.className='see-fake-cursor';
        fake.setAttribute('aria-hidden','true');
        fake.style.cssText='position:fixed;left:0;top:0;z-index:9999;pointer-events:none;display:none;transform:translate(-50%,-50%)';
        fake.innerHTML='<svg width="22" height="14" viewBox="0 0 24 16" style="display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))"><path d="M2 8 L7 3 V6 H17 V3 L22 8 L17 13 V10 H7 V13 Z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
        document.body.appendChild(fake);
      }
      const showFake=()=>{fake.style.left=(startX+curDX)+'px';fake.style.top=(startY+curDY)+'px';fake.style.display='block';};
      const apply=()=>{
        if(!moved&&Math.abs(delta)>4){moved=true;window.getSelection().removeAllRanges();cell.classList.add('sliding');document.body.classList.add('dragging-range');}
        if(!moved)return;
        const nv=Math.max(0,startVal*(1+0.004*delta));
        inp.value=String(parseFloat(nv.toFixed(3)));
        inp.dispatchEvent(new Event('input',{bubbles:true}));
      };
      const mv=ev=>{
        if(failed)return;
        if(locked){delta+=ev.movementX||0;curDX+=ev.movementX||0;curDY+=ev.movementY||0;showFake();}
        else{delta+=ev.clientX-lastX;lastX=ev.clientX;curDX=ev.clientX-startX;curDY=ev.clientY-startY;}
        apply();
      };
      const cleanup=()=>{
        fake.style.display='none';cell.classList.remove('sliding');document.body.classList.remove('dragging-range');
        removeEventListener('pointermove',mv);removeEventListener('pointerup',end);
        document.removeEventListener('pointerlockchange',lockChange);
        document.removeEventListener('pointerlockerror',lockError);
      };
      const end=()=>{if(ended)return;ended=true;cleanup();
        if(document.pointerLockElement===ico)document.exitPointerLock();};
      const lockChange=()=>{
        locked=document.pointerLockElement===ico;
        if(locked&&ended){document.exitPointerLock();return;}
        if(locked)showFake();else if(!ended)end();
      };
      const lockError=()=>{
        if(ended||locked)return;failed=true;
        inp.value=isFinite(v0)?String(v0):inp.value;
        inp.dispatchEvent(new Event('input',{bubbles:true}));
        console.warn('[see-ui] 指针锁定被浏览器拒绝（预览 iframe 不允许 pointer-lock，或刚退出锁定需稍等约1秒）；本次拖动已取消，请在浏览器标签页直接打开页面再试');
        end();
      };
      addEventListener('pointermove',mv);addEventListener('pointerup',end);
      document.addEventListener('pointerlockchange',lockChange);
      document.addEventListener('pointerlockerror',lockError);
      if(!ico.requestPointerLock){lockError();return;}
      const tryPlain=()=>{if(ended||locked)return;
        try{const p=ico.requestPointerLock();if(p&&p.catch)p.catch(lockError);}catch(_){lockError();}};
      try{const p=ico.requestPointerLock({unadjustedMovement:true});
        if(p&&p.catch)p.catch(tryPlain);}catch(_){tryPlain();}
    },true);
  });
})();

window.SEE_UI.iconSVG=iconSVG;
