const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "Red Alert OL";
pres.title = "红警OL赛季介绍 - 裂隙之战 & 未来废墟";

// === COLOR PALETTE: Military Industrial Dark ===
const C = {
  bg:        "0D1117",  // 深黑蓝背景
  bgCard:    "161B22",  // 卡片背景
  gold:      "D4A843",  // 军事金(标题/强调)
  cyan:      "00B4D8",  // 时空蓝(第一赛季)
  green:     "2DD4BF",  // 晶体绿(第二赛季)
  white:     "E6EDF3",  // 正文白
  muted:     "8B949E",  // 灰色辅助文字
  accentRed: "F87171",  // 警示红
  line:      "30363D",  // 分隔线
};

// === HELPERS ===
const makeShadow = () => ({ type: "outer", blur: 4, offset: 1, angle: 135, color: "000000", opacity: 0.3 });

function addTitle(slide, text, y = 0.4) {
  slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: C.gold } });
  slide.addText(text, { x: 0.7, y, w: 8.6, h: 0.6, fontSize: 28, fontFace: "Arial", color: C.gold, bold: true, margin: 0 });
}

function addBody(slide, text, x = 0.7, y = 1.3, w = 8.6, h = 3.5) {
  slide.addText(text, { x, y, w, h, fontSize: 14, fontFace: "Calibri", color: C.white, valign: "top", lineSpacingMultiple: 1.3, margin: 0 });
}

function addCard(slide, x, y, w, h, title, body, accentColor) {
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.bgCard }, shadow: makeShadow() });
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w: w, h: 0.04, fill: { color: accentColor } });
  slide.addText(title, { x: x + 0.15, y: y + 0.15, w: w - 0.3, h: 0.35, fontSize: 14, fontFace: "Arial", color: accentColor, bold: true, margin: 0 });
  slide.addText(body, { x: x + 0.15, y: y + 0.5, w: w - 0.3, h: h - 0.65, fontSize: 11, fontFace: "Calibri", color: C.muted, valign: "top", margin: 0 });
}

// ============================================================
// SLIDE 1: COVER
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  // 顶部金线
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.gold } });
  // 左侧装饰竖线
  s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.5, w: 0.05, h: 2.5, fill: { color: C.cyan } });
  // 主标题
  s.addText("RED ALERT OL", { x: 1.1, y: 1.5, w: 8, h: 0.8, fontSize: 48, fontFace: "Arial Black", color: C.white, bold: true, charSpacing: 8, margin: 0 });
  // 副标题
  s.addText("裂隙之战  ·  未来废墟", { x: 1.1, y: 2.3, w: 8, h: 0.6, fontSize: 24, fontFace: "Calibri", color: C.gold, margin: 0 });
  // 装饰横线
  s.addShape(pres.shapes.RECTANGLE, { x: 1.1, y: 3.05, w: 4, h: 0.02, fill: { color: C.gold } });
  // 赛季信息卡片
  s.addText([
    { text: "SEASON 1  ", options: { color: C.cyan, bold: true } },
    { text: "裂隙之战  |  ", options: { color: C.white } },
    { text: "SEASON 2  ", options: { color: C.green, bold: true } },
    { text: "未来废墟", options: { color: C.white } },
  ], { x: 1.1, y: 3.3, w: 8, h: 0.4, fontSize: 14, fontFace: "Arial", margin: 0 });
  // 底部
  s.addText("当群星黯淡  虫洞开启  人类面临的不再是彼此  而是来自异星的审判", { x: 1.1, y: 4.2, w: 7.5, h: 0.5, fontSize: 13, fontFace: "Calibri", color: C.muted, italic: true, margin: 0 });
  // 底部金线
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.55, w: 10, h: 0.06, fill: { color: C.gold } });
})();

