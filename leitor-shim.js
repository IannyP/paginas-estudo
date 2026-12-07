/* Faz o painel (content.js) rodar numa página normal: guarda em localStorage e pede a transcrição à extensão (se instalada). */
(() => {
  const P = 'bib:'; let ext = null;
  const store = { get(k, cb) { let v; try { v = JSON.parse(localStorage.getItem(P + k)); } catch (e) {} cb({ [k]: v === null ? undefined : v }); }, set(o) { try { for (const k in o) localStorage.setItem(P + k, JSON.stringify(o[k])); } catch (e) {} } };
  const esp = {};
  addEventListener('message', e => {
    if (e.source !== window || !e.data || !e.data.bibRes) return; const d = e.data;
    if (d.bibRes === 'ping') ext = true;
    if (d.bibRes === 'buscaTx') { if (d.cues && d.cues.length) store.set({ ['tx:' + d.v]: d.cues }); if (esp[d.v]) { esp[d.v](); delete esp[d.v]; } }
  });
  postMessage({ bibReq: 'ping' }, '*');
  const rt = { sendMessage(m, cb) {
    cb = cb || (() => {});
    if (!m || m.a !== 'buscaTx') { cb(); return; }
    const t0 = Date.now();
    const go = () => { if (!ext) { cb(); return; } let fim = false; const ok = () => { if (!fim) { fim = true; cb(); } }; esp[m.v] = ok; postMessage({ bibReq: 'buscaTx', v: m.v }, '*'); setTimeout(ok, 70000); };
    if (ext) go(); else setTimeout(() => { postMessage({ bibReq: 'ping' }, '*'); setTimeout(go, 600); }, 900);
  } };
  try { window.chrome = window.chrome || {}; Object.defineProperty(window.chrome, 'storage', { value: { local: store }, configurable: true }); Object.defineProperty(window.chrome, 'runtime', { value: rt, configurable: true }); } catch (e) { window.chrome = { storage: { local: store }, runtime: rt }; }
})();
