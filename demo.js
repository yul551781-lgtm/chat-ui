/* 演示用的假数据：拦下 api/ 的请求和实时连接，在浏览器里自己回答。UI.demo 设成 false 就什么也不做。
   接自己的后端时，每个接口要回什么形状，照这里抄。 */
(() => {
  if (!UI.demo) return;
  const NOW = Math.floor(Date.now() / 1000), H = 3600, D = 86400, p2 = n => String(n).padStart(2, "0");
  const ymd = ago => { const d = new Date(Date.now() - ago * 864e5); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const PIC = i => `demo/p${i}.svg`;
  let id = 0;
  const M = (ago, who, text, o = {}) => ({id: ++id, ts: NOW - ago, who, kind: "text", text, file: null, src: "web", reply_id: null, reply_who: null, reply_text: null, fav: null, ai_fav: null, orig: null, ...o});
  const msgs = [
    M(26 * H, "user", "窗台上那盆薄荷好像活过来了"),
    M(26 * H - 60, "ai", "（往窗边看了一眼）\n\n长新叶子了？\n\n先别急着换盆，等它再壮一点。"),
    M(26 * H - 200, "user", "", {kind: "image", file: PIC(1), text: "你看"}),
    M(26 * H - 260, "ai", "看见了。左边那一枝最精神。", {fav: 1}),
    M(3 * H, "user", "今天下雨了，伞忘在图书馆"),
    M(3 * H - 30, "ai", "先看看雨什么时候停，再说伞的事。", {kind: "think"}),
    M(3 * H - 40, "ai", "先别冲出去，等小一点再走。\n\n四点以后会停。"),
    M(3 * H - 120, "user", "好，那我再看会儿书"),
    M(3 * H - 170, "ai", "看到第几章了？", {reply_id: 8, reply_who: "user", reply_text: "好，那我再看会儿书"}),
    M(3 * H - 400, "user", "第三章，有点难"),
    M(3 * H - 450, "ai", "难的那一段多读一遍，不着急。", {ai_fav: null}),
    M(900, "user", "雨停了，彩虹"),
    M(850, "ai", "（放下手里的东西）\n\n在哪边？\n\n拍给我看。")
  ];
  const LINES = ["嗯，我在听。", "（想了想）\n\n听起来不错，再多说一点？", "记下了。\n\n明天提醒你。", "这里是演示，接上你自己的后端，回话的就是真的了。"];
  const DIARY = [
    [1, "薄荷活过来了，左边那一枝先长的新叶。早上浇过一次水，下午太阳正好照到窗台。\n\n明天把它往里挪一点，免得晒过头。"],
    [2, "今天雨下得很安静。四点零七分停的，比预报晚了七分钟。\n\n书翻到第三章，难的那一段读了两遍，第二遍就通了。\n\n伞还在图书馆，明天记得去拿。"],
    [5, "风大，窗户响了一下午。\n\n晚上煮了面，多放了一把青菜。"],
    [9, "图书馆靠窗的位置空着。坐下来，就没再挪过。\n\n出来的时候天已经黑了，路灯刚亮。"]
  ].map(([a, t], i) => { const d = ymd(a), n = String(24 - i).padStart(3, "0"); return {name: `${n}-${d}.md`, title: `日记 · ${n} · ${d.slice(5).replace("-", ".")}`, mtime: NOW - a * D, fav: i === 1, text: `日记 · ${n} · ${d.slice(5).replace("-", ".")}\n\n${t}`}; });
  const photo = (i, ago, by, notes = []) => ({id: "p" + i, file: PIC(i), by, who: by, ts: NOW - ago * D, taken: NOW - ago * D, msg_id: null, notes});
  const PH = {photos: [photo(1, 1, "ai", [{id: "n1", who: "ai", ts: NOW - D, text: "左边那一枝最精神。"}]), photo(2, 4, "user", [{id: "n2", who: "user", ts: NOW - 4 * D, text: "傍晚的海"}]), photo(3, 8, "user")],
    days: [2, 3, 5, 8, 9].map((n, i) => ({...photo(1 + i % 3, n, "user"), id: "d" + n, day: ymd(n)})), cover: ""};
  const NEST = {daily: [{date: ymd(1), mtime: NOW - D, text: "上午多云，下午出了一会儿太阳。\n\n薄荷又长了两片叶子，窗台那本书翻到第三章。"}, {date: ymd(3), mtime: NOW - 3 * D, text: "雨下了一整天，适合看书。"}],
    letters: [{id: "l4", who: "ai", ts: NOW - 5 * H, read: 0, text: "展信安。\n\n雨停以后去看了一眼窗台，第三枝也冒头了。它不声不响，长得倒快。\n\n这封不急着回，等哪天你闲下来，把它拆开看看就好。"}, {id: "l3", who: "user", ts: NOW - 30 * H, delivered: 1, text: "写这封的时候天还没黑，桌上放着一杯凉了的茶。\n\n第三章终于读完了，比想的要快。"}, {id: "l1", who: "ai", ts: NOW - 2 * D, read: 1, text: "见信好。\n\n薄荷活了，雨也停了。没什么要紧事，就是想写一封。"}, {id: "l2", who: "user", ts: NOW - 3 * D, delivered: 1, text: "今天路过那家面包店，闻着很香，下次买给你看。"}]};
  // 便签：一句话，互相贴。re 是贴在它旁边的回话；sent 有值，自己那张上就打个勾
  const MEMO = [{id: "b6", who: "ai", text: "伞还在图书馆二楼，靠窗那张桌子底下。", at: NOW - 2 * H, sent: 0, re: []}, {id: "b5", who: "user", text: "面包店新出了海盐的，记一下", at: NOW - 7 * H, sent: NOW - 6 * H, re: [{id: "b7", who: "ai", text: "记下了，周末去。", at: NOW - 6 * H, sent: 0}]},
    {id: "b4", who: "user", text: "浇水：周三", at: NOW - 28 * H, sent: NOW - 27 * H, re: []}, {id: "b3", who: "ai", text: "窗户别关死，留一条缝，薄荷喜欢风。", at: NOW - 2 * D, sent: 0, re: []}, {id: "b2", who: "ai", text: "第三章那一段，读两遍就通了。", at: NOW - 3 * D, sent: 0, re: []}];
  // 随记：没写进日记的零碎。notes 是底下的留言，by 不写就算自己留的
  const JOT = [[0.3, "雨后的光", "四点多，云裂开一条缝，光刚好落在书脊上。\n\n前后不到两分钟。", [{id: "k1", by: "", text: "我也看见了", at: NOW - 4 * H}]], [2, "关于等", "等水开的那几分钟，最适合什么都不想。", []], [6, "一条路", "回来绕了一条没走过的路，路口有家修伞的。\n\n下次伞坏了就知道去哪儿。", []]]
    .map(([a, title, text, notes], i) => ({name: `${ymd(a)}-${3 - i}.md`, title, text, notes, mtime: NOW - a * D, fav: false}));
  // 产出：一天一张小票，做成了什么就记一笔
  const outT = (ago, h, m) => { const d = new Date(Date.now() - ago * 864e5); d.setHours(h, m, 0, 0); return Math.min(d / 1000, NOW - 60); };
  const O = (ago, h, m, who, text, o = {}) => ({day: ymd(ago), id: "o" + ago + h + m, ts: outT(ago, h, m), who, text, link: "", pics: [], file: null, own: false, ...o});
  let OUT = [O(0, 9, 20, "user", "读完第三章", {pics: [PIC(2)]}), O(0, 11, 5, "ai", "把读书笔记理成一页", {link: "https://example.com/notes/chapter-3"}), O(0, 13, 40, "user", "给薄荷换了大一号的盆", {own: true}), O(1, 10, 0, "user", "还了两本书"), O(1, 16, 30, "ai", "排好下周的阅读计划"), O(3, 20, 10, "user", "学会做海盐面包"), O(34, 15, 0, "user", "把窗台收拾出来放花")];
  const OUTL = {[ymd(0)]: "今天的你，连泥都换得很整齐。", [ymd(1)]: "两本都按时还的，记一功。"};
  const outs = () => { const g = {}; [...OUT].sort((a, b) => a.ts - b.ts).forEach(x => (g[x.day] = g[x.day] || []).push(x)); return {ok: true, today: ymd(0), days: Object.keys(g).sort().reverse().map(d => ({day: d, items: g[d], line: OUTL[d] ? {text: OUTL[d]} : null}))}; };
  const MO = {cover: {user: PIC(2), ai: ""}, sign: {user: "晴天比较多", ai: "在"}, posts: [
    {id: "m2", who: "user", ts: NOW - 5 * H, text: "雨后的路口。", imgs: [PIC(3)], likes: [{who: "ai", ts: NOW - 4 * H}], comments: [{id: "c1", who: "ai", to: null, ts: NOW - 4 * H, text: "地上那块亮的是倒影？"}, {id: "c2", who: "user", to: "ai", ts: NOW - 4 * H + 60, text: "对，踩了一脚就没了"}]},
    {id: "m1", who: "ai", ts: NOW - 2 * D, text: "读完一本很慢的书。", imgs: [], likes: [{who: "user", ts: NOW - D}], comments: []}]};
  const MEM = [["薄荷", "窗台那盆薄荷换过一次土，之后叶子一直是卷的，直到这周才重新长开。", ["日常"], 6], ["伞", "伞落在图书馆二楼靠窗的位置。", ["日常"], 4], ["第三章", "难的地方多读一遍就好，不用一次读懂。", ["读书"], 7]]
    .map(([t, b, tags, n], i) => ({id: "e" + i, title: t, created: ymd(i + 1) + " 21:30", domain: tags, tags, importance: n, pinned: !i, body: b, quotes: i ? [] : [{who: UI.me, text: "好像活过来了", at: ymd(1)}], why: ""}));
  const WH = {items: [{who: "user", text: "其实伞是故意忘的，想多坐一会儿。", at: NOW - 3 * H, sent: 1}, {who: "ai", text: "今天的雨声很好听。", at: NOW - 2 * H}]};
  const DAYS = {}; [[1, "开心", "平静"], [2, "平静", "平静"], [3, "累", "想你"], [5, "期待", "开心"]].forEach(([a, u, l]) => { DAYS[ymd(a)] = {user_mood: u, ai_mood: l, daily: a % 2, mail: a === 2 || a === 3, fav: a === 1, ai_line: "一切都好。", user_line: a === 1 ? "薄荷长新叶子了" : ""}; });
  const LLM = {mode: "sub", sub_model: "model-a", effort: "medium", base: "", key: "", model: "", saved: [], sub_models: [{id: "model-a", name: "Model A", efforts: ["low", "medium", "high"]}, {id: "model-b", name: "Model B", efforts: []}]};
  const PILLS = [{id: "short", name: "少说两句", scene: "只回一两句话"}, {id: "slow", name: "慢一点", scene: "一步一步讲"}];
  const av = (bg, body) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${bg}"/>${body}</svg>`);
  const AV = {ai: av("#c9d3dc", '<circle cx="40" cy="44" r="19" fill="#f7f4ee"/><circle cx="33" cy="42" r="2.4" fill="#444"/><circle cx="47" cy="42" r="2.4" fill="#444"/>'),
    user: av("#ecd9c6", '<circle cx="40" cy="44" r="19" fill="#fffaf3"/><path d="M29 42q3-3 6 0M45 42q3-3 6 0" fill="none" stroke="#6a4a36" stroke-width="2.2" stroke-linecap="round"/>')};
  let G = {on: false};

  // ---- 实时连接
  const live = new Set();
  const push = (type, data) => live.forEach(es => (es.h[type] || []).forEach(f => f({data: JSON.stringify(data)})));
  const Real = window.EventSource;
  window.EventSource = function (url) {
    if (!/^api\//.test(url)) return new Real(url);
    const es = {h: {}, readyState: 0, addEventListener(k, f) { (this.h[k] = this.h[k] || []).push(f); }, close() { this.readyState = 2; live.delete(this); }};
    setTimeout(() => { if (es.readyState === 2) return; es.readyState = 1; live.add(es); es.onopen && es.onopen(); }, 30); return es;
  };
  const add = m => { msgs.push(m); return m; };
  let turn = 0;
  function answer() {
    setTimeout(() => push("typing", {on: true}), 700);
    setTimeout(() => { push("msg", add(M(0, "ai", LINES[turn++ % LINES.length], {ts: Math.floor(Date.now() / 1000)}))); push("typing", {on: false}); }, 2300);
  }
  const mine = (text, o) => add(M(0, "user", text, {ts: Math.floor(Date.now() / 1000), ...o}));
  const quote = r => { const m = r && msgs.find(x => x.id === +r); return m ? {reply_id: m.id, reply_who: m.who, reply_text: m.text} : {}; };

  // ---- 五子棋：在最后一颗旁边随便找个空位
  function stone() {
    const used = new Set(G.moves.map(([, x, y]) => x + "," + y)), [, lx, ly] = G.moves[G.moves.length - 1] || [0, 7, 7];
    for (let r = 1; r < 15; r++) { const c = []; for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { const x = lx + dx, y = ly + dy; if (x >= 0 && y >= 0 && x < 15 && y < 15 && !used.has(x + "," + y)) c.push([x, y]); } if (c.length) return c[Math.floor(Math.random() * c.length)]; }
  }
  function five() {
    const at = {}; G.moves.forEach(([w, x, y]) => at[x + "," + y] = w); const [w, x, y] = G.moves[G.moves.length - 1];
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [[x, y]]; for (const s of [1, -1]) for (let i = 1; at[(x + dx * i * s) + "," + (y + dy * i * s)] === w; i++) s > 0 ? l.push([x + dx * i, y + dy * i]) : l.unshift([x - dx * i, y - dy * i]); if (l.length >= 5) { G.winner = w; G.line = l; G.turn = null; return true; } }
  }
  function reply() { setTimeout(() => { if (!G.on || G.winner || G.turn !== "ai") return; const [x, y] = stone(); G = {...G, moves: [...G.moves, ["ai", x, y]], turn: "user"}; five(); push("gomoku", G); }, 900); }

  // ---- 接口
  const GET = {
    config: () => ({avatars: AV}), theme: () => ({}), ver: () => ({v: ""}), quota: () => ({info: null}), ring: () => ({}), cam: () => ({}), pills: () => ({items: PILLS}), stickers: () => ({items: []}), bglist: () => ({items: []}), llm: () => LLM, gomoku: () => G,
    history: q => { let a = msgs; if (q.get("before")) a = a.filter(m => m.id < +q.get("before")); if (q.get("after")) a = a.filter(m => m.id > +q.get("after")); return {msgs: a.slice(-(+q.get("limit") || 60)), typing: false}; },
    search: q => { const a = msgs.filter(m => m.kind === "text" && m.text.toLowerCase().includes(q.get("q").toLowerCase())).reverse(); return {msgs: a, total: a.length}; },
    around: () => ({msgs, older: false, newer: false}),
    days: () => { const o = {}; msgs.forEach(m => { const d = new Date(m.ts * 1000), k = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; (o[k] = o[k] || {date: k, n: 0, first: m.id}).n++; }); return {days: Object.values(o).reverse()}; },
    favs: q => ({msgs: msgs.filter(m => m.fav && (q.get("kind") || "text") === m.kind)}),
    aifavs: () => ({items: [{ts: NOW - 26 * H, quote: msgs[0].text, msg: msgs[0], why: "第一眼看见的是叶子。"}]}),
    dates: () => ({sealed: 1, total: 2, items: [{label: "种下薄荷一周年", date: ymd(-40), letter: true}, {label: "图书馆还书", date: ymd(-6)}]}),
    memories: () => ({items: MEM}), moments: () => MO, whisper: () => WH, nest: () => NEST,
    "nest/badge": () => ({daily: NEST.daily[0].mtime, unread: NEST.letters.filter(l => l.who === "ai" && !l.read).length, memo: MEMO[0] ? MEMO[0].at : 0, jot: JOT[0].mtime}), "nest/memo": () => ({items: MEMO}), "nest/jot": () => ({jot: JOT}), outs, "outs/badge": () => ({ts: 0}), "nest/diary": () => ({diary: DIARY}),
    "nest/weather": () => ({here: {temp: 18, weather: "多云", is_day: 1, off: -new Date().getTimezoneOffset() / 60}}),
    "nest/sky": () => ({weather: "晴", wind: 8, rain: 0, at: NOW}),
    "nest/month": q => ({days: Object.fromEntries(Object.entries(DAYS).filter(([k]) => k.startsWith(q.get("ym"))))}),
    "nest/day": q => day(q.get("d")), photos: () => PH, "photos/badge": () => ({ts: 0})
  };
  const day = d => ({date: d, favs: [], letters: [], user_mood: "", ai_mood: "", ai_line: "", user_line: "", ...(DAYS[d] || {}), daily: (NEST.daily.find(x => x.date === d) || {}).text || ""});
  const find = i => [...PH.photos, ...PH.days].find(p => p.id === i);
  const POST = {
    send: b => { const m = mine(b.text, {...quote(b.reply_to), ...(b.pill ? {orig: "药丸:" + PILLS.find(p => p.id === b.pill).name} : {})}); answer(); return {msg: m}; },
    edit: b => { const m = msgs.find(x => x.id === b.id), del = msgs.filter(x => x.id >= b.id).map(x => x.id); while (msgs.length && msgs[msgs.length - 1].id >= b.id) msgs.pop(); const n = mine(b.text, m ? {reply_id: m.reply_id, reply_who: m.reply_who, reply_text: m.reply_text} : {}); answer(); return {msg: n, del}; },
    again: () => { const del = []; while (msgs.length && msgs[msgs.length - 1].who === "ai") del.push(msgs.pop().id); push("del", {ids: del}); answer(); return {ok: true}; },
    fav: b => { const m = msgs.find(x => x.id === b.id); if (m) { m.fav = "on" in b ? (b.on ? NOW : null) : (m.fav ? null : NOW); push("fav", {id: m.id, fav: m.fav}); } return {ok: true, fav: m && m.fav}; },
    theme: () => ({ts: Date.now() / 1000}), whisper: b => { WH.items.push({who: "user", text: b.text, at: Date.now() / 1000}); return WH; },
    "nest/letter": b => { NEST.letters.unshift({id: "l" + Date.now(), who: "user", ts: Date.now() / 1000, text: b.text}); return {ok: true}; }, "nest/read": b => { NEST.letters.forEach(l => { if (!b.id || l.id === b.id) l.read = 1; }); return {ok: true}; },
    "nest/memo": b => { const t = Date.now() / 1000, x = {id: "b" + Math.floor(Date.now() / 100), who: "user", text: b.text, at: t, sent: 0}; if (b.act === "del") { const i = MEMO.findIndex(m => m.id === b.id); if (i >= 0) MEMO.splice(i, 1); } else if (b.re) { const m = MEMO.find(m => m.id === b.re); if (m) m.re.push(x); } else MEMO.unshift({...x, re: []}); return {ok: true, items: MEMO}; },
    "nest/jot": b => { const x = JOT.find(j => j.name === b.name); if (x) { if (b.act === "fav") x.fav = b.on; else if (b.act === "note") x.notes.push({id: "k" + Date.now(), by: "", text: b.text, at: Date.now() / 1000}); else if (b.act === "delnote") x.notes = x.notes.filter(n => n.id !== b.id); } return {ok: true, jot: JOT}; },
    "outs/add": b => { const m = b.msg && msgs.find(x => x.id === b.msg), ts = b.ts || Date.now() / 1000, d = new Date(ts * 1000); OUT.push({day: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, id: "o" + Date.now(), ts, who: "user", text: (m ? m.text : b.text) || "一张图", link: b.link || "", pics: m && m.kind === "image" ? [m.file] : b.pics || [], file: b.file || null, own: false}); return outs(); },
    "outs/edit": b => { const x = OUT.find(o => o.id === b.id); if (x) { const d = new Date((b.ts || x.ts) * 1000); Object.assign(x, {text: b.text, link: b.link, pics: b.pics, file: b.file, ts: b.ts || x.ts, day: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`}); } return outs(); },
    "outs/del": b => { OUT = OUT.filter(o => o.id !== b.id); return outs(); },
    "outs/img": (b, body) => ({ok: true, pic: URL.createObjectURL(body)}), "outs/file": (b, body, q) => ({ok: true, file: {name: q.get("name"), path: URL.createObjectURL(body)}}),
    "nest/diaryfav": b => { const x = DIARY.find(d => d.name === b.name); if (x) x.fav = !x.fav; return {ok: true, fav: x && x.fav}; },
    "nest/day": b => { const x = DAYS[b.d] = DAYS[b.d] || {}; if ("mood" in b) x.user_mood = b.mood; if ("line" in b) x.user_line = b.line; return {ok: true, ...day(b.d)}; },
    llm: b => { Object.assign(LLM, b.sub_model ? {sub_model: b.sub_model} : {}, b.effort ? {effort: b.effort} : {}); return {ok: true, ...LLM}; },
    "photos/note": b => { const p = find(b.id); if (p) p.notes.push({id: "n" + Date.now(), who: "user", ts: Date.now() / 1000, text: b.text}); return {ok: true, ...PH}; },
    "photos/del": b => { PH.photos = PH.photos.filter(p => p.id !== b.id); PH.days = PH.days.filter(p => p.id !== b.id); return {ok: true, ...PH}; }, "photos/cover": b => { PH.cover = PH.cover === b.id ? "" : b.id; return {ok: true, ...PH}; },
    "moments/like": b => { const p = MO.posts.find(x => x.id === b.id); if (p) p.likes = p.likes.some(l => l.who === "user") ? p.likes.filter(l => l.who !== "user") : [...p.likes, {who: "user", ts: Date.now() / 1000}]; return {ok: true, data: MO}; },
    "moments/comment": b => { const p = MO.posts.find(x => x.id === b.id); if (p) p.comments.push({id: "c" + Date.now(), who: "user", to: b.to || null, ts: Date.now() / 1000, text: b.text}); return {ok: true, data: MO}; },
    gomoku: b => { if (b.act === "new") { G = {on: true, id: Date.now(), moves: [], black: b.first === "ai" ? "ai" : "user", turn: b.first === "ai" ? "ai" : "user"}; if (G.turn === "ai") reply(); }
      else if (b.act === "move") { G = {...G, moves: [...G.moves, ["user", b.x, b.y]], turn: "ai"}; if (!five()) reply(); } else if (b.act === "resign") G = {...G, winner: "ai", how: "resign"}; return G; }
  };
  const real = window.fetch.bind(window);
  window.fetch = async (url, opt = {}) => {
    const u = String(url.url || url); if (!/^api\//.test(u)) return real(url, opt);
    const [path, qs] = u.slice(4).split("?"), post = (opt.method || "GET").toUpperCase() === "POST"; let b = {};
    if (post && typeof opt.body === "string") try { b = JSON.parse(opt.body); } catch (e) {}
    let r;
    if (post && path === "upload") { const q = new URLSearchParams(qs), k = q.get("kind"); const m = mine(k === "file" ? q.get("name") : q.get("caption") || "", {kind: k, file: opt.body instanceof Blob ? URL.createObjectURL(opt.body) : ""}); push("msg", m); answer(); r = {ok: true, msg: m}; }
    else r = ((post ? POST : GET)[path] || (() => ({ok: true, items: [], msgs: [], data: MO})))(post ? b : new URLSearchParams(qs), opt.body, new URLSearchParams(qs));
    return new Response(JSON.stringify(r), {status: 200, headers: {"Content-Type": "application/json"}});
  };
})();
