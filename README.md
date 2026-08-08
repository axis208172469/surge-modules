# Surge Modules

Surge for iOS 模块集合。

## 模块列表

### hddj-unlock — 黄豆短剧 hddj.tv 付费解锁

解锁 hddj.tv 网页端付费锁（改写 `/pay/api/entitlement` 与 `/pay/api/wallet` 响应，注入 VIP + 全剧已购）。

- 安装（Surge → 设置 → 模块 → 从 URL 安装）：
  `https://raw.githubusercontent.com/ckldy/surge-modules/main/hddj-unlock/hddj-unlock.sgmodule`
- 详见 [hddj-unlock/README.md](hddj-unlock/README.md)

> 说明：基于 2026-08-08 ECC js-reverse-mcp 逆向还原的 hddj.tv 协议编写。站点服务端对视频流本身无鉴权（`/play/{id}/{ep}.m3u8` 裸请求即返回完整 AES-128 HLS 播放列表），付费保护仅存在于前端 UI，本模块通过响应改写让播放器直接放行付费集。