// ============================================================
// SLIDE 2: 故事背景 - 虫洞降临
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "第一章  ·  虫洞降临");
  // 左侧大卡片
  addCard(s, 0.7, 1.3, 4.2, 3.8, "最初的信号", "第三次世界大战的硝烟散尽已三年。地球满目疮痍但勉强喘息，各大联盟在废墟上重建秩序。\n\n那年六月，一道无法用物理学解释的空间褶皱在近地轨道外形成——不是陨石，不是彗星，而是有人拿一把看不见的刀，在宇宙的织物上切了一道口子。\n\n第三天下午四点十七分，第一艘敌舰穿过了那道口子。它的形状像一块漂浮的金属陆地，面积相当于曼哈顿岛，浑身布满青色的能量脉络。没有人活着见到了第二艘。", C.cyan);
  // 右侧大卡片
  addCard(s, 5.3, 1.3, 4.2, 3.8, "绝望的九十天", "敌人被命名为\"先驱\"——因为他们永远比人类快一步。他们的武器能在时间维度上超越我们：一枚炮弹命中掩体，士兵在数秒内白发苍苍，坦克瞬间锈蚀成废铁。\n\n我们反击。但先驱的移动轨迹从不遵循线性物理。他们的飞船在雷达上出现、消失，然后从另一个方向开火。仿佛他们在开火之前已经知道了我们的反应。\n\n一位将军在联盟会议上说了八个字：\"我们不是在打仗。我们是在等死。\"", C.accentRed);
})();

// ============================================================
// SLIDE 3: 故事背景 - 锚点与胜利
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "第二章  ·  时空锚点");
  // 左侧内容
  addBody(s, [
    { text: "叶知秋与裂隙项目\n", options: { bold: true, fontSize: 18, color: C.gold, breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "联合科学院第七实验室，代号\"裂隙项目\"。负责人叶知秋，四十七岁的华裔女性物理学家，战前从事一个被认为纯理论、无应用前景的研究方向：时空能量共振。", options: { breakLine: true, fontSize: 13 } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "她发现了一个疯狂但逻辑自洽的结论：如果你能在足够高能的点上发射聚焦等离子束，并且恰好击中一道正在开启的虫洞入口，你可以将能量反灌进虫洞，造成不可逆的时空坍缩——把敌人的传送门变成指向他们自己的炸弹。", options: { breakLine: true, fontSize: 13 } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "她给这个武器取了一个名字：时空锚点。", options: { italic: true, fontSize: 14, color: C.cyan } },
  ], 0.7, 1.3, 4.5, 3.8);
  // 右侧核心数据卡
  addCard(s, 5.6, 1.3, 3.8, 3.8, "锚点首次发射", [
    { text: "建造周期\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "63天\n\n", options: { fontSize: 28, bold: true, color: C.cyan, breakLine: true } },
    { text: "虫洞数目\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "17道裂隙同时开启\n\n", options: { fontSize: 28, bold: true, color: C.accentRed, breakLine: true } },
    { text: "战果\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "母舰+16道次级裂隙\n", options: { fontSize: 28, bold: true, color: C.green, breakLine: true } },
    { text: "全灭\n", options: { fontSize: 28, bold: true, color: C.green } },
  ].flat(), C.cyan);
})();

// ============================================================
// SLIDE 4: 赛季一特色
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "第一赛季  ·  裂隙之战", 0.4);

  // 三大特色卡片
  addCard(s, 0.5, 1.2, 2.9, 3.8, "核心机制：时空锚点", "战场中央的巨型能量塔，需要占领3个时空节点才能激活。充能→发射→全屏秒杀→冷却期防守。锚点被毁则全体减速60%持续3分钟。\n\n决定胜负的不是兵力，而是锚点的充能节奏。", C.cyan);
  addCard(s, 3.55, 1.2, 2.9, 3.8, "战场环境", "• 时空乱流：顺流加速100%，逆流减速70%\n• 重力反转区：地面单位变为漂浮靶\n• 时间回溯点：死亡部队概率复活\n• 虫洞裂隙：随机传送至另一块碎片\n\n地形比敌人更危险。", C.gold);
  addCard(s, 6.6, 1.2, 2.9, 3.8, "兵种体系", "• 裂隙渗透者：跃迁传送无视地形的步兵\n• 熵减坦克：攻击附带减速的装甲核心\n• 等离子空母：锚点范围内攻击力翻倍\n• 逆时哨兵：制造时间屏障的防御专家\n• 未来核心：仅一次的全屏闪现超级单位", C.accentRed);
})();

