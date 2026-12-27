/* 改这里就行 */
window.UI = {
  title: "Chat",          // 网页标题
  ai: "TA",               // 对面那位的名字
  me: "你",               // 你的名字
  ta: "TA",               // 提到对面时用的称呼：他 / 她 / TA
  since: "2026-01-01",    // 从哪天开始数「第几天」
  place: "这里",          // 小窝天气那一行的地名
  festivals: {            // 开屏小象，月-日。能用的 key 见 index.html 里的 DECO
    "01-01": {key: "fireworks", label: "元旦"},
    "02-14": {key: "valentine", label: "情人节"},
    "12-22": {key: "dongzhi", label: "冬至"},
    "12-25": {key: "santa", label: "圣诞"}
  },
  bookUrl: "",            // 底栏「书」要嵌的网址，空着就显示一格占位
  windowUrl: "",          // 底栏「窗」要嵌的网址
  demo: true              // true = 用 demo.js 的假数据，不连后端；接好自己的后端改成 false
};
