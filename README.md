# 课程小程序生成器 · Vercel 部署版

一个能上线的网页：店主用对话生成线上课小程序、录入真实内容、导出可导入微信的工程。
前端是 React 页面，后端是一个 Serverless 代理函数（藏 API 密钥）。

## 架构（为什么这样设计）

```
浏览器(前端 React) ──POST /api/chat──▶ Vercel 函数(api/chat.js) ──带密钥──▶ DeepSeek API
```

**API 密钥只存在 Vercel 服务器端的环境变量里**，永不出现在前端代码、永不进 Git。
任何人查看网页源码都拿不到你的密钥——这是唯一安全的做法。

## 目录

```
vercel-app/
├── index.html            页面入口
├── package.json          依赖与脚本
├── vite.config.js        构建配置
├── vercel.json           Vercel 配置
├── .env.example          环境变量示例（本地开发用，勿提交真实 key）
├── .gitignore
├── api/
│   └── chat.js           ★ 服务端代理：密钥在这里用，调 DeepSeek
└── src/
    ├── main.jsx          React 入口
    └── App.jsx           ★ 生成器全部界面与逻辑（fetch 指向 /api/chat）
```

## 部署到 Vercel（最简单：网页操作，约 5 分钟）

1. **准备 DeepSeek API Key**：到 https://platform.deepseek.com 创建一个 API key（形如 `sk-...`）。这是会产生费用的真实密钥，保管好。
2. **上传代码到 GitHub**：把本文件夹做成一个 GitHub 仓库（新建仓库 → 上传这些文件）。`.gitignore` 已确保 node_modules 和 .env 不会被传上去。
3. **导入 Vercel**：登录 https://vercel.com → New Project → 选你刚建的仓库 → Import。框架它会自动识别为 Vite。
4. **配置密钥（关键一步）**：在 Import 页面或之后的 Settings → Environment Variables，添加：
   - Name：`DEEPSEEK_API_KEY`
   - Value：你的 `sk-...` 密钥
   - 环境：Production / Preview / Development 都勾上
5. **Deploy**：点部署，等一两分钟，拿到一个 `https://你的项目.vercel.app` 网址。打开即用。

> 如果先部署后加的密钥，记得在 Deployments 里 **Redeploy** 一次让变量生效。

## 本地开发（可选）

```bash
npm install
cp .env.example .env.local      # 然后编辑 .env.local 填入真实 key
npm run dev                     # 前端跑起来
```

注意：`npm run dev`（Vite 开发服务器）**不会跑 api/ 里的 Serverless 函数**。要在本地连同后端一起调试，请用 Vercel CLI：

```bash
npm i -g vercel
vercel dev
```

`vercel dev` 会同时跑前端和 `/api/chat`，并读取 `.env.local` 里的密钥。

## 安全须知

- 密钥只放 Vercel 环境变量或本地 `.env.local`，两者都不会进 Git。
- 前端代码里没有任何密钥，调用一律经过 `/api/chat` 代理。
- 上传的课程图片在浏览器本地压缩后嵌入，不经过任何服务器；视频用 fileID 引用——全程不碰你的微信/云存储密钥。
- 建议在 DeepSeek 后台给这个 key 设置用量上限，避免意外超额。
- 如果担心被陌生人滥用你的网页（消耗你的 API 额度），可给页面加个访问口令或 Vercel 的密码保护（Settings → Deployment Protection）。

## 导出的小程序怎么用

页面右侧「下载小程序文件包」得到 zip → 微信开发者工具「导入项目」→ 选解压后的文件夹 →
填好云开发环境与微信支付商户号（见 zip 内说明）→ 即可发布。