// ============================================================
// SLIDE 5: 赛季一活动 & 故事线
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "赛季活动  ·  裂隙之战");

  // 三个活动卡片
  addCard(s, 0.5, 1.2, 3, 2.5, "锚点守卫", "每周防守战，敌军10波进攻。\n波次间可在碎片间传送调整阵型。\n奖励：锚点充能加速卡、时间回溯道具。", C.cyan);
  addCard(s, 3.65, 1.2, 3, 2.5, "裂隙远征", "联盟推图，从一块碎片打到下一块。\n每块碎片有独特负面效果。\n最终获得联盟专属私有碎片，可建永久副基地。", C.gold);
  addCard(s, 6.8, 1.2, 3, 2.5, "虫洞突击", "单人战力试炼，限时穿越虫洞。\n每次虫洞有不同规则限制。\n排行榜按通关时间排名。\n奖励：专属头像框「裂隙行者」。", C.accentRed);

  // 故事线时间轴
  s.addText("赛季故事线", { x: 0.5, y: 4.0, w: 3, h: 0.4, fontSize: 16, fontFace: "Arial", color: C.gold, bold: true, margin: 0 });
  const phases = [
    { p: "Phase 1", t: "虫洞初现，锚点建成", c: C.cyan },
    { p: "Phase 2", t: "锚点首次发射，全屏秒杀", c: C.gold },
    { p: "Phase 3", t: "敌军围堵锚点，防守即一切", c: C.accentRed },
    { p: "Phase 4", t: "反推虫洞，终结入侵", c: C.green },
  ];
  phases.forEach((ph, i) => {
    const x = 0.5 + i * 2.4;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 4.5, w: 2.2, h: 0.06, fill: { color: ph.c } });
    s.addText(ph.p, { x, y: 4.1, w: 2.2, h: 0.35, fontSize: 11, fontFace: "Arial", color: ph.c, bold: true, margin: 0 });
    s.addText(ph.t, { x, y: 4.65, w: 2.2, h: 0.5, fontSize: 10, fontFace: "Calibri", color: C.muted, margin: 0 });
  });
})();

// ============================================================
// SLIDE 6: 第二赛季转折
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "第二章  ·  穿越虫洞");

  // 左侧叙事
  addBody(s, [
    { text: "发现\n\n", options: { bold: true, fontSize: 20, color: C.green, breakLine: true } },
    { text: "穿过崩塌中的虫洞，侦察兵带回的情报让胜利的喜悦五分钟内冷却为零。\n\n先驱的母星是一颗正在死亡的星球。暗红色天幕下，曾经直插天际的水晶尖塔倒塌过半。地面之下，一种地球上从未存在的晶体矿脉——", options: { breakLine: true, fontSize: 13 } },
    { text: "时晶", options: { bold: true, color: C.green, breakLine: false } },
    { text: "——散发着幽幽绿光。它的能量储量超过地球上已知所有资源的总和。\n\n先驱不是侵略者。他们是难民。他们的母星能源枯竭，穿越虫洞寻找一个没有被自己耗尽的行星。", options: { breakLine: true, fontSize: 13 } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "但这不重要了。\n\n因为时晶的储量足够让任何一个掌握了它的联盟统治两个世界。", options: { breakLine: true, fontSize: 15, color: C.accentRed, italic: true } },
  ], 0.7, 1.3, 4.5, 4);
  // 右侧资源数据
  addCard(s, 5.6, 1.3, 3.8, 4, "时晶核心数据", [
    { text: "能量储量\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "超过地球已知所有\n资源总和的 17 倍\n\n", options: { fontSize: 16, bold: true, color: C.green, breakLine: true } },
    { text: "开采速度\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "每个萃取站\n每小时消耗 0.3%\n\n", options: { fontSize: 16, bold: true, color: C.accentRed, breakLine: true } },
    { text: "枯竭时效\n", options: { bold: true, breakLine: true, color: C.gold } },
    { text: "最快 68 小时后\n永久熄灭", options: { fontSize: 16, bold: true, color: C.accentRed } },
  ].flat(), C.green);
})();

