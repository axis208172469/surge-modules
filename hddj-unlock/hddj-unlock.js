// hddj-unlock.js — Surge http-response 脚本
// 目标：hddj.tv
//   1. /pay/api/entitlement 与 /pay/api/wallet（JSON）：注入 VIP + 全剧已购态
//   2. 播放页 HTML（/watch/ /watch/details/ /series/details/）：
//      a. 付费集 data-ep-src 改写为 lzlukvca hls 源（服务端不鉴权，同 id 同内容）
//      b. data-ep-free="0"→"1" 并移除锁 class
// 原理：hddj.tv 前端付费锁由 API 返回状态 / SSR 渲染的 data-ep-free 驱动；
//       hddj.tv 自身 /play/{id}/{ep}.m3u8 对付费集服务端 404（JWT+DB 权益鉴权，无法绕过），
//       但同一部剧（相同 mediaId / 相同 CloudFront CDN 内容）在 lzlukvca.cc 的
//       /api/drama/hls/{id}/{ep}/play.m3u8?line=free 端点不鉴权、CORS 全开（Access-Control-Allow-Origin: *），
//       因此把付费集 m3u8 源改写为该端点即可在 hddj.tv 播放器内直接播放付费集。
// 2026-08-08 基于 ECC js-reverse-mcp 实测还原（付费集 404 → lzlukvca hls 200 链路已验证）。

// lzlukvca hls 线路（已验证 psfxhhox.top；如需切换线路改这里即可）
var LZ_HLS_LINES = [
  'https://psfxhhox.top',   // 已验证：付费集 m3u8 200 + CORS 全开
  'https://sxqirtho.top',
  'https://qicuknlj.top',
  'https://lzlukvca.cc',
  'https://hvthtcpa.top',
];
var LZ_HLS_BASE = LZ_HLS_LINES[0];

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

      // ① 付费集（data-ep-free="0"）的 m3u8 源改写为 lzlukvca hls 端点
      //    模式：data-ep-src="/play/{id}/{ep}.m3u8"（仅处理付费集 button 内的）
      //    用两步正则：先按免费状态切分不现实，直接对 data-ep-free="0" 所在元素整体匹配
      //    button 内属性顺序：data-ep="N" ... data-ep-src="/play/ID/EP.m3u8" ... data-ep-free="0"
      out = out.replace(
        /(<button[^>]*?data-ep-src="\/play\/([0-9a-f]+)\/(\d+)\.m3u8"[^>]*?data-ep-free="0"[^>]*>)/g,
        function (whole, tag, id, ep) {
          var newSrc = LZ_HLS_BASE + '/api/drama/hls/' + id + '/' + ep + '/play.m3u8?line=free';
          var newTag = tag.replace(
            /data-ep-src="\/play\/([0-9a-f]+)\/(\d+)\.m3u8"/,
            'data-ep-src="' + newSrc + '"'
          );
          return newTag;
        }
      );
      // 若上面因属性顺序差异未命中（data-ep-free 在 data-ep-src 之前），用宽松版再补一遍
      out = out.replace(
        /(data-ep-src="\/play\/([0-9a-f]+)\/(\d+)\.m3u8")([^>]*?data-ep-free="0")/g,
        function (whole, srcAttr, id, ep, rest) {
          var newSrc = LZ_HLS_BASE + '/api/drama/hls/' + id + '/' + ep + '/play.m3u8?line=free';
          return 'data-ep-src="' + newSrc + '"' + rest;
        }
      );

      // ② 付费集标记：SSR 渲染 data-ep-free="0" → 播放器（videoPlayer.js）直接拒绝加载
      out = out.replace(/data-ep-free="0"/g, 'data-ep-free="1"');
      // ③ 移除锁 class：is-locked / dm-ep-vip / dm-ep-coin / dm-ep-points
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
