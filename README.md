# Chat UI

作者：qqingtoLev

**[点开就能试玩](https://yul551781-lgtm.github.io/chat-ui/)**：用手机打开最好，对话都是编的。

一个手机上用的聊天页：七套主题，带日记、随记、每日产出、相册、信、便签、悄悄话、朋友圈、日历和五子棋。每套主题的信封、信纸和便签都不一样。一个 `index.html`，不用打包。

## 先看看

在这个文件夹里开一个静态服务器，用手机宽度打开：

```
python3 -m http.server 8000
```

默认是演示模式，数据都是 `demo.js` 编的，不连任何后端。

## 改成自己的

- `config.js`：名字、称呼、起始日期、节日，还有底栏「书」「窗」要嵌的网址
- 主题在设置里换：点左上角的名字。Sky / Savanna / Plain / Ship / Paw / Iris / Deco
- Ship 的壁纸是 `assets/bg-ship.jpg`，换成同名文件就行

## 换名字和图标

- 名字：`manifest.webmanifest` 里的 `name` 和 `short_name`，加上 `config.js` 里的 `title`
- 图标：`assets/` 里的 `icon.svg`、`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`（安卓会裁成圆的，画面留在中间）和 `icon-180.png`（iPhone 用），换成同名文件

手机浏览器打开以后选「添加到主屏幕」，就会用这里的名字和图标。已经添加过的要删掉重新加一次。

## 放到自己的服务器上

都是静态文件，放进任何网页服务器都能开，不用装东西。Caddy 的例子：

```
chat.example.com {
    root * /srv/chat-ui
    reverse_proxy /api/* 127.0.0.1:8000
    reverse_proxy /media/* 127.0.0.1:8000
    file_server
}
```

- 只想看样子：中间两行 `reverse_proxy` 不用写，留着演示模式就行
- 想真的聊天：要自己写一个后端接在 `/api/` 上，见下一节
- 要用 HTTPS：不然浏览器不给用麦克风和相机
- 先做好登录再放到公网上，不然谁打开都能看到你的聊天

## 接后端

把 `config.js` 里的 `demo` 改成 `false`，页面就会去请求同一个地址下的 `api/…`。每个接口要回什么，照 `demo.js` 里的 `GET` 和 `POST` 抄；实时消息走 `api/events`（EventSource），事件有 `msg`、`typing`、`del`、`fav`、`gomoku` 等。

消息的 `who` 是 `user` 或 `ai`；`kind` 是 `text`、`image`、`voice`、`file`、`sticker`、`album`、`call` 或 `think`。

登录、鉴权和限流都要后端自己做，前端不提供保护。接口返回 401 时会弹出登录框。

## 还没测过的

- 录音、语音通话、传图和拍照：代码在，没有逐个点过
- 产出里加文件、改时间：代码在，没点过（记一笔、加图、翻旧小票点过）
- 真后端：只用 `demo.js` 的假数据跑过，没接过真的
- 只在 Chromium 里看过，Safari 和 Firefox 没试

碰到问题欢迎开 issue。

## 许可证

自己写的部分按 PolyForm Noncommercial 1.0.0 放出，全文在 `LICENSE`。可以自己用、改、再分享，要带上 `LICENSE` 和里面的署名那一行；不能商用。这是公开源码，不是严格意义上的开源。

下面这些是别人的，各按各的许可证。

## 用到的别人的东西

| 东西 | 在哪 | 许可证 |
|---|---|---|
| fanfan 图标（唐幡），去掉了腮红 | `assets/fanfan/` | MIT |
| fidgets 头像小玩具（imirenee） | `assets/avatar-*.js`、`assets/bubble-gun.js` | MIT |
| 霞鹜文楷 GB 屏幕阅读版 | `assets/wenkai/` | OFL 1.1 |
| Josefin Sans | `assets/deco/josefin-*` | OFL 1.1 |
| Source Serif 4、Cormorant Garamond | `assets/*.woff2` | OFL 1.1 |
| 甲骨文、金文字形（维基共享资源） | `assets/glyph-xiang.svg`、`glyph-wu.svg`、`glyph-jiong.svg` | 公有领域 |

Paw 主题原本配寒蝉全圆体，这里没有附带；手机上装了就会用上，没装用系统字体。

Plain 的排法参考过 [xinwithyu/dwell-on-something](https://github.com/xinwithyu/dwell-on-something)（PolyForm Noncommercial 1.0.0），长文卡片和搜索跳转参考过 [Sui-IB/InternalBeyond](https://github.com/Sui-IB/InternalBeyond)，药丸面板的想法来自 pilulier。
