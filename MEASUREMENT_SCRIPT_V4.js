// 测量→rpx→小程序片段 v4.0
(function () {
  if (window.__measureActive) { console.log('测量模式已在运行'); return; }

  // 动态检测设计稿宽度，提高测量精度
  const getDesignWidth = () => {
    const vw = document.documentElement.clientWidth;
    // 根据常见设计稿宽度智能判断
    if (vw <= 375) return 375;
    if (vw <= 390) return 390; 
    if (vw <= 414) return 414;
    return Math.max(375, Math.round(vw));
  };
  const scale = () => document.documentElement.clientWidth / getDesignWidth();
  const px2rpx = px => Math.max(1, Math.round(px * 2));
  const copy = text => {
    try {
      navigator.clipboard.writeText(text).then(()=>console.log('✅ 已复制到剪贴板'));
    } catch(e) {
      console.log('⚠️ 自动复制失败，请手动复制以下代码：');
      console.log(text);
    }
  };

  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position:'fixed', left:0, top:0, right:0, bottom:0, pointerEvents:'none', zIndex:999999
  });
  document.body.appendChild(overlay);

  function showBox(rect){
    overlay.innerHTML='';
    const b=document.createElement('div');
    Object.assign(b.style,{
      position:'fixed', border:'2px dashed #08f', background:'rgba(0,136,255,0.08)',
      left:rect.left+'px', top:rect.top+'px', width:rect.width+'px', height:rect.height+'px'
    });
    overlay.appendChild(b);
  }

  const cssNumber = v => (v && /\d/.test(v)) ? parseFloat(v) : 0;
  
  // 优化颜色处理
  const safeColor = c => {
    if (!c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent' || c === 'initial') return '';
    return c;
  };

  // 优化背景色检测
  function getBackgroundColor(el) {
    const cs = getComputedStyle(el);
    const bg = safeColor(cs.backgroundColor);
    if (bg) return bg;
    
    // 检查父元素的背景色
    const parent = el.parentElement;
    if (parent && parent !== document.body) {
      const parentBg = getComputedStyle(parent).backgroundColor;
      if (safeColor(parentBg)) return parentBg;
    }
    return '';
  }

  function isImageEl(el){
    const cs = getComputedStyle(el);
    return el.tagName === 'IMG' || (cs.backgroundImage && cs.backgroundImage !== 'none');
  }
  
  function getImageSrc(el){
    if (el.tagName === 'IMG') return el.src || el.getAttribute('src') || '';
    const bg = getComputedStyle(el).backgroundImage;
    const m = bg && bg.match(/url\((['"]?)(.*?)\1\)/i);
    return m ? m[2] : '';
  }
  
  const hasText = el => ((el.innerText || '').trim().length > 0);

  // 增强的层级关系分析
  function analyzeHierarchy(el) {
    const hierarchy = [];
    let current = el;
    let depth = 0;
    
    while (current && current !== document.body && depth < 10) {
      const rect = current.getBoundingClientRect();
      const cs = getComputedStyle(current);
      hierarchy.unshift({
        tag: current.tagName.toLowerCase(),
        class: current.className,
        id: current.id,
        rect: rect,
        background: getBackgroundColor(current),
        border: cs.border,
        borderRadius: cs.borderRadius,
        display: cs.display,
        position: cs.position,
        margin: cs.margin,
        padding: cs.padding
      });
      current = current.parentElement;
      depth++;
    }
    return hierarchy;
  }

  // 增强的容器元素检测
  function isContainer(el) {
    const cs = getComputedStyle(el);
    const children = el.children;
    const hasBackground = getBackgroundColor(el) !== '';
    const hasBorder = cs.border && cs.border !== 'none';
    const hasBorderRadius = cs.borderRadius && cs.borderRadius !== '0px';
    const hasMultipleChildren = children.length > 1;
    const hasTextAndChildren = hasText(el) && children.length > 0;
    const hasPadding = cs.padding && cs.padding !== '0px';
    const hasMargin = cs.margin && cs.margin !== '0px';
    const isFlex = cs.display === 'flex' || cs.display === 'inline-flex';
    const isGrid = cs.display === 'grid';
    
    return hasBackground || hasBorder || hasBorderRadius || hasMultipleChildren || 
           hasTextAndChildren || hasPadding || hasMargin || isFlex || isGrid;
  }

  // 增强的元素类型检测
  function detectElementType(el) {
    const cs = getComputedStyle(el);
    const text = (el.innerText || '').trim();
    
    // 新增常见类型识别
    if (el.tagName === 'CANVAS') return 'canvas';
    if (el.tagName === 'VIDEO') return 'video';
    if (el.tagName === 'SVG' || (el.tagName && el.tagName.toLowerCase().includes('svg'))) return 'icon';
    if (el.classList && (el.classList.contains('icon') || el.classList.contains('iconfont'))) return 'icon';
    if (el.classList && (el.classList.contains('swiper') || el.classList.contains('carousel'))) return 'swiper';
    if (el.tagName === 'LI' || (el.classList && el.classList.contains('item'))) return 'list-item';

    if (isImageEl(el)) return 'image';
    if (el.tagName === 'BUTTON' || el.onclick || el.getAttribute('onclick')) return 'button';
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return 'input';
    if (el.tagName === 'A' || el.href) return 'link';
    if (isContainer(el)) return 'container';
    if (text.length > 0) return 'text';
    
    return 'box';
  }

  // 布局识别（Flex/Grid/横竖排）
  function analyzeLayout(el) {
    if (!el) return { type: 'normal' };
    const cs = getComputedStyle(el);
    const children = Array.from(el.children || []);

    if (cs.display === 'flex' || cs.display === 'inline-flex') {
      return {
        type: 'flex',
        direction: cs.flexDirection,
        justify: cs.justifyContent,
        align: cs.alignItems,
        wrap: cs.flexWrap
      };
    }

    if (cs.display === 'grid') {
      return {
        type: 'grid',
        columns: cs.gridTemplateColumns,
        rows: cs.gridTemplateRows,
        gap: cs.gap
      };
    }

    if (children.length > 1) {
      const rects = children.map(c => c.getBoundingClientRect());
      const isHorizontal = rects.every((rect, i) => i === 0 || rect.top < rects[i - 1].bottom + 10);
      return { type: isHorizontal ? 'horizontal' : 'vertical' };
    }

    return { type: 'normal' };
  }

  // 字体检测函数
  function detectFontFamily(cs) {
    const fontFamily = cs.fontFamily;
    if (!fontFamily) return 'default';
    
    // 常见中文字体识别
    const fontMap = {
      'Source Han Serif': '思源宋体',
      'Source Han Sans': '思源黑体', 
      'Noto Serif CJK': '思源宋体',
      'Noto Sans CJK': '思源黑体',
      'PingFang SC': '苹方',
      'PingFang TC': '苹方繁体',
      'Microsoft YaHei': '微软雅黑',
      'SimSun': '宋体',
      'SimHei': '黑体',
      'KaiTi': '楷体',
      'FangSong': '仿宋',
      'STSong': '华文宋体',
      'STHeiti': '华文黑体',
      'STKaiti': '华文楷体',
      'STFangsong': '华文仿宋',
      'Hiragino Sans GB': '冬青黑体',
      'Heiti SC': '黑体-简',
      'Songti SC': '宋体-简'
    };
    
    // 解析 font-family 字符串
    const fonts = fontFamily.split(',').map(f => f.trim().replace(/['"]/g, ''));
    
    for (const font of fonts) {
      // 完全匹配
      if (fontMap[font]) return fontMap[font];
      
      // 部分匹配
      for (const [key, value] of Object.entries(fontMap)) {
        if (font.includes(key) || key.includes(font)) {
          return value;
        }
      }
      
      // 系统默认字体
      if (font === 'serif') return '宋体';
      if (font === 'sans-serif') return '黑体';
      if (font === 'monospace') return '等宽字体';
    }
    
    // 返回第一个非通用字体名
    const firstFont = fonts.find(f => !['serif', 'sans-serif', 'monospace', 'system-ui'].includes(f));
    return firstFont || '系统默认';
  }

  // 增强的字体测量：包含相对定位信息
  function analyzeTextLayout(el, rect, s) {
    const cs = getComputedStyle(el);
    const text = (el.innerText || '').trim();
    const parent = el.parentElement;
    
    // 基础尺寸
    const h = rect.height / s;
    const w = rect.width / s;
    
    // 字体信息
    const fontInfo = {
      family: detectFontFamily(cs),
      rawFamily: cs.fontFamily,
      weight: cs.fontWeight,
      style: cs.fontStyle
    };
    
    // 字体估算
    let fontSize = cssNumber(cs.fontSize) / s;
    if (!fontSize) {
      const isEmoji = /^[\p{Emoji}\p{Extended_Pictographic}]+$/u.test(text);
      const isShort = text.length <= 5;
      const isLong = text.length > 20;
      let base = isEmoji ? 0.8 : isShort ? 0.6 : isLong ? 0.4 : 0.5;
      fontSize = Math.max(10, Math.round(h * base));
    }
    
    // 行高估算
    let lineHeight = cssNumber(cs.lineHeight) / s;
    if (!lineHeight || cs.lineHeight === 'normal') {
      lineHeight = Math.max(12, Math.round(h));
    }
    
    // 相对父容器的位置分析
    const parentRect = parent ? parent.getBoundingClientRect() : null;
    const relativeInfo = {};
    if (parentRect) {
      const parentW = parentRect.width / s;
      const parentH = parentRect.height / s;
      const relX = (rect.left - parentRect.left) / s;
      const relY = (rect.top - parentRect.top) / s;
      
      // 计算相对位置百分比
      relativeInfo.relativeX = Math.round((relX / parentW) * 100);
      relativeInfo.relativeY = Math.round((relY / parentH) * 100);
      relativeInfo.parentWidth = Math.round(parentW);
      relativeInfo.parentHeight = Math.round(parentH);
      
      // 判断对齐方式
      if (relX < parentW * 0.1) relativeInfo.align = 'left';
      else if (relX > parentW * 0.9 - w) relativeInfo.align = 'right';
      else if (Math.abs(relX + w/2 - parentW/2) < parentW * 0.1) relativeInfo.align = 'center';
      else relativeInfo.align = 'custom';
    }
    
    return { fontSize, lineHeight, fontInfo, relativeInfo, textLength: text.length };
  }

  // 增强的CSS构建函数
  function buildTextCss(el, rect, cls){
    const s = scale();
    const cs = getComputedStyle(el);
    const left = rect.left / s, top = rect.top / s, w = rect.width / s, h = rect.height / s;

    // 使用增强的文本布局分析
    const textLayout = analyzeTextLayout(el, rect, s);

    const radius = Math.max(
      cssNumber(cs.borderTopLeftRadius),
      cssNumber(cs.borderTopRightRadius),
      cssNumber(cs.borderBottomLeftRadius),
      cssNumber(cs.borderBottomRightRadius)
    );

    const lines = [];
    lines.push(`.${cls}{ position:absolute; left:${px2rpx(left)}rpx; top:${px2rpx(top)}rpx; width:${px2rpx(w)}rpx; height:${px2rpx(h)}rpx;`);
    
    const bg = getBackgroundColor(el); 
    if (bg) lines.push(`  background:${bg};`);
    
    if (radius) lines.push(`  border-radius:${px2rpx(radius/ s)}rpx;`);
    
    const color = safeColor(cs.color); 
    if (color) lines.push(`  color:${color};`);
    
    lines.push(`  font-size:${px2rpx(textLayout.fontSize)}rpx;`);
    if (textLayout.fontInfo.weight && textLayout.fontInfo.weight !== '400') lines.push(`  font-weight:${textLayout.fontInfo.weight};`);
    if (textLayout.fontInfo.family !== '系统默认') lines.push(`  font-family:"${textLayout.fontInfo.family}";`);
    lines.push(`  line-height:${px2rpx(textLayout.lineHeight)}rpx;`);
    if (cs.textAlign && cs.textAlign !== 'start') lines.push(`  text-align:${cs.textAlign};`);
    
    lines.push('}');
    
    // 添加字体和相对位置注释
    const comments = [];
    if (textLayout.fontInfo.family !== '系统默认') {
      comments.push(`字体: ${textLayout.fontInfo.family}`);
    }
    if (textLayout.relativeInfo.parentWidth) {
      const relInfo = textLayout.relativeInfo;
      comments.push(`相对父容器: ${relInfo.align} | ${relInfo.relativeX}%,${relInfo.relativeY}% | 父容器:${relInfo.parentWidth}x${relInfo.parentHeight}rpx`);
    }
    if (comments.length > 0) {
      lines.push(`/* ${comments.join(' | ')} */`);
    }
    
    return lines.join('\n');
  }

  function buildImageCss(el, rect, cls){
    const s = scale();
    const cs = getComputedStyle(el);
    const left = rect.left / s, top = rect.top / s, w = rect.width / s, h = rect.height / s;
    const radius = Math.max(
      cssNumber(cs.borderTopLeftRadius),
      cssNumber(cs.borderTopRightRadius),
      cssNumber(cs.borderBottomLeftRadius),
      cssNumber(cs.borderBottomRightRadius)
    );
    const lines = [];
    lines.push(`.${cls}{ position:absolute; left:${px2rpx(left)}rpx; top:${px2rpx(top)}rpx; width:${px2rpx(w)}rpx; height:${px2rpx(h)}rpx;`);
    if (radius) lines.push(`  border-radius:${px2rpx(radius/ s)}rpx; overflow:hidden;`);
    lines.push('}');
    return lines.join('\n');
  }

  function buildContainerCss(el, rect, cls){
    const s = scale();
    const cs = getComputedStyle(el);
    const left = rect.left / s, top = rect.top / s, w = rect.width / s, h = rect.height / s;
    const radius = Math.max(
      cssNumber(cs.borderTopLeftRadius),
      cssNumber(cs.borderTopRightRadius),
      cssNumber(cs.borderBottomLeftRadius),
      cssNumber(cs.borderBottomRightRadius)
    );
    const lines = [];
    lines.push(`.${cls}{ position:absolute; left:${px2rpx(left)}rpx; top:${px2rpx(top)}rpx; width:${px2rpx(w)}rpx; height:${px2rpx(h)}rpx;`);
    
    const bg = getBackgroundColor(el); 
    if (bg) lines.push(`  background:${bg};`);
    
    if (radius) lines.push(`  border-radius:${px2rpx(radius/ s)}rpx;`);
    if (cs.border && cs.border !== 'none') lines.push(`  border:${cs.border};`);
    
    lines.push('}');
    return lines.join('\n');
  }

  function buildBoxCss(el, rect, cls){
    const s = scale();
    const cs = getComputedStyle(el);
    const left = rect.left / s, top = rect.top / s, w = rect.width / s, h = rect.height / s;
    const radius = Math.max(
      cssNumber(cs.borderTopLeftRadius),
      cssNumber(cs.borderTopRightRadius),
      cssNumber(cs.borderBottomLeftRadius),
      cssNumber(cs.borderBottomRightRadius)
    );
    const lines = [];
    lines.push(`.${cls}{ position:absolute; left:${px2rpx(left)}rpx; top:${px2rpx(top)}rpx; width:${px2rpx(w)}rpx; height:${px2rpx(h)}rpx;`);
    
    const bg = getBackgroundColor(el); 
    if (bg) lines.push(`  background:${bg};`);
    
    if (radius) lines.push(`  border-radius:${px2rpx(radius/ s)}rpx;`);
    
    lines.push('}');
    return lines.join('\n');
  }

  function slug(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24) || 'block'; }

  let elCurrent = null;
  // 输出格式控制（紧凑模式 + 历史记录）
  let compactMode = false;
  function toggleCompactMode(){ compactMode = !compactMode; console.log('紧凑模式', compactMode ? '开启' : '关闭'); }
  function formatBundle(bundle){
    if (!compactMode) return bundle;
    try {
      // 简单压缩空白
      return bundle
        .replace(/\s+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/\s{2,}/g, ' ')
        .replace(/;\s+/g, ';');
    } catch(e){ return bundle; }
  }

  const codeHistory = (()=>{ try { return JSON.parse(localStorage.getItem('measureHistory')||'[]'); } catch(e){ return []; } })();
  function saveToHistory(code){
    try {
      codeHistory.unshift({ time: Date.now(), code });
      if (codeHistory.length > 50) codeHistory.pop();
      localStorage.setItem('measureHistory', JSON.stringify(codeHistory));
    } catch(e){}
  }
  function showHistory(){
    try {
      console.log('历史记录(最近10条):', codeHistory.slice(0, 10));
    } catch(e){ console.log('无法读取历史记录'); }
  }

  function buildCode(el, rect){
    elCurrent = el;
    const text = (el.innerText || '').trim();
    const elementType = detectElementType(el);
    const parentLayout = analyzeLayout(el.parentElement);
    const cls = `m-${elementType}-${slug(text || el.tagName)}-${Math.random().toString(36).slice(2,6)}`;

    // 分析层级关系
    const hierarchy = analyzeHierarchy(el);
    const isTopLevel = hierarchy.length <= 2;
    const hasBackground = getBackgroundColor(el) !== '';

    let css, wxml;
    
    switch(elementType) {
      case 'image':
        const src = getImageSrc(el);
        css = buildImageCss(el, rect, cls);
        wxml = src ? `<image class="${cls}" src="${src}" mode="aspectFill"></image>` : `<view class="${cls}"></view>`;
        break;
      case 'text':
        css = buildTextCss(el, rect, cls);
        const content = text.replace(/\s+/g,' ').slice(0,140);
        wxml = `<view class="${cls}">${content}</view>`;
        break;
      case 'container':
        css = buildContainerCss(el, rect, cls);
        wxml = `<view class="${cls}">${text || ''}</view>`;
        break;
      case 'button':
        css = buildTextCss(el, rect, cls);
        wxml = `<button class="${cls}">${text}</button>`;
        break;
      default:
        css = buildBoxCss(el, rect, cls);
        wxml = `<view class="${cls}"></view>`;
    }

    // 添加详细信息注释
    const info = [];
    if (hierarchy.length > 1) info.push(`层级: ${hierarchy.length}层`);
    if (hasBackground) info.push('有背景色');
    if (isTopLevel) info.push('顶层元素');
    if (parentLayout && parentLayout.type) info.push(`布局: ${parentLayout.type}`);
    
    const infoComment = info.length > 0 ? `\n/* ${info.join(', ')} */` : '';
    
    return { css: css + infoComment, wxml, elementType, isTopLevel, hasBackground, layoutType: parentLayout?.type };
  }

  // 批量模式
  let batchMode = false;
  let selectedElements = [];
  function toggleBatchMode(){
    batchMode = !batchMode;
    if (batchMode) {
      selectedElements = [];
      console.log('批量选择模式已开启 - 按住 Ctrl 点击多个元素');
      alert('批量选择模式：按住 Ctrl 依次点击要导出的元素；再次 Shift+B 生成并复制代码');
    } else {
      if (selectedElements.length > 0) {
        const parts = selectedElements.map(el => {
          const rect = el.getBoundingClientRect();
          const out = buildCode(el, rect);
          let piece = `/* WXSS - ${out.elementType}${out.isTopLevel ? ' (顶层)' : ''}${out.layoutType ? ' | 布局: ' + out.layoutType : ''} */\n${out.css}\n\n<!-- WXML -->\n${out.wxml}`;
          return formatBundle(piece);
        });
        const batchCode = parts.join('\n\n');
        copy(batchCode);
        saveToHistory(batchCode);
        console.log('批量代码已生成并复制');
      }
      selectedElements = [];
    }
  }

  function handler(e){
    e.preventDefault(); e.stopPropagation();
    // 忽略微信开发者工具顶部系统栏（通过高度与固定定位粗略排除）
    try {
      const t = e.target;
      const cs = getComputedStyle(t);
      if (cs.position === 'fixed' && (t.clientHeight <= 44 || t.clientHeight >= window.innerHeight - 20)) {
        console.log('忽略系统栏/边界区域');
        return;
      }
    } catch(err) {}
    const rect = e.target.getBoundingClientRect();
    showBox(rect);

    // 批量模式：Ctrl 选择
    if (batchMode && (e.ctrlKey || e.metaKey)) {
      selectedElements.push(e.target);
      console.log(`已选择 ${selectedElements.length} 个元素`);
      return;
    }

    const out = buildCode(e.target, rect);
    let bundle = `/* WXSS - ${out.elementType}${out.isTopLevel ? ' (顶层)' : ''}${out.layoutType ? ' | 布局: ' + out.layoutType : ''} */\n${out.css}\n\n<!-- WXML -->\n${out.wxml}`;
    bundle = formatBundle(bundle);
    console.clear();
    console.log('📋 生成的代码：');
    console.log('='.repeat(50));
    console.log(bundle);
    console.log('='.repeat(50));
    console.log('💡 提示：代码已自动复制到剪贴板，可直接粘贴到编辑器中');
    console.log('⚠️ 注意：请勿在控制台中直接执行 CSS 代码');
    copy(bundle);
    saveToHistory(bundle);
    
    // 显示详细信息
    console.log(`元素类型: ${out.elementType}`);
    console.log(`是否顶层: ${out.isTopLevel}`);
    console.log(`有背景色: ${out.hasBackground}`);
    console.log(`层级深度: ${analyzeHierarchy(e.target).length}`);
    console.log(`背景色: ${getBackgroundColor(e.target) || '无'}`);
    console.log(`布局类型: ${out.layoutType || 'normal'}`);
    
    // 如果是文本元素，显示字体和相对位置信息
    if (out.elementType === 'text' && hasText(e.target)) {
      const textLayout = analyzeTextLayout(e.target, rect, scale());
      console.log(`字体信息: ${textLayout.fontInfo.family} | 粗细:${textLayout.fontInfo.weight}`);
      console.log(`原始字体族: ${textLayout.fontInfo.rawFamily}`);
      if (textLayout.relativeInfo.parentWidth) {
        console.log(`文本相对位置: ${textLayout.relativeInfo.align} (${textLayout.relativeInfo.relativeX}%, ${textLayout.relativeInfo.relativeY}%)`);
        console.log(`父容器尺寸: ${textLayout.relativeInfo.parentWidth}x${textLayout.relativeInfo.parentHeight}rpx`);
      }
    }
  }

  // 安全包装处理
  function safeHandler(e){
    try { handler(e); }
    catch (error) {
      console.error('代码生成失败:', error);
      alert('代码生成失败，请重试');
    }
  }

  function cleanup(){
    try { window.removeEventListener('click', safeHandler, true); } catch(e){}
    try { window.removeEventListener('keydown', hotkeys, true); } catch(e){}
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    window.__measureActive = false;
    window.__measureHandler = undefined;
    console.log('测量模式已退出');
  }
  
  function toggle(){
    if (window.__measureActive) { cleanup(); }
    else {
      window.addEventListener('click', safeHandler, true);
      window.addEventListener('keydown', hotkeys, true);
      window.__measureActive = true;
      window.__measureHandler = safeHandler;
      alert('测量模式 v4.0：\n• 点击元素复制 WXML+WXSS\n• 智能识别元素类型和背景色\n• 动态适配设计稿宽度\n• 精确分析层级关系\n\n快捷键：\n• Shift+E 开/关，Esc 退出\n• Shift+B 批量模式，Shift+C 紧凑模式\n\n⚠️ 重要提示：\n生成的代码已自动复制，请粘贴到编辑器中使用\n请勿在控制台直接执行 CSS 代码！');
    }
  }
  
  function hotkeys(e){ 
    if (e.key === 'Escape') { e.preventDefault(); cleanup(); } 
    if (e.key.toLowerCase()==='e' && e.shiftKey){ e.preventDefault(); toggle(); }
    if (e.key.toLowerCase()==='b' && e.shiftKey){ e.preventDefault(); toggleBatchMode(); }
    if (e.key.toLowerCase()==='c' && e.shiftKey){ e.preventDefault(); toggleCompactMode(); }
    if (e.key.toLowerCase()==='h' && e.shiftKey){ e.preventDefault(); showHistory(); }
  }

  toggle();
})();
