# Network 101

## [Watch the Video / 在线观看](https://bruce666-ppp.github.io/network-101-animation/)

**互联网究竟是如何运作的？** · How Does the Internet Actually Work?

[![一封信经过路由器，从电脑送到服务器](docs/poster.png)](https://bruce666-ppp.github.io/network-101-animation/)

一部面向零基础观众的计算机网络科普动画。通过酒店、物流、保险箱等生活化类比，从一个数据包开始，理解互联网的工作原理。

A beginner-friendly animated explainer that introduces computer networking through everyday analogies, from IP addresses and routing to encryption and virtual private networks.

无声版 · 12 分 56 秒 · 1080p / 30 fps · 全程中英双语字幕。离线观看时直接打开 `docs/index.html`。

[双语讲稿](subtitles/transcript.md) · [中文 SRT](subtitles/zh-CN.srt) · [English SRT](subtitles/en-US.srt) · [中文 VTT](subtitles/zh-CN.vtt) · [English VTT](subtitles/en-US.vtt)

## 章节

| 时间 | 故事 | 网络原理 |
| --- | --- | --- |
| 00:00 | 一条消息的旅程 | 互联网、数据包、客户端与服务器 |
| 00:46 | 地址与房间 | 接口、源与目标地址、端口、操作系统分发 |
| 01:43 | 园区与下一跳 | 局域网、网关、路由表 |
| 02:29 | 共用一个公网地址 | IPv4、私网、公网、NAT、端口映射 |
| 03:35 | 谁可以进来 | 防火墙与中继 |
| 04:12 | 两端能否直接对话 | P2P、STUN、协调与 UDP 打洞 |
| 05:05 | 运输中的秘密 | 明文、密文、密钥、元数据 |
| 05:44 | 共同的秘密 | 颜料类比、Diffie–Hellman、密钥派生 |
| 06:46 | 对面真的是你吗 | 机密性、完整性、身份验证、证书与签名 |
| 07:48 | 一条通往校园的隧道 | 虚拟私人网络、授权访问、封装 |
| 09:38 | 文件与实时通话 | TCP、UDP、确认与重传 |
| 10:42 | 打开一个网页 | DNS、TLS、HTTP、HTTPS、HTTP/3 与 QUIC |
| 12:25 | 从一个数据包开始 | 回到微缩城市 |

## 本地编辑和渲染

使用 Node.js 22 或更高版本、npm 及中文字体。画面优先使用微软雅黑、苹方或 Noto Sans CJK SC。初次安装依赖或下载浏览器需要联网。可以用环境变量 `CHROME_PATH` 指向本机 Chrome。渲染素材和模型图层已随工程提供，播放时无需外部服务。

```sh
npm ci
npm run check
npm start
```

在 Remotion Studio 中选择 Network101 或 Poster。以下命令按顺序输出发布版、封面、网页版本并检查媒体。网页转码需要支持 libx264 和 AAC 的 FFmpeg，可放在系统路径中或以环境变量 `FFMPEG` 指定可执行文件。

```sh
npm run render
npm run poster
npm run web
npm run verify
```

另有按章制作时使用的导出方式。运行 `npm run fast` 会使用同一个 TypeScript 绘制函数，经本地 Canvas 和 FFmpeg 逐章编码，再无重编码合并。已有完整章节缓存时，可以用 `npm run frames -- 2 2` 单独重做第二章，随后依次执行 `npm run assemble`、`npm run web` 和 `npm run verify`。改过字幕或帧标记时，先运行 `npm run timing`，重做所有时间受影响的章节。不同系统字体、浏览器及 Canvas 后端的抗锯齿可能略有差异。

## 工程结构

- **React 与 Remotion** 在 src/Root.tsx 中同步画面。src/film/draw.ts 使用 Canvas 合成模型、动效、转场、字幕与片头片尾。
- **Blender 4.5** 建模脚本在 models/workshop.py。正交渲染图层随项目提供，预览时无需安装 Blender。重建图层时可在副本中将目标图层移至备份处，再运行下列命令。已有文件会被跳过。
- **双语文本** 位于 src/data/film.txt。src/data/markers.json 记录每章各句的结束帧。修改后执行 npm run timing 并核对镜头标签。
- **播放页** 在 docs 下，使用原生 HTML5 视频和相对地址。docs/video/network-101.mp4 已移除全部音轨并启用 faststart。GitHub Pages 来源为 main 分支的 /docs。
- **本地导出** 写入 output/Network101.mp4，已从版本控制排除。

```sh
blender -b --factory-startup -P models/workshop.py
```

## 授权与边界

原创软件代码采用 [MIT License](LICENSE)。[素材与依赖说明](ASSETS.md) 单独列出视频、模型和第三方组件的使用范围。

本片使用虚构场景、示例地址和教学类比，仅介绍网络原理。VPN 是一种网络技术，具体使用应遵守所在地法律法规。中国内地相关规定见[《中华人民共和国计算机信息网络国际联网管理暂行规定》第六条](https://xzfg.moj.gov.cn/mobile/law/detail?LawID=1713)。

关于地址转换、STUN、TLS、TCP 和 HTTP/3 的技术细节，可参阅 [RFC 3022](https://www.rfc-editor.org/rfc/rfc3022.html)、[RFC 8489](https://www.rfc-editor.org/rfc/rfc8489.html)、[RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html)、[RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html) 和 [RFC 9114](https://www.rfc-editor.org/rfc/rfc9114.html)。
