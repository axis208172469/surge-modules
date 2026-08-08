// hddj-unlock.js — Surge http-response 脚本
// 目标：hddj.tv
//   1. /pay/api/entitlement 与 /pay/api/wallet（JSON）：注入 VIP + 全剧已购态
//   2. 播放页 HTML（/watch/ /watch/details/ /series/details/）：data-ep-free="0"→"1" 并移除锁 class
// 原理：hddj.tv 前端付费锁由 API 返回状态 / SSR 渲染的 data-ep-free 驱动（服务端对视频流本身无鉴权，
//       /play/{id}/{ep}.m3u8 裸请求即 200，分片与 AES-128 key 均可直连下载）。
// 2026-08-08 基于 ECC js-reverse-mcp 实测还原的协议编写。

function main() {
  if (!$response || !$response.body) {
    $done({});
    return;
  }

  var url = ($request && $request.url) || "";
  var isApi = /\/pay\/api\/(entitlement|wallet)/.test(url);
  var isPage = /\/watch\//.test(url) || /\/series\/details\//.test(url);

  try {
    if (isApi) {
      // ---------- JSON API 改写 ----------
      var obj = JSON.parse($response.body);
      if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
        $done({});
        return;
      }
      var d = obj.data;
      // 核心解锁：VIP + 全剧已购（前端 pay.js hydrateEntitlement 用 ownedAll/vip 放行付费集）
      d.vip = true;
      d.ownedAll = true;
      d.live = true;
      // entitlement 的 ownedEps 保持原样；wallet 的 balance/groupName 仅显示增强
      if (typeof d.balance !== 'undefined') {
        d.balance = '999999';
      }
      if (typeof d.groupName !== 'undefined') {
        d.groupName = '至尊会员';
      }
      $done({ body: JSON.stringify(obj) });
      return;
    }

    if (isPage) {
      // ---------- 播放页 HTML 改写 ----------
      var html = $response.body;
      var out = html;
      // 付费集标记：SSR 渲染 data-ep-free="0" → 播放器（videoPlayer.js）直接拒绝加载
      out = out.replace(/data-ep-free="0"/g, 'data-ep-free="1"');
      // 移除锁 class：is-locked / dm-ep-vip / dm-ep-coin / dm-ep-points
      out = out.replace(/\bis-locked\b/g, '');
      out = out.replace(/\bdm-ep-vip\b/g, '');
      out = out.replace(/\bdm-ep-coin\b/g, '');
      out = out.replace(/\bdm-ep-points\b/g, '');
      if (out !== html) {
        $done({ body: out });
      } else {
        $done({});
      }
      return;
    }

    $done({});
  } catch (e) {
    $done({});
  }
}

main();