// ============================================================
// SLIDE 7: 赛季二核心
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "第二赛季  ·  未来废墟");
  addBody(s, [
    { text: "\"胜利者没有盟友。\"\n", options: { fontSize: 18, color: C.gold, italic: true, breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "第二赛季将战场从地球移至异星废墟，核心资源从\"军事力量\"变为\"时晶矿脉\"。\n\n", options: { breakLine: true, fontSize: 13 } },
    { text: "核心规则：\n", options: { bold: true, breakLine: true, fontSize: 15, color: C.green } },
    { text: "• 占领矿脉 → 建提炼厂 → 产出时晶 → 解锁科技树", options: { breakLine: true } },
    { text: "• 提炼厂可被摧毁，不可被占领——你不用，谁都别想用", options: { breakLine: true } },
    { text: "• 矿脉每隔一段时间随机迁移，无人能永远守着", options: { breakLine: true } },
    { text: "• 劫掠运输队可获得50%时晶，另外50%永久消失", options: { breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "时晶科技树——升级的是战略规则，不是兵种属性：\n", options: { bold: true, breakLine: true, fontSize: 15, color: C.cyan } },
    { text: "矿脉探测 → 隐形运输 → 矿脉锁定 → 时空突袭 → 裂隙轰炸", options: { breakLine: true, fontSize: 13, color: C.gold } },
  ], 0.7, 1.3, 8.6, 4.2);
})();

// ============================================================
// SLIDE 8: 赛季二兵种与活动
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "新兵种  ·  新活动");

  // 兵种卡片
  const units = [
    { n: "时晶采集车", d: "满载发光晶体，活着回来才计入收益", c: C.green },
    { n: "拦截骑兵", d: "高速悬浮，对采集车伤害×3", c: C.accentRed },
    { n: "矿脉守卫", d: "部署后变为固定炮台，不能移动", c: C.gold },
    { n: "裂痕投送舰", d: "将友军空投到任意矿脉", c: C.cyan },
    { n: "反目者", d: "击杀敌方采集车时概率缴获的策反单位", c: C.accentRed },
  ];
  units.forEach((u, i) => {
    const y = 1.2 + i * 0.7;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.06, h: 0.55, fill: { color: u.c } });
    s.addText(u.n, { x: 0.7, y, w: 1.8, h: 0.55, fontSize: 13, fontFace: "Arial", color: u.c, bold: true, valign: "middle", margin: 0 });
    s.addText(u.d, { x: 2.5, y, w: 3.5, h: 0.55, fontSize: 11, fontFace: "Calibri", color: C.muted, valign: "middle", margin: 0 });
  });

  // 活动卡片(右侧)
  addCard(s, 5.8, 1.2, 3.8, 2.0, "矿脉争夺战", "每周限时2小时，超级富矿产时晶×10。\n所有联盟同时参战，实时结算排名。", C.green);
  addCard(s, 5.8, 3.3, 3.8, 2.0, "背叛之地", "赛季末1v1联盟PvP联赛。赛前秘密收买\n对方3名成员为内应，比赛中对己方伤害减半。\n直到结束无人知道谁被收买。\n冠军获「废墟之王」永久称号。", C.accentRed);
})();

