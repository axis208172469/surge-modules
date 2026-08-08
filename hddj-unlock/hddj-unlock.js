// hddj-unlock.js — Surge http-response 脚本
// 目标：hddj.tv /pay/api/entitlement 与 /pay/api/wallet
// 原理：hddj.tv 前端付费锁仅由这两个 API 的返回状态驱动（服务端对视频流本身无鉴权，
//       /play/{id}/{ep}.m3u8 裸请求即 200）。把响应注入 VIP + 全剧已购态，播放器即直接加载付费集。
// 2026-08-08 基于 ECC js-reverse-mcp 实测还原的协议编写。

function main() {
  if (!$response || !$response.body) {
    $done({});
    return;
  }
  try {
    var obj = JSON.parse($response.body);
    if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
      $done({});
      return;
    }
    var d = obj.data;

    // 核心解锁：VIP + 全剧已购（前端 pay.js hydrate 用这两个字段放行付费集）
    d.vip = true;
    d.ownedAll = true;
    d.live = true;

    // entitlement 的 ownedEps 若存在，保持原样（避免破坏前端对列表的遍历逻辑）
    // wallet 的 balance 仅作显示增强（服务端扣费不受此影响，反正 entitlement 已全解锁）
    if (typeof d.balance !== 'undefined') {
      d.balance = '999999';
    }
    if (typeof d.groupName !== 'undefined') {
      d.groupName = '至尊会员';
    }

    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    $done({});
  }
}

main();
