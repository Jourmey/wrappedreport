/* GitHub Pages 静态演示：没有后端服务时，用前端 mock 接管 /api/v1/* 请求（明叔团队示例数据） */
(function () {
  var origFetch = window.fetch.bind(window);
  var CLAIM_KEY = 'pet_demo_claims_v1';
  var DEFAULT_CLAIMED = ['demo', 'chenmu', 'zhouyuan', 'suqing', 'xiaran', 'guxing', 'tangtang'];
  var API_RE = /\/api\/v1(\/.*)?$/;

  function buildDefaultClaims() {
    var D = window.PET_DATA || { members: [] };
    var byId = {};
    D.members.forEach(function (m) { byId[m.id] = m; });
    var base = Date.parse('2026-12-20T10:00:00+08:00');
    return DEFAULT_CLAIMED.map(function (id, i) {
      var m = byId[id];
      if (!m) return null;
      var p = m.pet || {};
      return {
        memberId: m.id, petKind: p.kind, petName: p.name,
        tier: p.tier == null ? 3 : p.tier, stars: p.stars || 2,
        claimedAt: base + i * 3600000,
      };
    }).filter(Boolean);
  }
  function loadClaims() {
    try {
      var raw = localStorage.getItem(CLAIM_KEY);
      if (raw) {
        var a = JSON.parse(raw);
        if (Array.isArray(a)) return a;
      }
    } catch (e) { /* noop */ }
    return buildDefaultClaims();
  }
  function saveClaims(list) {
    try { localStorage.setItem(CLAIM_KEY, JSON.stringify(list)); } catch (e) { /* noop */ }
  }
  function json(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var m = url.match(API_RE);
    if (!m) return origFetch(input, init);
    var path = m[1] || '';
    var method = String((init && init.method) || 'GET').toUpperCase();
    var D = window.PET_DATA || { members: [] };

    if (path === '/report' && method === 'GET') return Promise.resolve(json(D));
    if (path === '/auth/sso/config' && method === 'GET') return Promise.resolve(json({ enabled: false }));
    if (path === '/healthz') return Promise.resolve(json({ status: 'ok' }));
    if (path === '/claims' && method === 'GET') {
      var list = loadClaims();
      return Promise.resolve(json({ count: list.length, teamSize: D.members.length, claims: list }));
    }
    if (path === '/claims' && method === 'POST') {
      var body = {};
      try { body = JSON.parse((init && init.body) || '{}'); } catch (e) { /* noop */ }
      var list2 = loadClaims();
      var found = list2.filter(function (c) { return c.memberId === body.memberId; })[0];
      if (found) return Promise.resolve(json({ claim: found, created: false }));
      var mem = D.members.filter(function (x) { return x.id === body.memberId; })[0];
      if (!mem) return Promise.resolve(json({ error: 'member not found' }, 404));
      var p = mem.pet || {};
      var claim = {
        memberId: mem.id, petKind: p.kind, petName: p.name,
        tier: p.tier == null ? 3 : p.tier, stars: p.stars || 2,
        claimedAt: Date.now(),
      };
      list2.push(claim);
      saveClaims(list2);
      return Promise.resolve(json({ claim: claim, created: true }));
    }
    var cm = path.match(/^\/claims\/([^/]+)$/);
    if (cm && method === 'GET') {
      var id = decodeURIComponent(cm[1]);
      var hit = loadClaims().filter(function (c) { return c.memberId === id; })[0];
      return Promise.resolve(hit ? json({ claim: hit }) : json({ error: 'not found' }, 404));
    }
    return origFetch(input, init);
  };
})();
