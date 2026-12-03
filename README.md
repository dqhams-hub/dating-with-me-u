# Dating with me & u. 💌

一个男女通用的互动约会邀请网页：选时间、留一点小暗示、选见面氛围，生成一张可以分享和保存的约会卡片。

A playful, gender-neutral date invitation web app built with React, TypeScript and Vite. No backend or API key required.

由 **AI美智子 / [dqhams-hub](https://github.com/dqhams-hub)** 与 AI 协作制作。把一次创作过程留在这里，也欢迎大家 Fork，做自己的版本。[微信联系作者](#contact)。

> **项目状态：历史作品，按现状开源。** 作者暂无继续开发与维护计划，不承诺修复、答疑或合并 PR。欢迎独立 Fork、修改、部署及按 MIT 许可证商用。这里发布的是网页源码，不是原生 App 或微信小程序。

## 体验与功能

[在线演示](https://dating-with-me-u.vercel.app/) · [MIT 许可证](LICENSE)

演示地址仅供体验，不承诺长期在线；部分网络可能无法访问 Vercel。请自行部署自己的版本，不要依赖作者的演示环境承接用户或商业流量。

- 可爱海豹头像、粉绿背景、白色主卡片与黑色阴影。
- 会在附近躲避、轮换文案的「不要」按钮；「愿意」进入下一页。
- 日期选择、12:00–20:00 的半小时时间段。
- 8 个可多选的小暗示，6 种见面氛围。
- 选择「吃点好吃的」后，再从 9 种餐饮选项中选择。
- 最终卡片包含日期、时间、氛围 / 餐饮和小暗示。
- 分享链接可还原卡片；支持生成 1080 × 1450 PNG、长按图片、下载与设备支持时的系统分享。

流程：邀请首页 → 确认页 → 日期时间 → 小暗示多选 → 见面氛围 → 餐饮（可选分支）→ 卡片确认、分享与保存。

「不要」的躲避是玩笑式交互，点击「愿意」或生成卡片不代表对现实约会的承诺；请尊重对方意愿。

## 本地运行

需要 **Node.js 22.13.0 或以上版本**，建议使用 Node.js 22 LTS 和 npm。

```bash
git clone https://github.com/dqhams-hub/dating-with-me-u.git
cd dating-with-me-u
npm ci
npm run dev
```

打开终端输出的本地网址，通常是 `http://127.0.0.1:5173`。不需要配置环境变量、数据库或 AI API 密钥。

```bash
npm test             # 日期、选项和卡片链接的数据逻辑测试
npm run typecheck    # TypeScript 检查
npm run build        # 生成 dist/ 静态文件
npm run start        # 本地预览构建结果
```

## 修改自己的版本

| 想改什么 | 文件 |
| --- | --- |
| 页面文案、流程、「不要」交互 | `app/page.tsx` |
| 配色、字体、圆角、手机适配 | `app/globals.css` |
| 时间段、小暗示、氛围与餐饮选项 | `lib/date-model.ts` |
| 导出的 PNG 卡片文案与排版 | `lib/download-card.ts` |
| 图片预览、下载与系统分享 | `components/card-image-dialog.tsx` |
| 默认头像、站点图标 | `public/seal-heart.png`、`public/favicon.svg` |
| 网页标题与简介 | `index.html` |

网页卡片与 PNG 使用不同的渲染方式，修改最终卡片后请同时检查网页和导出的图片。

可以把仓库链接或页面截图交给 AI，告诉它你想改哪一页、什么内容、点击后发生什么。例如：

> 帮我把「吃点好吃的」后面的选项改成我提供的店铺名称。保留其他流程和排版。最终卡片及导出图片都显示我选择的店铺。

改完后自己完整点一遍，确认多选、返回修改、分享链接和保存图片正常。

## 部署

这是纯静态网站，构建后的 `dist/` 可以放到支持 HTTPS 的静态托管平台。

### Vercel

Fork 本仓库后，在自己的 Vercel 账号中导入仓库：

| 设置 | 值 |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | 仓库根目录 |
| Node.js | 22.x |
| Build Command | `npm run build` |
| Output Directory | `dist` |

仓库包含通用 `vercel.json`，没有作者的 Vercel 项目绑定。使用平台实际分配给你的网址，不要自行添加 `www`。

### 上传已构建文件

执行 `npm run build`，上传 **`dist/` 里面的全部文件**，让 `index.html` 位于网站根路径 `/`。上传构建产物时无需再次安装或构建。

默认头像和脚本使用根路径。当前版本按根路径部署；如果放在 `/my-app/` 等子路径下，需要同时调整 Vite base 和图片路径。

曾使用腾讯云 CloudBase 做测试部署。其默认测试域名可能有访问提示和流量限制；不能把它视为稳定的公开商用域名。具体规则以 [CloudBase 官方说明](https://docs.cloudbase.net/service/alias) 为准。托管平台的费用、额度与域名规则请自行确认。

## 数据与功能边界

- 当前没有账户、后台数据库、商家后台、支付、定位、地图、广告系统或访问统计代码。
- 选择内容保存在当前页面状态中；主动分享时会编码到链接的 `#date=` 部分。**这是编码，不是加密**，拿到链接的人可以读取卡片内容。
- 应用本身不会把选择提交到后台；托管服务仍可能记录常规访问日志。
- 「分享给 TA」调用系统分享，或复制内容让你手动发送；没有消息推送、送达通知或对方回复后台。
- 手机上能否长按保存、系统菜单有哪些选项，由浏览器和设备决定；下载 PNG 不等于自动写入相册。
- 这是约会邀请原型，餐饮类别不表示接入了相关品牌、榜单或具体商家。

## 欢迎探索的方向

有网友提出：把约会选择接到同城吃喝玩乐，例如杭州的餐厅、咖啡馆、散步路线和电影活动，再生成可分享的行程卡片。

可以在自己的 Fork 中探索城市与预算筛选、真实商家资料、地图导航、双人协商，以及明确标注的商家赞助。**这些是社区创意，不是当前功能，也没有验证获客、裂变或广告收入。** 本仓库不会替你接入商家、提供商家数据或收取广告费用。

<a id="contact"></a>

## 联系作者 / Contact

有任何关于项目或者合作的探讨，都可以联系我的微信。也欢迎交流项目使用体验、提出意见和建议。

**微信号 / WeChat ID：`LBB9655`**  
微信昵称：**AI美智子**

添加方式：在微信中搜索 **LBB9655**，或扫描下方二维码。添加时欢迎备注 **「GitHub · Date with Me」**，方便我了解你的来意。

For project discussions, collaboration ideas or feedback, contact me on WeChat: **LBB9655**. Search this ID or scan the QR code below; please mention “GitHub · Date with Me” in your request.

<img src="docs/assets/wechat.jpg" alt="AI美智子的微信二维码 / WeChat contact QR code" width="320">

## 许可与致谢

本项目自有代码与随附项目素材采用 [MIT License](LICENSE)，允许使用、修改、分发和商业使用；分发时请保留许可证及版权声明。第三方组件、图标和依赖保留各自许可证，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。品牌与商标权不因本项目许可证而转让。

交互创意参考了 [dating-with-me-nu](https://dating-with-me-nu.vercel.app/)，在此基础上由作者与 AI 协作制作本项目。本仓库的许可证不覆盖参考网站的代码与素材。

如果你做了有趣的新版本，欢迎在自己的项目中注明来源。无需等待原作者继续开发，直接 Fork 开始就好。

