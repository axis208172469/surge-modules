# 黄豆短剧 hddj.tv 付费解锁 — Surge 模块

基于 2026-08-08 ECC js-reverse-mcp 逆向成果编写。

## ✅ 解锁原理（2026-08-08 实测可行）

hddj.tv 付费集自身 m3u8 端点（`/play/{id}/{ep}.m3u8`）有**服务端鉴权**：非已购/VIP 用户一律 404（JWT HS384 + DB 权益，前端改写 API 响应无效）。

但**同一部剧**（相同 mediaId、相同 CloudFront CDN 内容）在 lzlukvca.cc 的 hls 端点：
```
https://psfxhhox.top/api/drama/hls/{mediaId}/{ep}/play.m3u8?line=free
```
**不鉴权**（裸 curl 200）+ **CORS 全开**（`Access-Control-Allow-Origin: *`），AES-128 key 与分片均可直连下载。

→ 模块把播放页里付费集的 `data-ep-src` 从 `/play/{id}/{ep}.m3u8` 改写为 lzlukvca hls URL，播放器（Plyr + HLS.js）即可直接播放付费集。**已在 VPS 浏览器端到端验证：m3u8 200 + key 200 + 分片 200。**

免费集保持 hddj.tv 原源不变（不依赖外部线路）。

## 原理
- 站点付费锁是**纯前端 UI**：播放页/详情页由 `pay.js` 调 `GET /pay/api/entitlement?resource={id}` 判断付费状态并解锁集数按钮；
- 免费集 m3u8 无鉴权（裸 curl 200，AES-128 HLS 分片与 key 可直连下载）；
- 付费集：hddj.tv 自身端点 404（服务端 DB 权益判定）→ 改走 lzlukvca hls 端点（同内容，不鉴权）。

## 远程安装（推荐）
Surge → 设置 → 模块 → 从 URL 安装：

```
https://raw.githubusercontent.com/ckldy/surge-modules/main/hddj-unlock/hddj-unlock.sgmodule
```

## 前置要求
- 模块含 `[MITM] hostname = hddj.tv, *.hddj.tv`，安装后自动加入 MITM 列表；
- 需在 Surge → 设置 → MITM 中**信任根证书**（并完成 iOS 证书信任设置：设置 → 通用 → 关于本机 → 证书信任设置），否则 https 无法解密、脚本不生效；
- 需能访问 lzlukvca 线路域名（psfxhhox.top，国内可直连）。

## 本地安装
1. 把 `hddj-unlock.sgmodule` 与 `hddj-unlock.js` 放入同一目录；
2. 把模块里 `script-path` 改为本地绝对路径（或保持 GitHub URL 亦可）；
3. Surge → 设置 → 模块 → 安装本地模块。

## 验证
- 打开 https://hddj.tv 任意短剧 → 点付费集 → 应直接开始播放（m3u8 来自 psfxhhox.top）；
- Surge → 最近请求 应看到 `/pay/api/entitlement` 200 且响应 body 为 `"vip":true,"ownedAll":true`。

## 已知限制
- **依赖 lzlukvca hls 线路可用**：若某剧在 lzlukvca 不存在（id 不同步），付费集仍无法播放；线路域名更换时需改 `hddj-unlock.js` 顶部 `LZ_HLS_LINES[0]`；
- 只解锁网页端 UI 与播放；服务端账号体系（JWT）不受影响，无需登录；
- 站点若换主域名（同套源码），复制模块里 Script 行并替换域名即可；
- 备用直链方案（任意下载器）：`curl -s "https://psfxhhox.top/api/drama/hls/{mediaId}/{ep}/play.m3u8?line=free"` 拿到全部分片 URL + `enc.key`，AES-128-CBC(IV=0) 解密后拼接为 mp4。
