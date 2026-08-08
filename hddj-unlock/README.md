# 黄豆短剧 hddj.tv 付费解锁 — Surge 模块

基于 2026-08-08 ECC js-reverse-mcp 逆向成果编写。

## 原理
- 站点付费锁是**纯前端 UI**：播放页/详情页由 `pay.js` 调 `GET /pay/api/entitlement?resource={id}` 判断付费状态并解锁集数按钮；
- 服务端对视频流**无任何鉴权**：`/play/{id}/{ep}.m3u8` 裸 curl（无 cookie）即返回完整播放列表，分片与 AES-128 key 均可直连下载；
- 因此只需把 entitlement/wallet 响应改为 VIP + 全剧已购，网页播放器即可直接播放付费集。

## 远程安装（推荐）
Surge → 设置 → 模块 → 从 URL 安装：

```
https://raw.githubusercontent.com/ckldy/surge-modules/main/hddj-unlock/hddj-unlock.sgmodule
```

## 前置要求
- 模块含 `[MITM] hostname = hddj.tv, *.hddj.tv`，安装后自动加入 MITM 列表；
- 需在 Surge → 设置 → MITM 中**信任根证书**（并完成 iOS 证书信任设置：设置 → 通用 → 关于本机 → 证书信任设置），否则 https 无法解密、脚本不生效。

## 本地安装
1. 把 `hddj-unlock.sgmodule` 与 `hddj-unlock.js` 放入同一目录；
2. 把模块里 `script-path` 改为本地绝对路径（或保持 GitHub URL 亦可）；
3. Surge → 设置 → 模块 → 安装本地模块。

## 验证
- 打开 https://hddj.tv 任意短剧 → 点付费集 → 应直接开始播放（无需金币/登录）；
- Surge → 最近请求 应看到 `/pay/api/entitlement` 200 且响应 body 为 `"vip":true,"ownedAll":true`。

## 已知限制
- 只解锁网页端 UI 与播放；服务端账号体系（JWT）不受影响，无需登录；
- 站点若换主域名（同套源码），复制模块里 Script 行并替换域名即可；
- 备用直链方案（任意下载器）：`curl -s https://hddj.tv/play/{mediaId}/{ep}.m3u8` 拿到全部分片 URL + `enc.key`，AES-128-CBC(IV=0) 解密后拼接为 mp4。
