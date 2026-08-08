# 黄豆短剧 hddj.tv 付费解锁 — Surge 模块

基于 2026-08-08 ECC js-reverse-mcp 逆向成果编写。

## ⚠️ 重要限制（2026-08-08 实测修正）

**付费集（`data-ep-free="0"`，金币集 dm-ep-coin / VIP 集 dm-ep-vip）的 m3u8 端点有服务端鉴权**：
非已购/VIP 用户请求 `/play/{id}/{ep}.m3u8` 一律返回 **404**（带任意 cookie、Referer 均无效）。
前端解锁（本模块）只能让播放器发起请求，**无法绕过服务端权益校验**。

→ 本模块实际效果：解锁**免费集**播放（SSR 锁误判时）、移除锁 UI 展示；**无法解锁付费集**，付费集需真实金币/VIP。

## 原理
- 站点付费锁是**纯前端 UI**：播放页/详情页由 `pay.js` 调 `GET /pay/api/entitlement?resource={id}` 判断付费状态并解锁集数按钮；
- 免费集 m3u8 无鉴权（裸 curl 200，AES-128 HLS 分片与 key 可直连下载）；付费集 m3u8 服务端 404 鉴权。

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
- 打开 https://hddj.tv 任意短剧 → 点免费集 → 正常播放；付费集仍显示锁/无法播放（服务端 404，属正常）。

## 已知限制
- 付费集（金币/VIP）无法解锁：服务端 m3u8 鉴权（DB 权益判定），JWT 不可伪造（HS384 全局密钥）、权益不在 token 中；
- 只解锁免费集 UI 与老播放页已购态展示；服务端账号体系（JWT）不受影响；
- 站点若换主域名（同套源码），复制模块里 Script 行并替换域名即可。