// ============================================================
// SLIDE 9: 赛季对比
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, "两季对比");

  // 表头
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.3, w: 9, h: 0.5, fill: { color: "1C2333" } });
  s.addText("", { x: 0.7, y: 1.3, w: 2.5, h: 0.5, fontSize: 14, fontFace: "Arial", color: C.white, bold: true, valign: "middle", margin: 0 });
  s.addText("裂隙之战  S1", { x: 3.2, y: 1.3, w: 2.8, h: 0.5, fontSize: 14, fontFace: "Arial", color: C.cyan, bold: true, valign: "middle", align: "center", margin: 0 });
  s.addText("未来废墟  S2", { x: 6.0, y: 1.3, w: 2.8, h: 0.5, fontSize: 14, fontFace: "Arial", color: C.green, bold: true, valign: "middle", align: "center", margin: 0 });

  const rows = [
    ["敌人", "AI 入侵者（先驱）", "其他玩家联盟"],
    ["核心目标", "守锚点  ·  打外星人", "抢时晶  ·  打自己人"],
    ["联盟关系", "人类携手合作", "互相背叛劫掠"],
    ["节奏", "防守反击", "劫掠争夺"],
    ["核心资源", "时空节点控制权", "时晶矿脉拥有量"],
    ["终局", "击退入侵", "废墟之王只有一个"],
    ["情感基调", "希望与坚守", "贪婪与背叛"],
  ];
  rows.forEach((row, i) => {
    const y = 1.9 + i * 0.5;
    const bgColor = i % 2 === 0 ? "161B22" : "0D1117";
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 9, h: 0.45, fill: { color: bgColor } });
    s.addText(row[0], { x: 0.7, y, w: 2.5, h: 0.45, fontSize: 12, fontFace: "Arial", color: C.gold, bold: true, valign: "middle", margin: 0 });
    s.addText(row[1], { x: 3.2, y, w: 2.8, h: 0.45, fontSize: 11, fontFace: "Calibri", color: C.white, valign: "middle", align: "center", margin: 0 });
    s.addText(row[2], { x: 6.0, y, w: 2.8, h: 0.45, fontSize: 11, fontFace: "Calibri", color: C.white, valign: "middle", align: "center", margin: 0 });
  });
})();

// ============================================================
// SLIDE 10: 展望
// ============================================================
(function() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.gold } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.55, w: 10, h: 0.06, fill: { color: C.gold } });

  s.addText("第三赛季  ·  即将到来", { x: 0.7, y: 1.0, w: 8.6, h: 0.5, fontSize: 14, fontFace: "Arial", color: C.muted, charSpacing: 6, margin: 0 });
  s.addText("虫洞崩塌，母星消亡。", { x: 0.7, y: 1.8, w: 8.6, h: 0.7, fontSize: 36, fontFace: "Arial Black", color: C.white, bold: true, margin: 0 });

  // 核心悬念
  addCard(s, 0.7, 2.8, 8.6, 1.5, "废墟深处浮现了新的信号", [
    { text: "不是我们发出的。", options: { breakLine: true, fontSize: 18, color: C.white, italic: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "也不是曾经的入侵者。\n\n地底下，有什么比时晶更古老的东西在苏醒。那些废弃的巨型建筑，是一座座坟墓。它们的建造者要回来了。", options: { fontSize: 16, color: C.accentRed } },
  ].flat(), C.accentRed);

  s.addText("COMING 2026", { x: 0.7, y: 4.6, w: 8.6, h: 0.5, fontSize: 20, fontFace: "Arial", color: C.gold, bold: true, charSpacing: 4, margin: 0 });
})();

// ============================================================
// WRITE
// ============================================================
pres.writeFile({ fileName: "d:/VS/红警OL赛季介绍.pptx" }).then(() => {
  console.log("DONE: d:/VS/红警OL赛季介绍.pptx");
}).catch(err => {
  console.error("ERROR:", err);
});
