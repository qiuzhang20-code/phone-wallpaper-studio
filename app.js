// Phone Wallpaper Studio - Pure Client-Side High-Res Canvas Engine
(function () {
  const canvas = document.getElementById('previewCanvas');
  const ctx = canvas.getContext('2d');

  const state = {
    mode: 'mesh', width: 1080, height: 2400, lockscreen: true,
    mesh: { bg: '#0f172a', radius: 62, noise: 18, showHandles: true, points: [{ x: 0.22, y: 0.22, color: '#6366f1' }, { x: 0.82, y: 0.30, color: '#ec4899' }, { x: 0.25, y: 0.76, color: '#06b6d4' }, { x: 0.78, y: 0.82, color: '#f59e0b' }], draggingIndex: -1 },
    themes: { category: 'all', selectedId: 'city-beijing', title: '紫禁之巅', sub: 'BEIJING · 宫墙深雪 岁岁安澜', seal: '北京', bg1: '#8b1e24', bg2: '#3d090c', accent: '#f5d08a', showCalendar: false, showPattern: true },
    geometry: { style: 'mountains', presetIndex: 0, layers: 6, noise: 15, celestial: true, seed: 42 },
    text: { main: '保持热爱\n奔赴山海', sub: 'STAY FOCUSED · KEEP GROWING', layout: 'center', size: 78, bg1: '#141e30', bg2: '#243b55', color: '#f8fafc', showCal: true },
    photo: { img: null, frame: 'polaroid', filter: 'none', caption: '记录此刻的温柔与光', scale: 100, blur: 36, showDate: true },
  };

  const MESH_PRESETS = [
    { name: '极光幻紫', bg: '#0f172a', colors: ['#6366f1', '#ec4899', '#06b6d4', '#f59e0b'] },
    { name: '日落橘粉', bg: '#2d142c', colors: ['#ee4540', '#ff9a76', '#f7c59f', '#801336'] },
    { name: '奶油杏仁', bg: '#f6efe7', colors: ['#e8c5a5', '#f3d8c7', '#d4a373', '#faedcd'] },
    { name: '深空曜石', bg: '#090d16', colors: ['#1e3a8a', '#312e81', '#0f766e', '#1e293b'] },
    { name: '抹茶青岚', bg: '#132a13', colors: ['#4f772d', '#90a955', '#ecf39e', '#31572c'] },
    { name: '莫兰迪雾蓝', bg: '#e6ecf0', colors: ['#8da9c4', '#b8c9d9', '#d6ccc2', '#6c8ead'] },
    { name: '赛博霓虹', bg: '#090014', colors: ['#ff007f', '#00f0ff', '#7000ff', '#ffbe0b'] },
    { name: '朱红鎏金', bg: '#450a0a', colors: ['#b91c1c', '#f59e0b', '#dc2626', '#fde68a'] },
  ];

  const GEO_PRESETS = [
    { name: '青绿山水', sky1: '#0f2027', sky2: '#2c5364', colors: ['#a8dadc', '#457b9d', '#2a5a78', '#1d3557', '#112236', '#09131f'], accent: '#f1faee' },
    { name: '落日余晖', sky1: '#2b1055', sky2: '#ff758c', colors: ['#ff9a9e', '#f67280', '#c06c84', '#6c5b7b', '#355c7d', '#1b263b'], accent: '#ffe5b4' },
    { name: '水墨留白', sky1: '#f4f1ea', sky2: '#e2dcd0', colors: ['#c8c2b4', '#9e9788', '#756f63', '#4f4a41', '#2f2c27', '#1a1816'], accent: '#b91c1c' },
    { name: '极地蓝冰', sky1: '#0b132b', sky2: '#1c2541', colors: ['#5bc0be', '#3a506b', '#273c57', '#1c2541', '#111a30', '#080e1d'], accent: '#e0fbfc' },
    { name: '暖沙大漠', sky1: '#f6d365', sky2: '#fda085', colors: ['#f3b778', '#e08e5a', '#c46542', '#9b4432', '#682b24', '#3d1816'], accent: '#fff7e6' },
    { name: '包豪斯经典', sky1: '#f5f2eb', sky2: '#eae4d7', colors: ['#d62828', '#003049', '#f77f00', '#fcbf49', '#264653', '#1d1d1d'], accent: '#d62828' },
  ];

  const THEME_TEMPLATES = [
    { id: 'city-beijing', cat: 'city', name: '北京 · 故宫', badge: '🏯', subName: '红墙琉璃', title: '紫禁之巅', sub: 'BEIJING · 宫墙深雪 岁岁安澜', seal: '北京', bg1: '#8b1e24', bg2: '#3d090c', accent: '#f5d08a', art: 'city-palace' },
    { id: 'city-shanghai', cat: 'city', name: '上海 · 外滩', badge: '🗼', subName: '陆家嘴夜景', title: '魔都夜色', sub: 'SHANGHAI · 璀璨外滩 奔赴星海', seal: '沪上', bg1: '#0f172a', bg2: '#1e1b4b', accent: '#38bdf8', art: 'city-shanghai' },
    { id: 'city-hangzhou', cat: 'city', name: '杭州 · 西湖', badge: '🌉', subName: '青绿烟雨', title: '烟雨西湖', sub: 'HANGZHOU · 淡妆浓抹总相宜', seal: '西湖', bg1: '#134e4a', bg2: '#042f2e', accent: '#ccfbf1', art: 'city-westlake' },
    { id: 'city-xian', cat: 'city', name: '西安 · 长安', badge: '🏮', subName: '大唐鎏金', title: '梦回长安', sub: 'XI\'AN · 雁塔晨钟 盛世如愿', seal: '长安', bg1: '#451a03', bg2: '#1c0a00', accent: '#fbbf24', art: 'city-pagoda' },
    { id: 'city-chengdu', cat: 'city', name: '成都 · 锦里', badge: '🐼', subName: '翠竹巴适', title: '巴适成都', sub: 'CHENGDU · 烟火人间 慢享生活', seal: '蓉城', bg1: '#14532d', bg2: '#052e16', accent: '#dcfce7', art: 'city-bamboo' },
    { id: 'city-chongqing', cat: 'city', name: '重庆 · 洪崖洞', badge: '🌃', subName: '山城霓虹', title: '山城浪漫', sub: 'CHONGQING · 8D 魔幻立体之城', seal: '渝州', bg1: '#4c0519', bg2: '#1a040c', accent: '#fda4af', art: 'city-mountaincity' },
    { id: 'city-dali', cat: 'city', name: '大理 · 洱海', badge: '⛵', subName: '苍山明月', title: '风花雪月', sub: 'DALI · 苍山不墨千秋画 洱海无弦万古琴', seal: '大理', bg1: '#1e3a5f', bg2: '#0c1d33', accent: '#e0f2fe', art: 'city-erhai' },
    { id: 'city-lhasa', cat: 'city', name: '拉萨 · 布达拉', badge: '🏔️', subName: '雪域圣境', title: '日光之城', sub: 'LHASA · 离天空最近的信仰', seal: '雪域', bg1: '#1e40af', bg2: '#0f172a', accent: '#fef3c7', art: 'city-potala' },

    { id: 'career-dev', cat: 'career', name: '程序员', badge: '💻', subName: '极客深空', title: '永无 BUG', sub: 'CLEAN CODE · 准点下班', seal: '极客', bg1: '#0b1120', bg2: '#020617', accent: '#34d399', art: 'career-code' },
    { id: 'career-medical', cat: 'career', name: '医护人员', badge: '🩺', subName: '治愈薄荷', title: '仁心仁术', sub: 'GUARDIAN OF LIFE · 平安顺遂', seal: '守护', bg1: '#0f766e', bg2: '#134e4a', accent: '#ccfbf1', art: 'career-med' },
    { id: 'career-teacher', cat: 'career', name: '人民教师', badge: '📚', subName: '书卷墨绿', title: '桃李满园', sub: '春风化雨 · 润物无声', seal: '育人', bg1: '#1e3a34', bg2: '#0f201c', accent: '#fde68a', art: 'career-book' },
    { id: 'career-designer', cat: 'career', name: '设计师', badge: '🎨', subName: '灵感撞色', title: '一稿通过', sub: 'DESIGN WITH SOUL · 灵感永动', seal: '创意', bg1: '#312e81', bg2: '#1e1b4b', accent: '#f472b6', art: 'career-design' },
    { id: 'career-finance', cat: 'career', name: '金融商务', badge: '📊', subName: '黑金复利', title: '价值复利', sub: 'STEADY GROWTH · 稳健致远', seal: '共赢', bg1: '#171717', bg2: '#0a0a0a', accent: '#eab308', art: 'career-chart' },
    { id: 'career-exam', cat: 'career', name: '考研 / 考公', badge: '🎓', subName: '星辰上岸', title: '一战上岸', sub: '逢考必过 · 顶峰相见', seal: '上岸', bg1: '#1e3a8a', bg2: '#0f172a', accent: '#fde047', art: 'career-star' },
    { id: 'career-lawyer', cat: 'career', name: '法律 / 律师', badge: '⚖️', subName: '庄重鎏金', title: '心存正义', sub: 'RULE OF LAW · 步履不停', seal: '公正', bg1: '#1e293b', bg2: '#090d16', accent: '#e2c07d', art: 'career-scale' },
    { id: 'career-founder', cat: 'career', name: '创业 / 自由职业', badge: '🧭', subName: '日出琥珀', title: '掌控人生', sub: 'BUILD YOUR OWN PATH', seal: '破局', bg1: '#7c2d12', bg2: '#271007', accent: '#fed7aa', art: 'career-compass' },

    { id: 'work-focus', cat: 'work', name: '保持专注', badge: '🎯', subName: '商务深蓝', title: '保持专注', sub: 'DEEP WORK · 拒绝内耗', seal: '自律', bg1: '#0f172a', bg2: '#1e293b', accent: '#e2e8f0', art: 'focus' },
    { id: 'work-rich', cat: 'work', name: '搞钱要紧', badge: '💰', subName: '黑金质感', title: '顺风顺水\n暴富暴美', sub: 'FOCUS ON VALUE · 2026', seal: '发财', bg1: '#1c1917', bg2: '#0c0a09', accent: '#fbbf24', art: 'coin' },
    { id: 'work-calm', cat: 'work', name: '稳步向上', badge: '📈', subName: '莫兰迪绿', title: '日拱一卒\n功不唐捐', sub: 'ONE STEP AT A TIME', seal: '精进', bg1: '#1e3a34', bg2: '#0f201c', accent: '#d1fae5', art: 'stairs' },
    { id: 'work-zen', cat: 'work', name: '情绪稳定', badge: '🍵', subName: '清茶米白', title: '不慌不忙\n自有光芒', sub: 'STAY CALM · STAY SHARP', seal: '静心', bg1: '#f3efe6', bg2: '#e2dac9', accent: '#334155', art: 'zen' },

    { id: 'zodiac-rat', cat: 'zodiac', name: '子鼠 · 机智', badge: '🐭', subName: '生肖国潮', title: '灵鼠纳福', sub: '机敏灵动 · 岁岁安康', seal: '子鼠', bg1: '#1e3a5f', bg2: '#0f1d33', accent: '#f5d08a', art: 'zodiac', glyph: '鼠' },
    { id: 'zodiac-ox', cat: 'zodiac', name: '丑牛 · 稳健', badge: '🐮', subName: '生肖国潮', title: '牛气冲天', sub: '脚踏实地 · 耕耘有获', seal: '丑牛', bg1: '#3f2e21', bg2: '#1f160f', accent: '#f3d5a5', art: 'zodiac', glyph: '牛' },
    { id: 'zodiac-tiger', cat: 'zodiac', name: '寅虎 · 威武', badge: '🐯', subName: '生肖国潮', title: '虎啸风生', sub: '如虎添翼 · 势不可挡', seal: '寅虎', bg1: '#7c2d12', bg2: '#3b1206', accent: '#fde68a', art: 'zodiac', glyph: '虎' },
    { id: 'zodiac-rabbit', cat: 'zodiac', name: '卯兔 · 温润', badge: '🐰', subName: '生肖国潮', title: '玉兔呈祥', sub: '前兔似锦 · 温柔以待', seal: '卯兔', bg1: '#4c1d3d', bg2: '#240b1d', accent: '#fbcfe8', art: 'zodiac', glyph: '兔' },
    { id: 'zodiac-dragon', cat: 'zodiac', name: '辰龙 · 腾飞', badge: '🐉', subName: '生肖国潮', title: '龙腾万里', sub: '鸿运当头 · 万事顺遂', seal: '辰龙', bg1: '#7f1d1d', bg2: '#3b0a0a', accent: '#f5d08a', art: 'zodiac', glyph: '龙' },
    { id: 'zodiac-snake', cat: 'zodiac', name: '巳蛇 · 灵慧', badge: '🐍', subName: '生肖国潮', title: '灵蛇献瑞', sub: '智慧从容 · 锦绣前程', seal: '巳蛇', bg1: '#14532d', bg2: '#072614', accent: '#d9f99d', art: 'zodiac', glyph: '蛇' },
    { id: 'zodiac-horse', cat: 'zodiac', name: '午马 · 奔腾', badge: '🐴', subName: '生肖国潮', title: '马到成功', sub: '一马当先 · 前程似锦', seal: '午马', bg1: '#881337', bg2: '#42081b', accent: '#fde047', art: 'zodiac', glyph: '马' },
    { id: 'zodiac-goat', cat: 'zodiac', name: '未羊 · 吉祥', badge: '🐑', subName: '生肖国潮', title: '三羊开泰', sub: '喜气洋洋 · 和顺致祥', seal: '未羊', bg1: '#1e4e5f', bg2: '#0d2630', accent: '#fef3c7', art: 'zodiac', glyph: '羊' },
    { id: 'zodiac-monkey', cat: 'zodiac', name: '申猴 · 灵巧', badge: '🐵', subName: '生肖国潮', title: '金猴献瑞', sub: '聪明伶俐 · 步步高升', seal: '申猴', bg1: '#78350f', bg2: '#3b1906', accent: '#fef08a', art: 'zodiac', glyph: '猴' },
    { id: 'zodiac-rooster', cat: 'zodiac', name: '酉鸡 · 锦绣', badge: '🐔', subName: '生肖国潮', title: '金鸡报晓', sub: '大吉大利 · 光彩照人', seal: '酉鸡', bg1: '#991b1b', bg2: '#450a0a', accent: '#fcd34d', art: 'zodiac', glyph: '鸡' },
    { id: 'zodiac-dog', cat: 'zodiac', name: '戌狗 · 旺财', badge: '🐶', subName: '生肖国潮', title: '瑞犬迎福', sub: '忠厚守信 · 财源滚滚', seal: '戌狗', bg1: '#3730a3', bg2: '#1e1b4b', accent: '#fde68a', art: 'zodiac', glyph: '狗' },
    { id: 'zodiac-pig', cat: 'zodiac', name: '亥猪 · 圆满', badge: '🐷', subName: '生肖国潮', title: '诸事顺遂', sub: '福气满满 · 平安喜乐', seal: '亥猪', bg1: '#831843', bg2: '#420a21', accent: '#fbcfe8', art: 'zodiac', glyph: '猪' },

    { id: 'animal-cat', cat: 'animal', name: '治愈橘猫', badge: '🐱', subName: '奶油萌宠', title: '平安喜乐', sub: 'MEOW · 慢下来享受生活', seal: '撸猫', bg1: '#fef3c7', bg2: '#fde68a', accent: '#78350f', art: 'animal', emoji: '🐱' },
    { id: 'animal-shiba', cat: 'animal', name: '元气柴犬', badge: '🐕', subName: '暖橘治愈', title: '元气满满', sub: 'GOOD VIBES ONLY', seal: '开心', bg1: '#ffedd5', bg2: '#fed7aa', accent: '#9a3412', art: 'animal', emoji: '🐕' },
    { id: 'animal-whale', cat: 'animal', name: '深海蓝鲸', badge: '🐋', subName: '静谧星海', title: '心有山海', sub: '静而不争 · 自由自在', seal: '自由', bg1: '#0c4a6e', bg2: '#082f49', accent: '#bae6fd', art: 'animal', emoji: '🐋' },
    { id: 'animal-deer', cat: 'animal', name: '林深见鹿', badge: '🦌', subName: '森系治愈', title: '林深时见鹿', sub: '海蓝时见鲸 · 梦醒时见你', seal: '治愈', bg1: '#14362d', bg2: '#0a1f19', accent: '#d8f3dc', art: 'animal', emoji: '🦌' },

    { id: 'fest-spring', cat: 'festival', name: '新春大吉', badge: '🏮', subName: '朱红灯笼', title: '新春大吉', sub: '辞旧迎新 · 万事胜意', seal: '福字', bg1: '#991b1b', bg2: '#450a0a', accent: '#fde047', art: 'lantern' },
    { id: 'fest-midautumn', cat: 'festival', name: '中秋月圆', badge: '🌕', subName: '月满山河', title: '但愿人长久', sub: '千里共婵娟 · 中秋快乐', seal: '团圆', bg1: '#0f172a', bg2: '#1e1b4b', accent: '#fef08a', art: 'moon' },
    { id: 'fest-dragonboat', cat: 'festival', name: '端午安康', badge: '🎋', subName: '青绿国风', title: '端午安康', sub: '粽情飘香 · 岁岁平安', seal: '安康', bg1: '#115e59', bg2: '#042f2e', accent: '#ccfbf1', art: 'bamboo' },
    { id: 'fest-christmas', cat: 'festival', name: '冬日圣诞', badge: '🎄', subName: '静谧雪夜', title: 'MERRY CHRISTMAS', sub: '平安夜 · 愿你被世界温柔以待', seal: '平安', bg1: '#14532d', bg2: '#052e16', accent: '#fef3c7', art: 'snow' },

    { id: 'min-paper', cat: 'minimal', name: '极简纸白', badge: '🤍', subName: '留白美学', title: 'LESS IS MORE', sub: '少即是多 · 保持纯粹', seal: '极简', bg1: '#f8f6f1', bg2: '#ebe6dc', accent: '#1f2937', art: 'minimal-circle' },
    { id: 'min-obsidian', cat: 'minimal', name: '暗夜曜石', badge: '🖤', subName: '纯粹极黑', title: 'SILENCE', sub: '静水流深 · 沉淀自我', seal: '克制', bg1: '#111318', bg2: '#050608', accent: '#e2e8f0', art: 'minimal-line' },
    { id: 'min-morandi', cat: 'minimal', name: '莫兰迪灰蓝', badge: '🫧', subName: '柔和护眼', title: 'BREATHE', sub: '放慢呼吸 · 感受当下', seal: '松弛', bg1: '#cbd5e1', bg2: '#94a3b8', accent: '#1e293b', art: 'minimal-arch' },
  ];

  const QUOTES = [
    { label: '保持热爱', main: '保持热爱\n奔赴山海', sub: 'STAY FOCUSED · KEEP GROWING' },
    { label: '自律自由', main: '高度自律\n绝对自由', sub: 'DISCIPLINE EQUALS FREEDOM' },
    { label: '平安喜乐', main: '平安喜乐\n万事胜意', sub: 'PEACE & JOY EVERY DAY' },
    { label: '慢慢来', main: '慢慢来\n谁还没有一个努力的过程', sub: 'TRUST THE TIMING' },
    { label: '古风静心', main: '行到水穷处\n坐看云起时', sub: '王维 · 终南别业' },
  ];

  function mulberry32(a) { return function () { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let noiseCanvas = null;
  function getNoiseTile() {
    if (noiseCanvas) return noiseCanvas;
    noiseCanvas = document.createElement('canvas'); noiseCanvas.width = 256; noiseCanvas.height = 256;
    const nctx = noiseCanvas.getContext('2d'), imgData = nctx.createImageData(256, 256), d = imgData.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255; }
    nctx.putImageData(imgData, 0, 0); return noiseCanvas;
  }
  function applyNoise(targetCtx, w, h, strength) {
    if (strength <= 0) return;
    targetCtx.save(); targetCtx.globalAlpha = strength / 240; targetCtx.globalCompositeOperation = 'overlay';
    targetCtx.fillStyle = targetCtx.createPattern(getNoiseTile(), 'repeat'); targetCtx.fillRect(0, 0, w, h); targetCtx.restore();
  }
  function createSamplePhoto() {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 1500; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 1000); sky.addColorStop(0, '#1e3c72'); sky.addColorStop(0.5, '#e88d67'); sky.addColorStop(1, '#f3d5b5');
    g.fillStyle = sky; g.fillRect(0, 0, 1200, 1500);
    g.fillStyle = 'rgba(255,245,220,0.92)'; g.beginPath(); g.arc(600, 720, 150, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5c4b51'; g.beginPath(); g.moveTo(0, 960); g.quadraticCurveTo(320, 760, 680, 920); g.quadraticCurveTo(960, 810, 1200, 940); g.lineTo(1200, 1500); g.lineTo(0, 1500); g.fill();
    const sea = g.createLinearGradient(0, 940, 0, 1500); sea.addColorStop(0, '#3a4f66'); sea.addColorStop(1, '#1a2533'); g.fillStyle = sea; g.fillRect(0, 940, 1200, 560);
    g.fillStyle = 'rgba(255,232,185,0.45)'; for (let i = 0; i < 16; i++) { const rw = Math.max(30, 240 - i * 12); g.fillRect(600 - rw / 2 + Math.sin(i) * 14, 965 + i * 26, rw, 8); }
    return c;
  }
  const samplePhotoCanvas = createSamplePhoto();
  function isColorLight(hex) { const c = hex.replace('#', ''); if (c.length !== 6) return true; return (parseInt(c.slice(0, 2), 16) * 299 + parseInt(c.slice(2, 4), 16) * 587 + parseInt(c.slice(4, 6), 16) * 114) / 1000 > 135; }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function hexToRgba(hex, alpha) { const c = hex.replace('#', ''); if (c.length !== 6) return `rgba(255,255,255,${alpha})`; return `rgba(${parseInt(c.slice(0, 2), 16)},${parseInt(c.slice(2, 4), 16)},${parseInt(c.slice(4, 6), 16)},${alpha})`; }

  function drawMinimalCalendar(c, w, h, color, yStartRatio = 0.67) {
    const now = new Date(), year = now.getFullYear(), month = now.getMonth(), today = now.getDate();
    const firstDay = new Date(year, month, 1).getDay(), daysInMonth = new Date(year, month + 1, 0).getDate();
    const calW = w * 0.76, startX = (w - calW) / 2, startY = h * yStartRatio, cellW = calW / 7, cellH = w * 0.068;
    c.save(); c.fillStyle = isColorLight(color) ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.45)';
    roundRect(c, startX - w * 0.04, startY - w * 0.09, calW + w * 0.08, cellH * 7.8, w * 0.035); c.fill();
    c.fillStyle = color; c.globalAlpha = 0.92; c.font = `600 ${Math.round(w * 0.036)}px "PingFang SC","Microsoft YaHei",sans-serif`; c.textAlign = 'center';
    c.fillText(`${year} 年 ${month + 1} 月`, w / 2, startY - w * 0.025);
    c.globalAlpha = 0.6; c.font = `500 ${Math.round(w * 0.024)}px "PingFang SC","Microsoft YaHei",sans-serif`;
    ['日', '一', '二', '三', '四', '五', '六'].forEach((wd, i) => c.fillText(wd, startX + cellW * (i + 0.5), startY + cellH * 0.65));
    c.font = `500 ${Math.round(w * 0.026)}px -apple-system,sans-serif`;
    for (let d = 1; d <= daysInMonth; d++) {
      const idx = firstDay + d - 1, col = idx % 7, row = Math.floor(idx / 7) + 1, cx = startX + cellW * (col + 0.5), cy = startY + cellH * (row + 0.72);
      if (d === today) {
        c.save(); c.globalAlpha = 0.95; c.fillStyle = '#ef4444'; c.beginPath(); c.arc(cx, cy - w * 0.008, w * 0.026, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.font = `700 ${Math.round(w * 0.026)}px -apple-system,sans-serif`; c.fillText(String(d), cx, cy); c.restore();
      } else { c.globalAlpha = 0.88; c.fillStyle = color; c.fillText(String(d), cx, cy); }
    }
    c.restore();
  }

  function drawSeal(c, x, y, size, text) {
    if (!text) return;
    c.save(); c.fillStyle = '#c81e1e'; roundRect(c, x - size / 2, y - size / 2, size, size, size * 0.14); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = Math.max(2, size * 0.04);
    roundRect(c, x - size / 2 + size * 0.08, y - size / 2 + size * 0.08, size * 0.84, size * 0.84, size * 0.08); c.stroke();
    c.fillStyle = '#fff5f5'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const chars = Array.from(text.trim()).slice(0, 4);
    if (chars.length <= 2) {
      c.font = `700 ${Math.round(size * 0.36)}px "STKaiti","KaiTi","Songti SC",serif`;
      if (chars.length === 1) c.fillText(chars[0], x, y + size * 0.02);
      else { c.fillText(chars[0], x, y - size * 0.2); c.fillText(chars[1], x, y + size * 0.22); }
    } else {
      c.font = `700 ${Math.round(size * 0.31)}px "STKaiti","KaiTi","Songti SC",serif`;
      c.fillText(chars[0], x + size * 0.2, y - size * 0.2); c.fillText(chars[1], x + size * 0.2, y + size * 0.2);
      c.fillText(chars[2], x - size * 0.2, y - size * 0.2); if (chars[3]) c.fillText(chars[3], x - size * 0.2, y + size * 0.2);
    }
    c.restore();
  }

  function renderMesh(c, w, h, isExport) {
    const m = state.mesh; c.fillStyle = m.bg; c.fillRect(0, 0, w, h);
    const maxR = Math.max(w, h) * (m.radius / 100);
    m.points.forEach((p) => {
      const px = p.x * w, py = p.y * h, grad = c.createRadialGradient(px, py, 0, px, py, maxR);
      grad.addColorStop(0, p.color); grad.addColorStop(0.45, hexToRgba(p.color, 0.58)); grad.addColorStop(1, hexToRgba(p.color, 0));
      c.fillStyle = grad; c.fillRect(0, 0, w, h);
    });
    applyNoise(c, w, h, m.noise);
    if (!isExport && m.showHandles) {
      m.points.forEach((p) => {
        c.save(); c.beginPath(); c.arc(p.x * w, p.y * h, w * 0.024, 0, Math.PI * 2);
        c.fillStyle = p.color; c.fill(); c.lineWidth = w * 0.006; c.strokeStyle = '#fff'; c.stroke(); c.restore();
      });
    }
  }

  function renderThemes(c, w, h) {
    const t = state.themes, tpl = THEME_TEMPLATES.find((x) => x.id === t.selectedId) || THEME_TEMPLATES[0];
    const bg = c.createLinearGradient(0, 0, w * 0.3, h); bg.addColorStop(0, t.bg1); bg.addColorStop(1, t.bg2); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const glow = c.createRadialGradient(w * 0.5, h * 0.44, 0, w * 0.5, h * 0.44, w * 0.65);
    glow.addColorStop(0, hexToRgba(t.accent, 0.16)); glow.addColorStop(1, hexToRgba(t.accent, 0)); c.fillStyle = glow; c.fillRect(0, 0, w, h);
    if (t.showPattern) {
      c.save(); const rand = mulberry32(tpl.id.length * 997 + 13); c.fillStyle = t.accent;
      for (let i = 0; i < 65; i++) { c.globalAlpha = 0.05 + rand() * 0.25; c.beginPath(); c.arc(rand() * w, rand() * h, 1.5 + rand() * 4, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 0.18; c.strokeStyle = t.accent; c.lineWidth = 2; roundRect(c, w * 0.06, h * 0.04, w * 0.88, h * 0.92, w * 0.04); c.stroke(); c.restore();
    }
    const centerY = t.showCalendar ? h * 0.36 : h * 0.44;
    c.save();
    if (tpl.art === 'zodiac') {
      c.strokeStyle = hexToRgba(t.accent, 0.35); c.lineWidth = 3; c.beginPath(); c.arc(w / 2, centerY, w * 0.27, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = hexToRgba(t.accent, 0.16); c.lineWidth = 10; c.beginPath(); c.arc(w / 2, centerY, w * 0.30, 0, Math.PI * 2); c.stroke();
      const mg = c.createRadialGradient(w / 2, centerY - w * 0.06, w * 0.02, w / 2, centerY, w * 0.25);
      mg.addColorStop(0, hexToRgba(t.accent, 0.22)); mg.addColorStop(1, hexToRgba(t.accent, 0.04)); c.fillStyle = mg; c.beginPath(); c.arc(w / 2, centerY, w * 0.25, 0, Math.PI * 2); c.fill();
      c.fillStyle = t.accent; c.font = `700 ${Math.round(w * 0.28)}px "STKaiti","KaiTi","Songti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tpl.glyph, w / 2, centerY + w * 0.015);
    } else if (tpl.art === 'animal') {
      c.fillStyle = hexToRgba(t.accent, 0.12); c.beginPath(); c.arc(w / 2, centerY, w * 0.24, 0, Math.PI * 2); c.fill();
      c.strokeStyle = hexToRgba(t.accent, 0.28); c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.arc(w / 2, centerY, w * 0.275, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.font = `${Math.round(w * 0.24)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tpl.emoji, w / 2, centerY + w * 0.01);
    } else if (tpl.art === 'lantern') {
      c.strokeStyle = t.accent; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, centerY - w * 0.34); c.lineTo(w / 2, centerY - w * 0.18); c.stroke();
      c.fillStyle = '#dc2626'; c.beginPath(); c.ellipse(w / 2, centerY, w * 0.2, w * 0.17, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = t.accent; c.lineWidth = 5; c.stroke();
      c.lineWidth = 2.5; c.beginPath(); c.ellipse(w / 2, centerY, w * 0.10, w * 0.17, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = t.accent; roundRect(c, w / 2 - w * 0.075, centerY - w * 0.195, w * 0.15, w * 0.032, 8); c.fill(); roundRect(c, w / 2 - w * 0.075, centerY + w * 0.163, w * 0.15, w * 0.032, 8); c.fill();
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(w / 2 + i * 9, centerY + w * 0.195); c.lineTo(w / 2 + i * 11, centerY + w * 0.31); c.stroke(); }
      c.fillStyle = t.accent; c.font = `700 ${Math.round(w * 0.12)}px "STKaiti","KaiTi",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', w / 2, centerY + 4);
    } else if (tpl.art === 'moon') {
      const mg = c.createRadialGradient(w / 2, centerY, w * 0.12, w / 2, centerY, w * 0.36);
      mg.addColorStop(0, 'rgba(254,240,138,0.95)'); mg.addColorStop(0.55, 'rgba(254,240,138,0.2)'); mg.addColorStop(1, 'rgba(254,240,138,0)');
      c.fillStyle = mg; c.beginPath(); c.arc(w / 2, centerY, w * 0.36, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef9c3'; c.beginPath(); c.arc(w / 2, centerY, w * 0.18, 0, Math.PI * 2); c.fill();
      c.fillStyle = hexToRgba(t.bg1, 0.55); roundRect(c, w * 0.22, centerY + w * 0.07, w * 0.42, w * 0.036, 99); c.fill();
    } else if (tpl.art === 'snow') {
      c.fillStyle = hexToRgba(t.accent, 0.18);
      for (let tier = 0; tier < 3; tier++) { const ty = centerY - w * 0.20 + tier * w * 0.10, tw = w * (0.14 + tier * 0.065); c.beginPath(); c.moveTo(w / 2, ty); c.lineTo(w / 2 - tw, ty + w * 0.16); c.lineTo(w / 2 + tw, ty + w * 0.16); c.closePath(); c.fill(); }
      c.fillStyle = '#fde047'; c.font = `${Math.round(w * 0.07)}px sans-serif`; c.textAlign = 'center'; c.fillText('✦', w / 2, centerY - w * 0.21);
    } else if (['focus', 'coin', 'stairs', 'zen', 'bamboo'].includes(tpl.art)) {
      c.strokeStyle = hexToRgba(t.accent, 0.32); c.lineWidth = 3; c.beginPath(); c.arc(w / 2, centerY, w * 0.21, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(w / 2, centerY, w * 0.14, 0, Math.PI * 2); c.stroke();
      c.font = `${Math.round(w * 0.13)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tpl.badge, w / 2, centerY + 4);
    } else if (tpl.art === 'minimal-circle') {
      c.fillStyle = hexToRgba(t.accent, 0.07); c.beginPath(); c.arc(w / 2, centerY, w * 0.26, 0, Math.PI * 2); c.fill();
    } else if (tpl.art === 'minimal-arch') {
      c.fillStyle = hexToRgba(t.accent, 0.12); c.beginPath(); c.arc(w / 2, centerY - w * 0.04, w * 0.22, Math.PI, 0); c.lineTo(w / 2 + w * 0.22, centerY + w * 0.20); c.lineTo(w / 2 - w * 0.22, centerY + w * 0.20); c.closePath(); c.fill();
    } else if (tpl.art === 'minimal-line') {
      c.strokeStyle = hexToRgba(t.accent, 0.35); c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.22, centerY); c.lineTo(w * 0.78, centerY); c.stroke();
    } else if (tpl.art.startsWith('city-')) {
      const r = w * 0.27;
      const cg = c.createRadialGradient(w / 2, centerY - r * 0.2, r * 0.1, w / 2, centerY, r);
      cg.addColorStop(0, hexToRgba(t.accent, 0.26)); cg.addColorStop(1, hexToRgba(t.accent, 0.04)); c.fillStyle = cg; c.beginPath(); c.arc(w / 2, centerY, r, 0, Math.PI * 2); c.fill();
      c.save(); c.beginPath(); c.arc(w / 2, centerY, r, 0, Math.PI * 2); c.clip();
      c.fillStyle = hexToRgba(t.accent, 0.85); c.beginPath(); c.arc(w / 2 + r * 0.34, centerY - r * 0.32, r * 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = hexToRgba(t.bg2, 0.92); const base = centerY + r * 0.45;
      if (tpl.art === 'city-palace' || tpl.art === 'city-pagoda') {
        const tiers = tpl.art === 'city-pagoda' ? 4 : 2;
        for (let i = 0; i < tiers; i++) {
          const ty = base - (i + 1) * (r * 0.28), tw = r * (0.78 - i * 0.14);
          c.beginPath(); c.moveTo(w / 2 - tw, ty + r * 0.12); c.quadraticCurveTo(w / 2, ty - r * 0.08, w / 2 + tw, ty + r * 0.12); c.lineTo(w / 2 + tw * 0.78, ty + r * 0.28); c.lineTo(w / 2 - tw * 0.78, ty + r * 0.28); c.closePath(); c.fill();
        }
        c.fillRect(w / 2 - r, base, r * 2, r);
      } else if (tpl.art === 'city-shanghai' || tpl.art === 'city-mountaincity') {
        [-0.72, -0.52, -0.34, -0.14, 0.12, 0.32, 0.54, 0.72].forEach((bx, idx) => { const bh = r * [0.45, 0.72, 0.52, 0.95, 0.65, 0.85, 0.56, 0.4][idx]; c.fillRect(w / 2 + bx * r - r * 0.08, base - bh, r * 0.16, bh + r); });
        if (tpl.art === 'city-shanghai') {
          c.beginPath(); c.moveTo(w / 2 - r * 0.14, base - r * 1.15); c.lineTo(w / 2 - r * 0.14, base); c.strokeStyle = hexToRgba(t.bg2, 0.95); c.lineWidth = 8; c.stroke();
          c.beginPath(); c.arc(w / 2 - r * 0.14, base - r * 0.82, r * 0.09, 0, Math.PI * 2); c.arc(w / 2 - r * 0.14, base - r * 0.42, r * 0.12, 0, Math.PI * 2); c.fill();
        }
      } else if (tpl.art === 'city-westlake' || tpl.art === 'city-erhai') {
        c.beginPath(); c.moveTo(w / 2 - r, base); c.quadraticCurveTo(w / 2 - r * 0.4, base - r * 0.65, w / 2, base - r * 0.25); c.quadraticCurveTo(w / 2 + r * 0.45, base - r * 0.75, w / 2 + r, base - r * 0.1); c.lineTo(w / 2 + r, base + r); c.lineTo(w / 2 - r, base + r); c.closePath(); c.fill();
        c.fillStyle = hexToRgba(t.accent, 0.35); for (let k = 0; k < 5; k++) { const rw = r * (0.6 - k * 0.09); c.fillRect(w / 2 - rw / 2, base + r * 0.12 + k * 14, rw, 4); }
      } else if (tpl.art === 'city-potala') {
        c.beginPath(); c.moveTo(w / 2 - r, base + r); c.lineTo(w / 2 - r, base); c.lineTo(w / 2 - r * 0.45, base - r * 0.48); c.lineTo(w / 2 + r * 0.45, base - r * 0.48); c.lineTo(w / 2 + r, base); c.lineTo(w / 2 + r, base + r); c.closePath(); c.fill();
        c.fillStyle = hexToRgba(t.accent, 0.78); c.fillRect(w / 2 - r * 0.32, base - r * 0.68, r * 0.64, r * 0.22);
      } else {
        c.strokeStyle = hexToRgba(t.accent, 0.65); c.lineWidth = 10;
        [-0.38, -0.1, 0.22, 0.46].forEach((bx, idx) => { c.beginPath(); c.moveTo(w / 2 + bx * r, centerY + r); c.quadraticCurveTo(w / 2 + (bx + 0.08) * r, centerY, w / 2 + (bx - 0.05) * r, centerY - r * (0.6 + (idx % 2) * 0.2)); c.stroke(); });
      }
      c.restore(); c.strokeStyle = hexToRgba(t.accent, 0.45); c.lineWidth = 4; c.beginPath(); c.arc(w / 2, centerY, r, 0, Math.PI * 2); c.stroke();
    } else if (tpl.art.startsWith('career-')) {
      const r = w * 0.23;
      c.strokeStyle = hexToRgba(t.accent, 0.36); c.lineWidth = 3; c.beginPath(); c.arc(w / 2, centerY, r, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = hexToRgba(t.accent, 0.16); c.lineWidth = 12; c.setLineDash([18, 12]); c.beginPath(); c.arc(w / 2, centerY, r * 1.15, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      if (tpl.art === 'career-code') {
        c.fillStyle = t.accent; c.font = `700 ${Math.round(w * 0.14)}px "Consolas","Courier New",monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('</>', w / 2, centerY + 4);
      } else if (tpl.art === 'career-chart') {
        c.strokeStyle = t.accent; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(w / 2 - r * 0.52, centerY + r * 0.3); c.lineTo(w / 2 - r * 0.15, centerY + r * 0.02); c.lineTo(w / 2 + r * 0.1, centerY + r * 0.18); c.lineTo(w / 2 + r * 0.52, centerY - r * 0.35); c.stroke();
      } else {
        c.font = `${Math.round(w * 0.16)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tpl.badge, w / 2, centerY + 4);
      }
    }
    c.restore();

    const textBaseY = t.showCalendar ? h * 0.545 : h * 0.65;
    c.save(); c.fillStyle = t.accent; c.textAlign = 'center'; c.textBaseline = 'middle';
    const titleLines = (t.title || '').split('\n').filter(Boolean), titleSize = Math.round(w * (titleLines.some((l) => l.length > 8) ? 0.068 : 0.088));
    c.font = `700 ${titleSize}px "PingFang SC","Songti SC","Microsoft YaHei",sans-serif`;
    titleLines.forEach((line, idx) => c.fillText(line, w / 2, textBaseY + idx * titleSize * 1.32));
    if (t.sub) { c.globalAlpha = 0.76; c.font = `400 ${Math.round(w * 0.032)}px "PingFang SC","Microsoft YaHei",sans-serif`; c.fillText(t.sub, w / 2, textBaseY + titleLines.length * titleSize * 1.25 + w * 0.035); }
    c.restore();
    if (t.seal) drawSeal(c, t.showCalendar ? w * 0.76 : w / 2, t.showCalendar ? centerY + w * 0.20 : textBaseY + titleLines.length * titleSize * 1.25 + w * 0.14, w * 0.075, t.seal);
    if (t.showCalendar) drawMinimalCalendar(c, w, h, t.accent, 0.675);
    applyNoise(c, w, h, 14);
  }

  function renderGeometry(c, w, h) {
    const g = state.geometry, preset = GEO_PRESETS[g.presetIndex] || GEO_PRESETS[0], rand = mulberry32(g.seed);
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, preset.sky1); bg.addColorStop(1, preset.sky2); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    if (g.celestial && (g.style === 'mountains' || g.style === 'waves')) {
      c.save(); c.fillStyle = preset.accent;
      for (let i = 0; i < 90; i++) { c.globalAlpha = 0.15 + rand() * 0.65; c.beginPath(); c.arc(rand() * w, rand() * h * 0.52, 1 + rand() * 3.2, 0, Math.PI * 2); c.fill(); }
      const sx = w * (0.3 + rand() * 0.4), sy = h * (0.28 + rand() * 0.14), sr = w * 0.14, halo = c.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 2.5);
      halo.addColorStop(0, hexToRgba(preset.accent, 0.55)); halo.addColorStop(1, hexToRgba(preset.accent, 0)); c.globalAlpha = 1; c.fillStyle = halo; c.beginPath(); c.arc(sx, sy, sr * 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = preset.accent; c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill(); c.restore();
    }
    const layers = g.layers;
    if (g.style === 'mountains') {
      for (let i = 0; i < layers; i++) {
        const t = i / Math.max(1, layers - 1), baseY = h * (0.45 + t * 0.43), amp = h * (0.095 - t * 0.045), col = preset.colors[Math.min(preset.colors.length - 1, Math.floor(t * preset.colors.length))];
        c.beginPath(); c.moveTo(0, h); const steps = 16, p1 = rand() * 6, p2 = rand() * 6; c.lineTo(0, baseY + (rand() - 0.5) * amp);
        for (let s = 1; s <= steps; s++) c.lineTo((s / steps) * w, baseY + Math.sin(s * 0.65 + p1) * amp * 0.7 + Math.cos(s * 1.45 + p2) * amp * 0.35 + (rand() - 0.5) * amp * 0.3);
        c.lineTo(w, h); c.closePath(); const lg = c.createLinearGradient(0, baseY - amp, 0, h); lg.addColorStop(0, col); lg.addColorStop(1, preset.colors[preset.colors.length - 1]); c.fillStyle = lg; c.fill();
      }
    } else if (g.style === 'waves') {
      for (let i = 0; i < layers; i++) {
        const t = i / Math.max(1, layers - 1), baseY = h * (0.34 + t * 0.56), amp = h * (0.05 + rand() * 0.04), freq = 0.002 + rand() * 0.0025, phase = rand() * Math.PI * 2;
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 24) c.lineTo(x, baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5 - phase) * amp * 0.45);
        c.lineTo(w, h); c.closePath(); c.fillStyle = hexToRgba(preset.colors[i % preset.colors.length], 0.85); c.fill();
      }
    } else if (g.style === 'bauhaus') {
      const cols = 3, rows = Math.max(5, Math.min(8, layers + 1)), cw = w / cols, ch = h / rows;
      for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
        const x = col * cw, y = r * ch, shape = Math.floor(rand() * 5), color = preset.colors[Math.floor(rand() * preset.colors.length)];
        c.save(); c.fillStyle = color;
        if (shape === 0) { c.beginPath(); c.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.42, 0, Math.PI * 2); c.fill(); }
        else if (shape === 1) { c.beginPath(); c.moveTo(x, y + ch); c.lineTo(x + cw, y + ch); c.lineTo(x + cw, y); c.closePath(); c.fill(); }
        else if (shape === 2) { c.beginPath(); c.arc(x, y + ch / 2, Math.min(cw, ch) * 0.5, -Math.PI / 2, Math.PI / 2); c.fill(); }
        else if (shape === 3) { c.fillRect(x + cw * 0.15, y + ch * 0.15, cw * 0.7, ch * 0.7); }
        else { c.strokeStyle = color; c.lineWidth = cw * 0.08; c.beginPath(); c.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.32, 0, Math.PI * 2); c.stroke(); }
        c.restore();
      }
    } else if (g.style === 'rings') {
      const cx = w / 2, cy = h * 0.48;
      for (let i = 0; i < layers * 2; i++) {
        const radius = w * (0.12 + i * 0.075), startA = rand() * Math.PI * 2, span = Math.PI * (0.9 + rand() * 1.1);
        c.save(); c.strokeStyle = hexToRgba(preset.colors[i % preset.colors.length], 0.55); c.lineWidth = 3 + (i % 3) * 4;
        c.beginPath(); c.arc(cx, cy, radius, startA, startA + span); c.stroke();
        if (g.celestial) { c.fillStyle = preset.accent; c.beginPath(); c.arc(cx + Math.cos(startA) * radius, cy + Math.sin(startA) * radius, 8 + (i % 3) * 3, 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
    }
    applyNoise(c, w, h, g.noise);
  }

  function renderText(c, w, h) {
    const t = state.text, bg = c.createLinearGradient(0, 0, w * 0.25, h); bg.addColorStop(0, t.bg1); bg.addColorStop(1, t.bg2); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const glow = c.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, w * 0.72); glow.addColorStop(0, hexToRgba(t.color, 0.1)); glow.addColorStop(1, hexToRgba(t.color, 0)); c.fillStyle = glow; c.fillRect(0, 0, w, h);
    const lines = (t.main || '').split('\n'), fontSize = Math.round(t.size * (w / 1080)), centerY = t.showCal ? h * 0.43 : h * 0.49;
    c.save(); c.fillStyle = t.color;
    if (t.layout === 'vertical') {
      c.font = `600 ${fontSize}px "STKaiti","KaiTi","Songti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const colGap = fontSize * 1.55, charGap = fontSize * 1.18, startX = w / 2 + ((lines.length - 1) * colGap) / 2;
      lines.forEach((line, colIdx) => { const chars = Array.from(line), startY = centerY - (chars.length * charGap) / 2 + charGap / 2; chars.forEach((ch, rIdx) => c.fillText(ch, startX - colIdx * colGap, startY + rIdx * charGap)); });
      if (t.sub) { c.globalAlpha = 0.65; c.font = `400 ${Math.round(w * 0.028)}px "Songti SC","PingFang SC",serif`; c.fillText(t.sub, w / 2, centerY + h * 0.18); }
    } else {
      const isLeft = t.layout === 'left', lineH = fontSize * 1.38, startY = centerY - (lines.length * lineH) / 2 + lineH / 2, x = isLeft ? w * 0.12 : w / 2;
      c.textAlign = isLeft ? 'left' : 'center'; c.textBaseline = 'middle'; c.font = `700 ${fontSize}px "PingFang SC","Microsoft YaHei",sans-serif`;
      if (isLeft) { c.save(); c.fillStyle = hexToRgba(t.color, 0.85); c.fillRect(x, startY - fontSize * 0.95, w * 0.12, 6); c.restore(); }
      lines.forEach((line, idx) => c.fillText(line, x, startY + idx * lineH));
      if (t.sub) { c.globalAlpha = 0.68; c.font = `400 ${Math.round(w * 0.028)}px -apple-system,"PingFang SC",sans-serif`; c.fillText(t.sub, x, startY + lines.length * lineH + w * 0.02); }
    }
    c.restore(); if (t.showCal) drawMinimalCalendar(c, w, h, t.color, 0.665); applyNoise(c, w, h, 14);
  }

  function getFilterCSS(n) { return n === 'film' ? 'contrast(1.08) saturate(1.18) sepia(0.22) brightness(1.02)' : n === 'fresh' ? 'brightness(1.08) contrast(0.95) saturate(1.12)' : n === 'bw' ? 'grayscale(1) contrast(1.18)' : n === 'moody' ? 'contrast(1.18) brightness(0.86) saturate(0.82)' : 'none'; }
  function drawCoverImage(c, img, x, y, w, h, s = 100) { const sc = Math.max(w / img.width, h / img.height) * (s / 100), dw = img.width * sc, dh = img.height * sc; c.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
  function renderPhoto(c, w, h) {
    const p = state.photo, img = p.img || samplePhotoCanvas, f = getFilterCSS(p.filter);
    if (p.frame === 'fullscreen') {
      c.save(); c.filter = f; drawCoverImage(c, img, 0, 0, w, h, p.scale); c.restore();
      const vig = c.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.42)'); c.fillStyle = vig; c.fillRect(0, 0, w, h);
    } else {
      c.save(); c.filter = `blur(${p.blur}px) brightness(0.75) saturate(1.2)`; drawCoverImage(c, img, -w * 0.1, -h * 0.1, w * 1.2, h * 1.2, 110); c.restore();
      if (p.frame === 'polaroid') {
        const cardW = w * 0.80, pad = w * 0.042, photoH = cardW * 1.08, bottomSpace = w * 0.20, cardH = photoH + pad + bottomSpace, cx = (w - cardW) / 2, cy = h * 0.30;
        c.save(); c.shadowColor = 'rgba(0,0,0,0.42)'; c.shadowBlur = 55; c.shadowOffsetY = 24; c.fillStyle = '#faf8f5'; roundRect(c, cx, cy, cardW, cardH, w * 0.022); c.fill(); c.restore();
        c.save(); roundRect(c, cx + pad, cy + pad, cardW - pad * 2, photoH, w * 0.01); c.clip(); c.filter = f; drawCoverImage(c, img, cx + pad, cy + pad, cardW - pad * 2, photoH, p.scale); c.restore();
        c.save(); c.fillStyle = '#334155'; c.textAlign = 'center'; c.font = `500 ${Math.round(w * 0.036)}px "STKaiti","KaiTi","PingFang SC",sans-serif`; c.fillText(p.caption || '', w / 2, cy + pad + photoH + bottomSpace * 0.45);
        if (p.showDate) { const now = new Date(); c.fillStyle = '#94a3b8'; c.font = `400 ${Math.round(w * 0.024)}px monospace`; c.fillText(`${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`, w / 2, cy + pad + photoH + bottomSpace * 0.78); }
        c.restore();
      } else {
        const cardW = w * 0.82, cardH = cardW * 1.25, cx = (w - cardW) / 2, cy = h * 0.31;
        c.save(); c.shadowColor = 'rgba(0,0,0,0.48)'; c.shadowBlur = 60; c.shadowOffsetY = 26; roundRect(c, cx, cy, cardW, cardH, w * 0.045); c.fillStyle = '#000'; c.fill(); c.restore();
        c.save(); roundRect(c, cx, cy, cardW, cardH, w * 0.045); c.clip(); c.filter = f; drawCoverImage(c, img, cx, cy, cardW, cardH, p.scale); c.restore();
        c.save(); c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 3; roundRect(c, cx, cy, cardW, cardH, w * 0.045); c.stroke();
        if (p.caption) { c.fillStyle = 'rgba(255,255,255,0.92)'; c.textAlign = 'center'; c.font = `500 ${Math.round(w * 0.036)}px "PingFang SC","Microsoft YaHei",sans-serif`; c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 12; c.fillText(p.caption, w / 2, cy + cardH + w * 0.085); }
        if (p.showDate) { const now = new Date(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.textAlign = 'center'; c.font = `400 ${Math.round(w * 0.025)}px monospace`; c.fillText(`${now.getFullYear()} / ${String(now.getMonth() + 1).padStart(2, '0')} / ${String(now.getDate()).padStart(2, '0')}`, w / 2, cy + cardH + w * 0.14); }
        c.restore();
      }
    }
    if (p.filter === 'film') applyNoise(c, w, h, 24);
  }

  function render(isExport = false) {
    canvas.width = state.width; canvas.height = state.height;
    if (state.mode === 'mesh') renderMesh(ctx, state.width, state.height, isExport);
    else if (state.mode === 'themes') renderThemes(ctx, state.width, state.height);
    else if (state.mode === 'geometry') renderGeometry(ctx, state.width, state.height);
    else if (state.mode === 'text') renderText(ctx, state.width, state.height);
    else if (state.mode === 'photo') renderPhoto(ctx, state.width, state.height);
    canvas.classList.toggle('draggable', state.mode === 'mesh');
    document.getElementById('stageSizeLabel').textContent = `输出分辨率：${state.width} × ${state.height} px`;
  }

  function initMeshUI() {
    const pe = document.getElementById('meshPresets'); pe.innerHTML = '';
    MESH_PRESETS.forEach((p, idx) => {
      const btn = document.createElement('button'); btn.className = 'preset-chip' + (idx === 0 ? ' active' : '');
      btn.innerHTML = `<span class="preset-dot" style="background:linear-gradient(135deg,${p.colors[0]},${p.colors[1]})"></span><span>${p.name}</span>`;
      btn.onclick = () => { pe.querySelectorAll('.preset-chip').forEach((b) => b.classList.remove('active')); btn.classList.add('active'); state.mesh.bg = p.bg; state.mesh.points.forEach((pt, i) => (pt.color = p.colors[i % p.colors.length])); rebuildMeshColorInputs(); render(); };
      pe.appendChild(btn);
    });
    rebuildMeshColorInputs();
    document.getElementById('meshRadius').oninput = (e) => { state.mesh.radius = +e.target.value; document.getElementById('meshRadiusVal').textContent = e.target.value + '%'; render(); };
    document.getElementById('meshNoise').oninput = (e) => { state.mesh.noise = +e.target.value; document.getElementById('meshNoiseVal').textContent = e.target.value; render(); };
    document.getElementById('meshShowHandles').onchange = (e) => { state.mesh.showHandles = e.target.checked; render(); };
  }
  function rebuildMeshColorInputs() {
    const row = document.getElementById('meshColorInputs'); row.innerHTML = '';
    const bgPill = document.createElement('label'); bgPill.className = 'color-pill'; bgPill.innerHTML = `<input type="color" value="${state.mesh.bg}" />底色`;
    bgPill.querySelector('input').oninput = (e) => { state.mesh.bg = e.target.value; render(); }; row.appendChild(bgPill);
    state.mesh.points.forEach((pt, idx) => { const pill = document.createElement('label'); pill.className = 'color-pill'; pill.innerHTML = `<input type="color" value="${pt.color}" />光球${idx + 1}`; pill.querySelector('input').oninput = (e) => { pt.color = e.target.value; render(); }; row.appendChild(pill); });
  }
  function initThemesUI() {
    document.querySelectorAll('#themeCatTabs .pill-tab').forEach((tab) => { tab.onclick = () => { document.querySelectorAll('#themeCatTabs .pill-tab').forEach((t) => t.classList.remove('active')); tab.classList.add('active'); state.themes.category = tab.dataset.cat; renderThemeGrid(); }; });
    const applyTemplate = (tpl) => {
      state.themes.selectedId = tpl.id; state.themes.title = tpl.title; state.themes.sub = tpl.sub; state.themes.seal = tpl.seal; state.themes.bg1 = tpl.bg1; state.themes.bg2 = tpl.bg2; state.themes.accent = tpl.accent;
      document.getElementById('themeTitle').value = tpl.title.replace(/\n/g, ' '); document.getElementById('themeSub').value = tpl.sub; document.getElementById('themeSeal').value = tpl.seal;
      document.getElementById('themeBg1').value = tpl.bg1; document.getElementById('themeBg2').value = tpl.bg2; document.getElementById('themeAccent').value = tpl.accent;
      renderThemeGrid(); render();
    };
    function renderThemeGrid() {
      const grid = document.getElementById('themeGrid'); grid.innerHTML = '';
      (state.themes.category === 'all' ? THEME_TEMPLATES : THEME_TEMPLATES.filter((t) => t.cat === state.themes.category)).forEach((tpl) => {
        const card = document.createElement('button'); card.className = 'theme-card' + (tpl.id === state.themes.selectedId ? ' active' : '');
        card.innerHTML = `<div class="theme-card-head"><span>${tpl.badge} ${tpl.name}</span><span class="preset-dot" style="width:14px;height:14px;background:linear-gradient(135deg,${tpl.bg1},${tpl.accent})"></span></div><div class="theme-card-sub">${tpl.subName}</div>`;
        card.onclick = () => applyTemplate(tpl); grid.appendChild(card);
      });
    }
    renderThemeGrid();
    const initTpl = THEME_TEMPLATES.find((x) => x.id === state.themes.selectedId);
    if (initTpl) { document.getElementById('themeTitle').value = initTpl.title; document.getElementById('themeSub').value = initTpl.sub; document.getElementById('themeSeal').value = initTpl.seal; document.getElementById('themeBg1').value = initTpl.bg1; document.getElementById('themeBg2').value = initTpl.bg2; document.getElementById('themeAccent').value = initTpl.accent; }
    document.getElementById('themeTitle').oninput = (e) => { state.themes.title = e.target.value; render(); };
    document.getElementById('themeSub').oninput = (e) => { state.themes.sub = e.target.value; render(); };
    document.getElementById('themeSeal').oninput = (e) => { state.themes.seal = e.target.value; render(); };
    document.getElementById('themeBg1').oninput = (e) => { state.themes.bg1 = e.target.value; render(); };
    document.getElementById('themeBg2').oninput = (e) => { state.themes.bg2 = e.target.value; render(); };
    document.getElementById('themeAccent').oninput = (e) => { state.themes.accent = e.target.value; render(); };
    document.getElementById('themeCalendar').onchange = (e) => { state.themes.showCalendar = e.target.checked; render(); };
    document.getElementById('themePattern').onchange = (e) => { state.themes.showPattern = e.target.checked; render(); };
  }
  function initGeoUI() {
    document.querySelectorAll('#geoStyleTabs .pill-tab').forEach((tab) => { tab.onclick = () => { document.querySelectorAll('#geoStyleTabs .pill-tab').forEach((t) => t.classList.remove('active')); tab.classList.add('active'); state.geometry.style = tab.dataset.geo; render(); }; });
    const pe = document.getElementById('geoPresets');
    GEO_PRESETS.forEach((p, idx) => { const btn = document.createElement('button'); btn.className = 'preset-chip' + (idx === 0 ? ' active' : ''); btn.innerHTML = `<span class="preset-dot" style="background:linear-gradient(135deg,${p.sky1},${p.colors[0]})"></span><span>${p.name}</span>`; btn.onclick = () => { pe.querySelectorAll('.preset-chip').forEach((b) => b.classList.remove('active')); btn.classList.add('active'); state.geometry.presetIndex = idx; render(); }; pe.appendChild(btn); });
    document.getElementById('geoLayers').oninput = (e) => { state.geometry.layers = +e.target.value; document.getElementById('geoLayersVal').textContent = e.target.value; render(); };
    document.getElementById('geoNoise').oninput = (e) => { state.geometry.noise = +e.target.value; document.getElementById('geoNoiseVal').textContent = e.target.value; render(); };
    document.getElementById('geoCelestial').onchange = (e) => { state.geometry.celestial = e.target.checked; render(); };
  }
  function initTextUI() {
    const qc = document.getElementById('quoteChips');
    QUOTES.forEach((q) => { const btn = document.createElement('button'); btn.className = 'pill-tab'; btn.textContent = q.label; btn.onclick = () => { state.text.main = q.main; state.text.sub = q.sub; document.getElementById('textMain').value = q.main; document.getElementById('textSub').value = q.sub; render(); }; qc.appendChild(btn); });
    document.getElementById('textMain').oninput = (e) => { state.text.main = e.target.value; render(); };
    document.getElementById('textSub').oninput = (e) => { state.text.sub = e.target.value; render(); };
    document.querySelectorAll('#textLayoutTabs .pill-tab').forEach((tab) => { tab.onclick = () => { document.querySelectorAll('#textLayoutTabs .pill-tab').forEach((t) => t.classList.remove('active')); tab.classList.add('active'); state.text.layout = tab.dataset.layout; render(); }; });
    document.getElementById('textSize').oninput = (e) => { state.text.size = +e.target.value; document.getElementById('textSizeVal').textContent = e.target.value; render(); };
    document.getElementById('textBg1').oninput = (e) => { state.text.bg1 = e.target.value; render(); };
    document.getElementById('textBg2').oninput = (e) => { state.text.bg2 = e.target.value; render(); };
    document.getElementById('textColor').oninput = (e) => { state.text.color = e.target.value; render(); };
    document.getElementById('textShowCal').onchange = (e) => { state.text.showCal = e.target.checked; render(); };
  }
  function initPhotoUI() {
    const box = document.getElementById('photoUploadBox'), input = document.getElementById('photoInput');
    const SCENIC_SPOTS = [
      { label: '北京故宫', q: 'Forbidden City Beijing', caption: '北京 · 紫禁红墙' },
      { label: '上海外滩', q: 'The Bund Shanghai night', caption: '上海 · 璀璨外滩' },
      { label: '杭州西湖', q: 'West Lake Hangzhou', caption: '杭州 · 烟雨西湖' },
      { label: '西安大雁塔', q: 'Giant Wild Goose Pagoda', caption: '西安 · 梦回长安' },
      { label: '重庆洪崖洞', q: 'Hongyadong Chongqing', caption: '重庆 · 山城夜色' },
      { label: '大理洱海', q: 'Erhai Lake Dali', caption: '大理 · 风花雪月' },
      { label: '拉萨布达拉宫', q: 'Potala Palace Lhasa', caption: '拉萨 · 日光之城' },
      { label: '桂林山水', q: 'Li River Guilin', caption: '桂林 · 山水甲天下' },
      { label: '九寨沟', q: 'Jiuzhaigou', caption: '四川 · 醉美九寨' },
      { label: '张家界', q: 'Zhangjiajie National Forest Park', caption: '湖南 · 奇峰张家界' },
    ];
    const quickTabs = document.getElementById('scenicQuickTabs'), searchInput = document.getElementById('scenicSearchInput'), searchBtn = document.getElementById('scenicSearchBtn'), statusEl = document.getElementById('scenicStatus'), resultsEl = document.getElementById('scenicResults');
    async function searchScenicPhotos(query, defaultCaption) {
      if (!query || !query.trim()) return;
      statusEl.textContent = `正在搜索「${query}」高清实景图...`; resultsEl.innerHTML = '';
      try {
        const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent('filetype:bitmap ' + query.trim())}&gsrlimit=15&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json&origin=*`;
        const resp = await fetch(url), data = await resp.json(), pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
        const imgs = pages.map((p) => (p.imageinfo && p.imageinfo[0] ? p.imageinfo[0] : null)).filter((info) => info && info.thumburl && info.mime && info.mime.startsWith('image/') && !info.mime.includes('svg'));
        if (!imgs.length) { statusEl.textContent = '未找到匹配实景图，建议尝试更简短的中/英文景点名'; return; }
        statusEl.textContent = `找到 ${imgs.length} 张免费高清实景图，点击任意一张立即美化：`;
        imgs.forEach((info) => {
          const thumb = document.createElement('img'); thumb.className = 'photo-thumb'; thumb.loading = 'lazy'; thumb.src = info.thumburl.replace('/1200px-', '/320px-');
          thumb.onclick = () => {
            resultsEl.querySelectorAll('.photo-thumb').forEach((el) => el.classList.remove('active')); thumb.classList.add('active');
            statusEl.textContent = '正在加载高清原图到画布...';
            const hiImg = new Image(); hiImg.crossOrigin = 'anonymous';
            hiImg.onload = () => { state.photo.img = hiImg; if (defaultCaption) { state.photo.caption = defaultCaption; document.getElementById('photoCaption').value = defaultCaption; } render(); statusEl.textContent = '高清实景图已载入，可自由切换相框、滤镜并导出！'; showToast('实景图已载入画布'); };
            hiImg.onerror = () => { statusEl.textContent = '该图片加载超时，请换一张点击尝试'; };
            hiImg.src = info.thumburl;
          };
          resultsEl.appendChild(thumb);
        });
      } catch (e) { statusEl.textContent = '网络请求受限（需联网访问 Wikimedia），您也可直接拖入本地照片'; }
    }
    if (quickTabs) {
      SCENIC_SPOTS.forEach((spot) => { const btn = document.createElement('button'); btn.className = 'pill-tab'; btn.textContent = spot.label; btn.onclick = () => { quickTabs.querySelectorAll('.pill-tab').forEach((b) => b.classList.remove('active')); btn.classList.add('active'); searchInput.value = spot.label; searchScenicPhotos(spot.q, spot.caption); }; quickTabs.appendChild(btn); });
      searchBtn.onclick = () => searchScenicPhotos(searchInput.value, searchInput.value);
      searchInput.onkeydown = (e) => { if (e.key === 'Enter') searchScenicPhotos(searchInput.value, searchInput.value); };
    }
    const loadFile = (file) => { if (!file || !file.type.startsWith('image/')) return; const r = new FileReader(); r.onload = (ev) => { const img = new Image(); img.onload = () => { state.photo.img = img; render(); showToast('照片已加载，可自由调整样式'); }; img.src = ev.target.result; }; r.readAsDataURL(file); };
    box.onclick = () => input.click(); input.onchange = (e) => loadFile(e.target.files[0]);
    box.ondragover = (e) => { e.preventDefault(); box.style.borderColor = '#6366f1'; }; box.ondragleave = () => { box.style.borderColor = '#475569'; };
    box.ondrop = (e) => { e.preventDefault(); box.style.borderColor = '#475569'; loadFile(e.dataTransfer.files[0]); };
    document.querySelectorAll('#photoFrameTabs .pill-tab').forEach((tab) => { tab.onclick = () => { document.querySelectorAll('#photoFrameTabs .pill-tab').forEach((t) => t.classList.remove('active')); tab.classList.add('active'); state.photo.frame = tab.dataset.frame; render(); }; });
    document.querySelectorAll('#photoFilterTabs .pill-tab').forEach((tab) => { tab.onclick = () => { document.querySelectorAll('#photoFilterTabs .pill-tab').forEach((t) => t.classList.remove('active')); tab.classList.add('active'); state.photo.filter = tab.dataset.filter; render(); }; });
    document.getElementById('photoCaption').oninput = (e) => { state.photo.caption = e.target.value; render(); };
    document.getElementById('photoScale').oninput = (e) => { state.photo.scale = +e.target.value; document.getElementById('photoScaleVal').textContent = e.target.value + '%'; render(); };
    document.getElementById('photoBlur').oninput = (e) => { state.photo.blur = +e.target.value; document.getElementById('photoBlurVal').textContent = e.target.value + 'px'; render(); };
    document.getElementById('photoShowDate').onchange = (e) => { state.photo.showDate = e.target.checked; render(); };
  }

  function getCanvasCoords(e) { const rect = canvas.getBoundingClientRect(), cx = e.touches ? e.touches[0].clientX : e.clientX, cy = e.touches ? e.touches[0].clientY : e.clientY; return { x: Math.max(0, Math.min(1, (cx - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (cy - rect.top) / rect.height)) }; }
  function startDrag(e) { if (state.mode !== 'mesh') return; const pos = getCanvasCoords(e); let best = -1, bestDist = 0.08; state.mesh.points.forEach((p, i) => { const d = Math.hypot(p.x - pos.x, p.y - pos.y); if (d < bestDist) { bestDist = d; best = i; } }); state.mesh.draggingIndex = best; }
  function moveDrag(e) { if (state.mesh.draggingIndex < 0) return; e.preventDefault(); const pos = getCanvasCoords(e); state.mesh.points[state.mesh.draggingIndex].x = pos.x; state.mesh.points[state.mesh.draggingIndex].y = pos.y; render(); }
  function endDrag() { state.mesh.draggingIndex = -1; }
  canvas.addEventListener('mousedown', startDrag); window.addEventListener('mousemove', moveDrag); window.addEventListener('mouseup', endDrag);
  canvas.addEventListener('touchstart', startDrag, { passive: false }); window.addEventListener('touchmove', moveDrag, { passive: false }); window.addEventListener('touchend', endDrag);

  document.querySelectorAll('.nav-item').forEach((btn) => { btn.onclick = () => { document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active')); btn.classList.add('active'); state.mode = btn.dataset.mode; document.querySelectorAll('.panel-section').forEach((p) => p.classList.remove('active')); document.getElementById(`panel-${state.mode}`).classList.add('active'); render(); }; });
  document.getElementById('resolutionSelect').onchange = (e) => { const [w, h] = e.target.value.split('x').map(Number); state.width = w; state.height = h; render(); };
  document.getElementById('lockscreenBtn').onclick = (e) => { state.lockscreen = !state.lockscreen; e.currentTarget.classList.toggle('active', state.lockscreen); document.getElementById('lockscreenOverlay').classList.toggle('show', state.lockscreen); };
  document.getElementById('randomBtn').onclick = () => {
    if (state.mode === 'mesh') { const p = MESH_PRESETS[Math.floor(Math.random() * MESH_PRESETS.length)]; state.mesh.bg = p.bg; state.mesh.points.forEach((pt, i) => { pt.color = p.colors[i % p.colors.length]; pt.x = 0.15 + Math.random() * 0.7; pt.y = 0.15 + Math.random() * 0.7; }); rebuildMeshColorInputs(); }
    else if (state.mode === 'geometry') { state.geometry.seed = Math.floor(Math.random() * 99999); state.geometry.presetIndex = Math.floor(Math.random() * GEO_PRESETS.length); }
    else if (state.mode === 'themes') { const tpl = THEME_TEMPLATES[Math.floor(Math.random() * THEME_TEMPLATES.length)]; state.themes.selectedId = tpl.id; state.themes.title = tpl.title; state.themes.sub = tpl.sub; state.themes.seal = tpl.seal; state.themes.bg1 = tpl.bg1; state.themes.bg2 = tpl.bg2; state.themes.accent = tpl.accent; document.getElementById('themeTitle').value = tpl.title.replace(/\n/g, ' '); document.getElementById('themeSub').value = tpl.sub; document.getElementById('themeSeal').value = tpl.seal; document.getElementById('themeBg1').value = tpl.bg1; document.getElementById('themeBg2').value = tpl.bg2; document.getElementById('themeAccent').value = tpl.accent; }
    else if (state.mode === 'text') { const q = QUOTES[Math.floor(Math.random() * QUOTES.length)]; state.text.main = q.main; state.text.sub = q.sub; document.getElementById('textMain').value = q.main; document.getElementById('textSub').value = q.sub; }
    render();
  };
  function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2400); }
  document.getElementById('exportBtn').onclick = () => { render(true); const link = document.createElement('a'); const ts = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, ''); link.download = `wallpaper-${state.mode}-${state.width}x${state.height}-${ts}.png`; link.href = canvas.toDataURL('image/png'); link.click(); render(false); showToast(`已导出高清 PNG (${state.width}×${state.height})`); };
  (function () { const now = new Date(), weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']; document.getElementById('lsDate').textContent = `${now.getMonth() + 1}月${now.getDate()}日 ${weeks[now.getDay()]}`; document.getElementById('lsTime').textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`; })();
  initMeshUI(); initThemesUI(); initGeoUI(); initTextUI(); initPhotoUI(); render();
})();
