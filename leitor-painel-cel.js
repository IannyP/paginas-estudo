/* Biblioteca de Aulas - Ler junto no YouTube
   Painel ao lado do vídeo: transcrição que acompanha o vídeo palavra por palavra,
   highlights (6 cores, etiquetas, comentário) e anotações por vídeo.
   Tudo fica salvo só neste navegador (chrome.storage.local). Nada é enviado para fora. */
(() => {
  if (window.__bibYT) return; window.__bibYT = true;
  const COR = { y: '#fde68a', g: '#bbf7d0', b: '#bfdbfe', p: '#fbcfe8', o: '#fed7aa', v: '#ddd6fe' };
  const NOME = { y: 'Amarelo', g: 'Verde', b: 'Azul', p: 'Rosa', o: 'Laranja', v: 'Roxo' };
  const J = window.__BIB_J || null;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) { if (n === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (n === 'style') e.style.cssText = v; else e.setAttribute(n, v); } k.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); }); return e; };
  const store = { get: (k) => new Promise(r => { try { chrome.storage.local.get(k, o => r(o[k])); } catch (e) { r(undefined); } }), set: (k, v) => { try { chrome.storage.local.set({ [k]: v }); } catch (e) {} } };
  const getKey = async () => { let k = await store.get('akey'); if (k) return k; try { k = localStorage.getItem('bibyt-akey'); } catch (e) {} if (k) { store.set('akey', k); return k; } return ''; };
  const setKey = v => { store.set('akey', v); try { localStorage.setItem('bibyt-akey', v); } catch (e) {} };
  const delKey = () => { store.set('akey', ''); try { localStorage.removeItem('bibyt-akey'); } catch (e) {} };
  const vid = () => J ? J.id : (new URLSearchParams(location.search).get('v') || '');
  const tf = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const ICS = { book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', paste: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V4h6v1M9 11h6M9 15h6"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>', vol: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', turtle: '<path d="M3 15c1-6 12-8 15-2l3 2z"/><path d="M7 19h2M15 19h2"/>', cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17 18z"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', swap: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>', win: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
  const ic = n => { const w = document.createElement('span'); w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICS[n] || '') + '</svg>'; return w.firstChild; };
  const setI = (b, n) => b.replaceChildren(ic(n));
  const llm = async (key, system, user, max, fast) => {
    if (!/^sk-ant-/.test(key)) {
      let r = null;
      for (let t = 0; t < 6; t++) {
        r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash'][t % 3] + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: system ? { parts: [{ text: system }] } : undefined, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: Math.max(max, 8000) } }) });
        if (r.status !== 429 && r.status !== 503 && r.status !== 500) break; await new Promise(x => setTimeout(x, r.status === 429 ? 15000 * (t + 1) : 2000));
      }
      if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) {} if (r.status === 400 && /API key/i.test(m)) m = 'o Google recusou a chave (confira no botão de chave; ela continua salva)'; if (r.status === 429) m = 'limite gratuito do Gemini atingido; tente de novo em alguns minutos'; throw new Error('Erro ' + r.status + (m ? ': ' + m : '')); }
      const j = await r.json(); return ((j.candidates || [])[0]?.content?.parts || []).map(x => x.text || '').join('').trim();
    }
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: fast ? 'claude-haiku-5-5' : 'claude-sonnet-5-5', max_tokens: max, system: system || undefined, messages: [{ role: 'user', content: user }] }) });
    if (r.status === 401) throw new Error('A Anthropic recusou a chave (confira no botão de chave; ela continua salva).');
    if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) {} if (/credit balance/i.test(m)) m = 'sua conta de API está sem crédito (adicione em console.anthropic.com > Plans & Billing)'; throw new Error('Erro ' + r.status + (m ? ': ' + m : '')); }
    const j = await r.json(); return (j.content || []).map(x => x.text || '').join('').trim();
  };
  const mdHtml = t => {
    const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inl = x => esc(x).replace(/`([^`]+)`/g, '<code style="background:#efeaff;padding:0 4px;border-radius:4px">$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
    const out = []; let lst = null;
    const fecha = () => { if (lst) { out.push('</' + lst + '>'); lst = null; } };
    for (const raw of String(t).split('\n')) {
      const l = raw.trimEnd(); let m;
      if (!l.trim()) { fecha(); continue; }
      if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { fecha(); out.push('<div style="font-weight:700;margin:8px 0 2px">' + inl(m[1]) + '</div>'); }
      else if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { if (lst !== 'ul') { fecha(); out.push('<ul style="margin:4px 0 4px 18px;padding:0">'); lst = 'ul'; } out.push('<li>' + inl(m[1]) + '</li>'); }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) { if (lst !== 'ol') { fecha(); out.push('<ol style="margin:4px 0 4px 20px;padding:0">'); lst = 'ol'; } out.push('<li>' + inl(m[1]) + '</li>'); }
      else if (/^\s*\|?[-: |]+\|?\s*$/.test(l) && l.includes('-')) { /* linha separadora de tabela */ }
      else { fecha(); out.push('<p style="margin:4px 0">' + inl(l.replace(/^\s*\|\s*|\s*\|\s*$/g, '').replace(/\s*\|\s*/g, ' · ')) + '</p>'); }
    }
    fecha(); return out.join('');
  };
  const llmStream = async (key, system, user, max, fast, onText) => {
    if (/^sk-ant-/.test(key)) { const t = await llm(key, system, user, max, fast); onText(t); return t; }
    const MODS = ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash'], urlM = m => 'https://generativelanguage.googleapis.com/v1beta/models/' + m + ':streamGenerateContent?alt=sse';
    let url = urlM(MODS[0]);
    const mk = th => JSON.stringify({ systemInstruction: system ? { parts: [{ text: system }] } : undefined, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: Object.assign({ maxOutputTokens: Math.max(max, 4000) }, th ? { thinkingConfig: { thinkingBudget: 0 } } : {}) });
    let r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: mk(true) });
    if (r.status === 400) r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: mk(false) });
    for (let i = 0; i < 6 && (r.status === 503 || r.status === 500 || r.status === 429); i++) { await new Promise(x => setTimeout(x, 1500)); url = urlM(MODS[(i + 1) % MODS.length]); r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: mk(true) }); if (r.status === 400) r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: mk(false) }); }
    if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) {} if (r.status === 429) m = 'limite gratuito do Gemini atingido; tente de novo em alguns minutos'; throw new Error('Erro ' + r.status + (m ? ': ' + m : '')); }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', acc = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      let k; while ((k = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, k).trim(); buf = buf.slice(k + 1); if (!ln.startsWith('data:')) continue; try { const j = JSON.parse(ln.slice(5)); const tx = ((j.candidates || [])[0]?.content?.parts || []).map(x => x.text || '').join(''); if (tx) { acc += tx; onText(acc); } } catch (e) {} }
    }
    return acc;
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const video = () => J ? J.fake : ($('video.html5-main-video') || $('video'));
  const TOP = () => J ? J.top() : 56;

  /* ---------- transcrição ---------- */
  const DIAG = [];
  async function viaInner() {
    const html = await (await fetch('https://www.youtube.com/watch?v=' + vid(), { credentials: 'include' })).text();
    const m = html.match(/"getTranscriptEndpoint":\{"params":"([^"]+)"/);
    if (!m) { DIAG.push('a página do vídeo não trouxe o endereço da transcrição (' + html.length + ' bytes)'); return null; }
    let pr = m[1].replace(/\\u003d/g, '=').replace(/\\u0026/g, '&'); try { pr = decodeURIComponent(pr); } catch (e) {}
    const cv = (html.match(/"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"/) || [])[1] || '2.20250101.00.00';
    const key = (html.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1];
    const r = await fetch('https://www.youtube.com/youtubei/v1/get_transcript?prettyPrint=false' + (key ? '&key=' + key : ''), { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: cv, hl: 'pt', gl: 'BR' } }, params: pr }) });
    if (!r.ok) { DIAG.push('get_transcript respondeu ' + r.status); return null; }
    const j = await r.json(); const out = [];
    (function walk(o) { if (!o || typeof o !== 'object') return; if (o.transcriptSegmentRenderer) { const g = o.transcriptSegmentRenderer; const s = ((g.snippet && g.snippet.runs) || []).map(x => x.text || '').join('').replace(/\s+/g, ' ').trim(); if (s) out.push({ t: (+g.startMs || 0) / 1000, s }); return; } for (const k in o) walk(o[k]); })(j);
    if (!out.length) DIAG.push('get_transcript veio sem trechos');
    return out.length ? out : null;
  }
  async function viaJson() {
    const html = await (await fetch(J ? 'https://www.youtube.com/watch?v=' + J.id : location.href, { credentials: 'include' })).text();
    const m = html.match(/"captionTracks":(\[.*?\])(?:,"audioTracks"|,"translationLanguages"|,"defaultAudioTrackIndex")/);
    if (!m) return null;
    const tr = JSON.parse(m[1]);
    const t = tr.find(x => /^pt/i.test(x.languageCode) && x.kind !== 'asr') || tr.find(x => /^pt/i.test(x.languageCode)) || tr.find(x => x.kind !== 'asr') || tr[0];
    if (!t) return null;
    const r = await fetch(t.baseUrl + '&fmt=json3', { credentials: 'include' }); const txt = await r.text(); if (!txt) return null;
    const j = JSON.parse(txt); const out = [];
    (j.events || []).forEach(e => { if (!e.segs) return; const s = e.segs.map(x => x.utf8 || '').join('').replace(/\s*\n\s*/g, ' ').trim(); if (s) out.push({ t: (e.tStartMs || 0) / 1000, s }); });
    return out.length ? out : null;
  }
  async function viaDom() {
    if (J) return null;
    const SEG = 'ytd-transcript-segment-renderer, transcript-segment-view-model';
    const abre = () => { const b = $('ytd-video-description-transcript-section-renderer button') || [...document.querySelectorAll('button')].find(x => /transcri/i.test((x.getAttribute('aria-label') || '') + ' ' + x.textContent)); if (b) { b.click(); return true; } return false; };
    const painel = () => document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
    if (!document.querySelector(SEG)) {
      if (!abre()) { const mais = $('#description-inline-expander #expand, tp-yt-paper-button#expand, #expand'); if (mais) mais.click(); await wait(700); abre(); }
      await wait(500);
      if (!document.querySelector(SEG)) { const pn = painel(); if (pn) pn.setAttribute('visibility', 'ENGAGEMENT_PANEL_VISIBILITY_EXPANDED'); }
    }
    for (let i = 0; i < 30 && !document.querySelector(SEG); i++) await wait(300);
    const nos = [...document.querySelectorAll(SEG)]; if (!nos.length) return null;
    const out = nos.map(n => {
      const te = n.querySelector('.segment-timestamp, [class*="Timestamp"]'); const ts = ((te && te.textContent) || '').trim();
      const xe = n.querySelector('.segment-text, [class*="SegmentText"], span[role="text"], .yt-core-attributed-string');
      let s = ((xe && xe.textContent) || '').replace(/\s+/g, ' ').trim();
      if (!s) s = n.textContent.replace(ts, '').replace(/\s+/g, ' ').trim();
      const m = ts.match(/(\d+(?::\d+){1,2})/); if (!m) return null; const p = m[1].split(':').map(Number);
      return { t: p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1], s };
    }).filter(x => x && x.s);
    return out.length ? out : null;
  }
  async function carregaCues() {
    if (window.__BIB_TEST_CUES) return window.__BIB_TEST_CUES;
    const salvo = await store.get('tx:' + vid()); if (salvo && salvo.length) return salvo;
    try { const r = await fetch('https://iannyp.github.io/paginas-estudo/originais/' + vid() + '.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { store.set('tx:' + vid(), j); return j; } } } catch (e) {}
    let c = null; try { c = await viaInner(); } catch (e) { DIAG.push('rota 1: ' + e.message); } if (!c) { try { c = await viaJson(); } catch (e) { DIAG.push('rota 2: ' + e.message); } } if (!c) { try { c = await viaDom(); } catch (e) {} }
    if (c) store.set('tx:' + vid(), c); return c;
  }
  const ehPT = c => { try { const t = ' ' + c.slice(0, 60).map(x => x.s).join(' ').toLowerCase() + ' '; const n = w => (t.match(new RegExp(' ' + w + ' ', 'g')) || []).length; return n('que') + n('não') + n('de') + n('uma') + n('para') + n('então') > n('the') + n('and') + n('that') + n('is') + n('of') + n('to'); } catch (e) { return false; } };
  const idiomaVoz = () => (VER === 'pt' || (CUES.orig && ehPT(CUES.orig))) ? 'pt' : 'en';
  const doTexto = txt => { const out = []; txt.split('\n').forEach(l => { const m = l.trim().match(/^\[?\*{0,2}\[?(\d+(?::\d+){1,2})\]?\*{0,2}\]?\s*(.+)$/); if (!m) return; const p = m[1].split(':').map(Number); out.push({ t: p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1], s: m[2].replace(/\*\*/g, '') }); }); return out; };

  const refina = (pt, og) => { try { og = og.slice().sort((a, b) => a.t - b.t); pt = pt.slice().sort((a, b) => a.t - b.t); const out = []; pt.forEach((c, i) => { const t0 = c.t, t1 = pt[i + 1] ? pt[i + 1].t : (og.length ? og[og.length - 1].t + 4 : t0 + 60); const w = og.filter(x => x.t >= t0 && x.t < t1); const sents = c.s.split(/(?<=[.!?…])\s+/).filter(Boolean); if (w.length < 2 || sents.length < 2) { out.push(c); return; } const tot = w.reduce((a, x) => a + x.s.length + 1, 0); let acc = 0; const anc = w.map(x => { const f = acc / tot; acc += x.s.length + 1; return [f, x.t]; }); anc.push([1, t1]); const tf = f => { for (let k = 0; k < anc.length - 1; k++) if (f <= anc[k + 1][0]) { const [f0, a0] = anc[k], [f1, a1] = anc[k + 1]; return f1 === f0 ? a0 : a0 + (a1 - a0) * (f - f0) / (f1 - f0); } return t1; }; const L = sents.reduce((a, x) => a + x.length + 1, 0); let ac = 0; sents.forEach(x => { out.push({ t: Math.max(t0, Math.round(tf(ac / L) * 10) / 10), s: x }); ac += x.length + 1; }); }); return out; } catch (e) { return pt; } };
  const trSepara = txt => { const L = txt.replace(/\r/g, '').split('\n'); const iP = L.findIndex(l => /transcri[çc][aã]o traduzida/i.test(l)); const iO = L.findIndex((l, i) => i > iP && /^\s*#{1,6}\s*\**\s*(transcri[çc][aã]o original|texto original|original)\b/i.test(l)); let pt, og = []; if (iP >= 0) { pt = doTexto(L.slice(iP + 1, iO > 0 ? iO : undefined).join('\n')); if (iO > 0) og = doTexto(L.slice(iO + 1).join('\n')); } else pt = doTexto(L.join('\n')); return { pt, og }; };
  if (!J && /[?&]bibauto=1/.test(location.search)) { (async () => { await wait(2500); let c = null; try { c = await carregaCues(); } catch (e) {} try { chrome.runtime.sendMessage({ a: 'txPronto', v: vid(), ok: !!c }); } catch (e) {} })(); return; }
  /* ---------- painel ---------- */
  let META = { titulo: '', autor: '', tags: '', tarefas: [] }; let VOZ = false, SYNC = true, vozIv = 0, vozSpc = 0.075, vozMuted = null, VEL = 1, vozI = 0, vozFala = () => {}, vozPara = () => {}, vozBtn = null; let VER = 'orig'; const CUES = { orig: null, pt: null }; let P = null, W = [], paras = [], HL = [], NOTA = '', atual = '', iv = 0, solto = 0, aw = -1, tagsSel = '';
  const css = `#bibyt{position:fixed;top:56px;right:0;bottom:0;width:var(--pw,min(480px,44vw));z-index:2147483000;background:#fff;color:#2b2150;font:14px/1.5 Roboto,Arial,sans-serif;border-left:1px solid #d9d2f5;box-shadow:-4px 0 18px rgba(60,40,140,.15);display:flex;flex-direction:column}
#bibyt *{box-sizing:border-box}#bibyt .h{flex-wrap:wrap;display:flex;gap:8px;align-items:center;padding:8px 12px;border-bottom:1px solid #eee;font-weight:700}
#bibyt .h{gap:5px!important;padding:6px 8px!important}#bibyt .h button{padding:3px 8px!important}#bibyt .h select{max-width:96px!important}#bibyt .ask svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}
#bibyt .h svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}#bibyt .h button{display:inline-flex!important;align-items:center;justify-content:center;min-width:30px;height:28px}#bibyt .h span svg{display:inline-block;vertical-align:middle}
#bibyt .h span{flex:0 0 auto!important;margin-right:2px}#bibyt .h span small{display:none}
@media (max-width:700px){#bibyt .h{gap:8px!important;padding:8px!important}#bibyt .h button{min-width:44px!important;height:44px!important;font-size:15px!important;padding:3px 10px!important}#bibyt .h svg{width:22px!important;height:22px!important}#bibyt .h select{max-width:130px!important;height:44px;font-size:15px}#bibyt .rd,#bibyt .rd p{font-size:17px!important;line-height:1.6!important}#bibyt .ask textarea{font-size:16px!important}}
#bibyt .h span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bibyt button{cursor:pointer;border:1px solid #cfc6f3;background:#fff;color:#5b3fd1;border-radius:14px;padding:3px 10px;font:600 12px Roboto,Arial,sans-serif}
#bibyt button.on,#bibyt button[data-on="1"]{background:#7c5cff;color:#fff;border-color:#7c5cff}
#bibyt .rd{flex:1;min-height:80px;overflow:auto;padding:10px 14px}
#bibyt .rd p{margin:0 0 12px;padding:4px 6px;border-radius:8px}#bibyt .rd p.on{background:#f1ecff}
#bibyt .ts{margin-right:6px;font-size:11px;padding:1px 7px}
#bibyt .w{cursor:pointer;border-radius:3px}#bibyt .w.ow{background:#7c5cff;color:#fff}
#bibyt .w.hl{background:var(--hc)}#bibyt .w.hl.ow{background:#7c5cff}
#bibyt .low{flex:1;min-height:120px;display:flex;border-top:1px solid #eee;overflow:hidden}#bibyt .rl{display:flex;flex-direction:column;gap:2px;padding:6px 4px;border-right:1px solid #eee;background:#faf8ff;overflow:auto}#bibyt .rl button{display:flex;flex-direction:column;align-items:center;gap:1px;border:0;border-radius:10px;background:transparent;color:#6e6592;font:600 10px Roboto,Arial,sans-serif;padding:6px 6px;width:62px}#bibyt .rl button .ri{display:flex;line-height:0;margin-bottom:3px}#bibyt .rl button svg{stroke:currentColor}#bibyt .rl button:hover{background:rgba(124,92,255,.1);color:#5b3fd1}#bibyt .rl button.on{background:#fff;color:#5b3fd1;box-shadow:0 4px 12px rgba(124,92,255,.18);border-left:3px solid #7c5cff}#bibyt .tb{flex:1;min-width:0;overflow:auto;padding:10px 12px}#bibyt .grip{height:9px;cursor:row-resize;background:linear-gradient(#e9e3ff,#fff);border-top:1px solid #d9d2f5;flex:none}#bibyt .grip:hover{background:#d9d2ff}
#bibyt .hi{border-left:5px solid var(--hc);background:#faf8ff;border-radius:8px;padding:6px 8px;display:grid;gap:4px}
#bibyt textarea,#bibyt input{width:100%;border:1px solid #d9d2f5;border-radius:8px;padding:5px 7px;font:13px Roboto,Arial,sans-serif;color:#2b2150;background:#fff}
#bibyt .dots{display:flex;gap:6px;align-items:center}#bibyt .d{width:18px;height:18px;border-radius:50%;border:2px solid #fff;outline:1px solid #cfc6f3;padding:0;cursor:pointer}#bibyt .d.on{outline:2px solid #5b3fd1}
#bibyt .cm{color:#6e6592;font-size:12px}
#bibyt.lat{width:var(--pw,min(900px,64vw));display:grid;grid-template-columns:minmax(0,1fr) 16px var(--lw,340px);grid-template-rows:auto minmax(0,1fr)}
#bibyt.lat>.h{grid-column:1/-1}#bibyt.lat>.rd{grid-column:1;grid-row:2;height:auto!important;flex:none!important;min-height:0}
#bibyt.lat>.grip{display:none}#bibyt .vgrip{display:none}#bibyt.lat>.vgrip{display:flex;align-items:center;justify-content:center;grid-column:2;grid-row:2;cursor:col-resize;background:#f1ecff;border-left:1px solid #d9d2f5;border-right:1px solid #d9d2f5}#bibyt.lat>.vgrip::after{content:'';width:4px;height:48px;border-radius:3px;background:#a99be8}#bibyt.lat>.vgrip:hover,#bibyt.lat>.vgrip.on{background:#e3dbff}#bibyt.lat>.vgrip:hover::after{background:#7c5cff}#bibyt .wgrip{position:absolute;left:-5px;top:0;bottom:0;width:10px;cursor:ew-resize;z-index:3}#bibyt .wgrip:hover{background:rgba(124,92,255,.35)}#bibyt.lat>.low{grid-column:3;grid-row:2;min-height:0;border-top:0;border-left:1px solid #d9d2f5}
#bibytbar{position:fixed;z-index:2147483100;background:#2b2150;border-radius:20px;padding:6px 10px;display:none;gap:6px;box-shadow:0 4px 14px #0006}
#bibytbar .d{width:20px;height:20px;border-radius:50%;border:2px solid #fff;padding:0;cursor:pointer}
#bibytbtn{position:fixed;right:16px;bottom:86px;z-index:2147483000;border:0;border-radius:20px;background:#7c5cff;color:#fff;font:700 13px Roboto,Arial,sans-serif;padding:10px 16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}`;
  document.head.append(el('style', {}, css));
  const btn = el('button', { id: 'bibytbtn', on: { click: () => (P ? fecha() : abre()) } }, '📖 Ler junto');
  const bar = el('div', { id: 'bibytbar' }); document.body.append(btn, bar);
  if (!J) { const lg = el('a', { id: 'bibytlogin', title: 'Entrar na conta Google/YouTube (anúncios somem só com YouTube Premium)', style: 'position:fixed;right:16px;bottom:130px;z-index:2147483000;display:none;border-radius:20px;background:#fff;color:#5b3fd1;border:2px solid #7c5cff;font:700 13px Roboto,Arial,sans-serif;padding:8px 14px;cursor:pointer;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)' }, '🔑 Entrar no YouTube'); lg.addEventListener('click', e => { e.preventDefault(); location.href = 'https://accounts.google.com/ServiceLogin?service=youtube&continue=' + encodeURIComponent(location.href); }); lg.href = '#'; document.body.append(lg); const chk = () => { const fora = !document.querySelector('#avatar-btn') && !!document.querySelector('a[href*="accounts.google.com/ServiceLogin"]'); lg.style.display = fora ? 'block' : 'none'; }; setTimeout(chk, 2500); setInterval(chk, 4000); }

  const salvaHL = () => store.set('hl:' + atual + (VER === 'pt' ? ':pt' : ''), HL); const salvaNota = () => store.set('nt:' + atual, NOTA);
  const paint = () => { W.forEach(w => { w.el.className = 'w' + (w.el === (W[aw] && W[aw].el) ? ' ow' : ''); w.el.style.removeProperty('--hc'); }); HL.forEach(x => { for (let g = x.a; g <= x.b && g < W.length; g++) { W[g].el.classList.add('hl'); W[g].el.style.setProperty('--hc', COR[x.c]); } }); };
  const seek = t => { if (VOZ && !SYNC) { let g = 0; for (let k = 0; k < W.length; k++) if (W[k].s <= t) g = k; speechSynthesis.cancel(); vozI = -1; setTimeout(() => vozFala(W[g].p), 60); return; } const v = video(); if (v) { v.currentTime = Math.max(0, t); v.play && v.play().catch(() => {}); } };

  function montaTexto(cues, rd) {
    W = []; paras = []; rd.replaceChildren();
    cues = cues.slice().sort((a, b) => a.t - b.t);
    let cur = null;
    cues.forEach((c, i) => {
      const ws = c.s.split(/\s+/).filter(Boolean); const fim = cues[i + 1] ? cues[i + 1].t : c.t + ws.length * 0.45;
      const dur = Math.max(.4, Math.min(fim - c.t, ws.length * 1.3)); const tot = ws.reduce((a, w) => a + w.length + 2, 0); let acc = c.t;
      if (!cur || cur.len > 260) { const p = el('p', {}); const t0 = c.t; p.append(el('button', { class: 'ts', title: 'Ir para este ponto', on: { click: () => seek(t0) } }, tf(t0))); cur = { p, len: 0, i0: W.length, t: t0 }; paras.push(cur); rd.append(p); }
      ws.forEach(w => { const d = dur * (w.length + 2) / tot; const s = el('span', { class: 'w', 'data-g': W.length }, w); W.push({ s: acc, el: s, p: paras.length - 1 }); acc += d; cur.p.append(' ', s); cur.len += w.length + 1; });
    });
    paras.forEach((p, i) => { p.i1 = paras[i + 1] ? paras[i + 1].i0 - 1 : W.length - 1; });
  }

  function listaHL(box) {
    const arr = HL.slice().sort((a, b) => a.a - b.a);
    box.replaceChildren(...[el('b', {}, '⭐ Highlights (' + arr.length + ')'), arr.length ? null : el('div', { class: 'cm' }, 'Selecione um trecho do texto e escolha uma cor.'),
      ...arr.map(x => {
        const n = el('textarea', { rows: '2', placeholder: 'Comentário (opcional)' }); n.value = x.n || ''; n.addEventListener('input', () => { x.n = n.value; salvaHL(); }); n.addEventListener('keydown', e => e.stopPropagation());
        const tg = el('input', { placeholder: 'Etiquetas separadas por vírgula' }); tg.value = (x.tg || []).join(', '); tg.addEventListener('change', () => { x.tg = tg.value.split(',').map(t => t.trim().replace(/^#/, '')).filter(Boolean); salvaHL(); }); tg.addEventListener('keydown', e => e.stopPropagation());
        const cores = el('div', { class: 'dots' }, ...Object.keys(COR).map(c => el('button', { class: 'd' + (x.c === c ? ' on' : ''), title: NOME[c], style: 'background:' + COR[c], on: { click: () => { x.c = c; salvaHL(); paint(); listaHL(box); } } })), el('span', { style: 'flex:1' }), el('button', { on: { click: () => { HL = HL.filter(y => y !== x); salvaHL(); paint(); listaHL(box); } } }, 'Remover'));
        return el('div', { class: 'hi', style: '--hc:' + COR[x.c] }, el('div', {}, el('button', { class: 'ts', on: { click: () => seek(x.t) } }, tf(x.t)), x.tx), cores, tg, n);
      })].filter(Boolean));
  }

  const md = () => { const arr = HL.slice().sort((a, b) => a.a - b.a); return '## Highlights\n' + arr.map(x => '- [' + tf(x.t) + '] ' + x.tx + ((x.tg || []).length ? '  ' + x.tg.map(t => '#' + t).join(' ') : '') + (x.n ? '\n  - Comentário: ' + x.n : '')).join('\n') + (NOTA.trim() ? '\n\n## Anotações\n' + NOTA.trim() : ''); };
  const copia = async (t, b) => { try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado ✓'; } catch (e) { b.textContent = 'Não consegui copiar'; } setTimeout(() => { b.textContent = b.dataset.l; }, 1800); };

  async function abre() {
    atual = vid(); if (!atual) { btn.textContent = 'Abra um vídeo'; setTimeout(() => btn.textContent = '📖 Ler junto', 1800); return; }
    const rd = el('div', { class: 'rd' }, el('p', { class: 'cm' }, 'Carregando a transcrição…'));
    const low = el('div', { class: 'low' }); const hlBox = el('div', { style: 'display:grid;gap:8px' });
    const nota = el('textarea', { rows: '9', placeholder: 'Anotações desta aula' }); nota.addEventListener('keydown', e => e.stopPropagation()); nota.addEventListener('input', () => { NOTA = nota.value; salvaNota(); });
    const bC1 = el('button', { 'data-l': 'Copiar highlights e anotações', on: { click: () => copia(md(), bC1) } }, 'Copiar highlights e anotações');
    const bC2 = el('button', { 'data-l': 'Copiar transcrição', on: { click: () => copia(W.length ? paras.map(p => '[' + tf(p.t) + '] ' + W.slice(p.i0, p.i1 + 1).map(w => w.el.textContent).join(' ')).join('\n\n') : '', bC2) } }, 'Copiar transcrição');
    const tituloAtual = () => J ? (J.titulo || '') : (($('h1.ytd-watch-metadata, ytd-watch-metadata h1') || {}).textContent || document.title.replace(/ - YouTube$/, '')).trim();
    const canalAtual = () => J ? (J.canal || '') : (($('ytd-channel-name a, #owner #channel-name a') || {}).textContent || '').trim();
    const salvaMeta = () => store.set('mt:' + atual, META);
    const campo = (ph, k, val) => { const i = el('input', { placeholder: ph }); i.value = META[k] || val || ''; i.addEventListener('input', () => { META[k] = i.value; salvaMeta(); }); i.addEventListener('keydown', e => e.stopPropagation()); return i; };
    const tList = el('div', { class: 'cm' }); const tIn = el('input', { placeholder: 'Nova tarefa (ex.: revisar esta aula)' }); const tD = el('input', { type: 'date' }); [tIn, tD].forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
    const pT = () => tList.replaceChildren(...META.tarefas.map((x, i) => el('div', {}, '☐ ' + x.t + (x.d ? ' · ' + x.d.split('-').reverse().join('/') : '') + ' ', el('button', { on: { click: () => { META.tarefas.splice(i, 1); salvaMeta(); pT(); } } }, '×'))));
    const bT = el('button', { on: { click: () => { if (!tIn.value.trim()) return; META.tarefas.push({ t: tIn.value.trim(), d: tD.value }); tIn.value = ''; salvaMeta(); pT(); } } }, '+ Tarefa');
    const dados = el('div', { style: 'display:grid;gap:6px' }, el('b', {}, '🗂 Nota Geral no Capacities'), campo('Título da nota', 'titulo', tituloAtual()), campo('Autor / professor', 'autor', canalAtual()), campo('Tags (separadas por vírgula)', 'tags'));
    if (J && J.pronto) { try { await Promise.race([J.pronto, wait(2500)]); } catch (e) {} }
    META = Object.assign({ titulo: '', autor: '', tags: '', tarefas: [] }, (await store.get('mt:' + atual)) || {}); if (!META.titulo) META.titulo = tituloAtual(); if (!META.autor) META.autor = canalAtual(); salvaMeta();
    dados.querySelectorAll('input:not([type=date])').forEach((i, k) => { if (k === 0) i.value = META.titulo; if (k === 1) i.value = META.autor; if (k === 2) i.value = META.tags; }); pT();
    const info = el('div', { class: 'cm' });
    const mapa = el('textarea', { rows: '9', placeholder: 'Esboço do mapa mental em tópicos (um por linha; use 2 espaços ou Tab para criar sub-tópicos):\nTema central\n  Ramo 1\n    Detalhe\n  Ramo 2' }); mapa.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Tab') { e.preventDefault(); const p = mapa.selectionStart; mapa.setRangeText('  ', p, mapa.selectionEnd, 'end'); mapa.dispatchEvent(new Event('input')); } });
    mapa.value = (await store.get('mm:' + atual)) || ''; mapa.addEventListener('input', () => store.set('mm:' + atual, mapa.value));
    const bApp = el('button', { class: 'on', 'data-l': '📤 Copiar pacote para a Biblioteca (Capacities)', on: { click: async () => {
      const cabeca = META.titulo || tituloAtual(); const canal = META.autor || canalAtual();
      const pk = { v: 1, id: atual, url: 'https://www.youtube.com/watch?v=' + atual, titulo: cabeca.trim(), canal, nota: NOTA, autor: canal, tags: (META.tags || '').split(/[,;]/).map(t => t.trim().replace(/^#/, '')).filter(Boolean), tarefas: META.tarefas, hl: HL, cues: W.length ? paras.map(p => ({ t: p.t, s: W.slice(p.i0, p.i1 + 1).map(w => w.el.textContent).join(' ') })) : [] };
      const txt = 'BIBYT1:' + btoa(unescape(encodeURIComponent(JSON.stringify(pk))));
      try { await navigator.clipboard.writeText(txt); info.textContent = 'Pacote copiado. No app, clique em ＋ Link › “Importar da extensão” e cole.'; bApp.textContent = 'Copiado ✓'; } catch (e) { info.textContent = 'Não consegui copiar automaticamente.'; }
      setTimeout(() => { bApp.textContent = bApp.dataset.l; }, 2500); } } }, '📤 Copiar pacote para a Biblioteca (Capacities)');
    const tarefasBox = el('div', { style: 'display:grid;gap:6px' }, el('b', {}, '✅ Tarefas desta aula'), el('div', { class: 'dots' }, tIn, tD, bT), tList, el('div', { class: 'cm' }, 'Elas são criadas na agenda do app (e no Capacities) quando você importar o pacote.'));
    const capBox = el('div', { style: 'display:grid;gap:8px' }, dados, el('div', { class: 'cm' }, 'Título, autor e tags valem para a Nota Geral que será criada no Capacities, com o link deste vídeo.'), bApp, info, el('div', { class: 'dots' }, bC1, bC2));
    const transc = () => W.length ? paras.map(p => '[' + tf(p.t) + '] ' + W.slice(p.i0, p.i1 + 1).map(w => w.el.textContent).join(' ')).join('\n') : '';
    const PR = [
      ['📝 Nota de aula', 'Você é minha assistente de estudos (sou estudante de Nutrição e auditora). Com base APENAS na transcrição abaixo, escreva uma nota de aula em português, com: resumo em 5 linhas; tópicos e subtópicos na ordem da aula; conceitos-chave com definição; o que é bem estabelecido versus hipótese/mecanismo plausível, quando o conteúdo permitir; pontos para revisar. Não invente nada que não esteja na transcrição e indique [trecho incerto] quando a transcrição parecer errada.'],
      ['🏷️ Tags', 'Com base apenas na transcrição abaixo, sugira de 6 a 10 tags curtas, em português, minúsculas e sem espaços (use hífen), para eu organizar esta aula no Capacities. Responda só com as tags separadas por vírgula.'],
      ['🗺️ Mapa mental', 'Com base apenas na transcrição abaixo, monte um mapa mental em tópicos indentados (2 espaços por nível): um tema central, ramos principais por assunto na ordem da aula e folhas com fatos concretos. Responda só com o esboço indentado.'],
      ['🎨 Prompt de infográfico', 'Com base apenas na transcrição abaixo, proponha a lista de infográficos didáticos necessários (um por tópico) e, para cada um, escreva um prompt pronto para gerar a imagem: A4 vertical, em português, estilo editorial, processos explicados passo a passo com setas numeradas, fundo claro suave. Não acrescente informações que não estejam na transcrição.'],
      ['❓ Perguntas de revisão', 'Com base apenas na transcrição abaixo, crie 10 perguntas de revisão (com a resposta logo abaixo de cada) para eu estudar esta aula.']];
    const iaBox = el('div', { style: 'display:grid;gap:8px' }, el('div', { class: 'cm' }, 'A IA fica no app e no seu chat; a extensão não tem acesso a ela. Estes botões copiam um prompt pronto, já com a transcrição, para você colar no Claude (ou no ChatGPT). Cole depois o resultado aqui, nas abas Anotações, Mapa mental ou na tag.'), ...PR.map(([l, p]) => { const b = el('button', { 'data-l': l, on: { click: () => copia(p + '\n\nTítulo: ' + (META.titulo || tituloAtual()) + '\nLink: https://www.youtube.com/watch?v=' + atual + '\n\nTRANSCRIÇÃO:\n' + transc(), b) } }, l); return b; }));
    const SVG = { nota: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14 7 3 3"/>', hl: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>', tar: '<path d="M20 8a8 8 0 0 0-14-3M4 4v3.5h3.5"/><path d="M4 16a8 8 0 0 0 14 3M20 20v-3.5h-3.5"/>', cap: '<path d="M12 3 3 7.5 12 12l9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>' };
    const icone = id => { const sp = el('span', { class: 'ri' }); sp.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + SVG[id] + '</svg>'; return sp; };
    const TABS = [['nota', '✍️', 'Anotações', el('div', { style: 'display:grid;gap:6px' }, nota)], ['hl', '⭐', 'Highlights', hlBox], ['tar', '✅', 'Tarefas', tarefasBox], ['cap', '🗂️', 'Capacities', capBox]];
    const corpo = el('div', { class: 'tb' }); const rail = el('nav', { class: 'rl' }); let aba = 'nota';
    const mostra = k => { aba = k; rail.replaceChildren(...TABS.map(([id, ic, l]) => el('button', { class: id === k ? 'on' : '', title: l, 'aria-label': l, on: { click: () => mostra(id) } }, icone(id), l))); corpo.replaceChildren(TABS.find(t => t[0] === k)[3]); store.set('aba', k); };
    low.append(rail, corpo);
    const grip = el('div', { class: 'grip', title: 'Arraste para ajustar a altura' });
    const vgrip = el('div', { class: 'vgrip', title: 'Arraste para os lados para ajustar a largura da leitura e das anotações (duplo clique volta ao padrão)' });
    const wgrip = el('div', { class: 'wgrip', title: 'Arraste para alargar ou estreitar o painel' });
    const bVO = el('button', { title: 'Original (inglês)', on: { click: () => trocaVer('orig') } }, 'EN'), bVP = el('button', { title: 'Traduzida (português)', on: { click: () => trocaVer('pt') } }, 'PT'); let trocaVer = async () => {};
    const fIn = el('input', { type: 'file', accept: '.md,.txt,.text', style: 'display:none' }); const bVoz = el('button', { title: 'Ler a transcrição em voz alta (o vídeo fica parado). Clique de novo para parar.', }, ic('vol')); vozBtn = bVoz; const bStop = el('button', { title: 'Parar a voz', style: 'display:none', on: { click: () => vozPara() } }, ic('stop'));
    const bVel = el('button', { title: 'Velocidade da voz', on: { click: () => { { const L = [0.8, 1, 1.25, 1.5, 1.75, 2, 2.5, 3], k = L.findIndex(x => x > VEL + 0.001); VEL = k < 0 ? L[0] : L[k]; } bVel.textContent = VEL + '×'; store.set('vel', VEL); reinicia(); } } }, '1×');
    store.get('vel').then(v => { if (v) { VEL = v; bVel.textContent = v + '×'; } });
    const marcaV = g => { if (aw >= 0 && W[aw]) W[aw].el.classList.remove('ow'); aw = g; if (!W[g]) return; W[g].el.classList.add('ow'); const pn = W[g].p; paras.forEach((p, i) => p.p.classList.toggle('on', i === pn)); const rd = P && P.__rd; if (rd) { const r = rd.getBoundingClientRect(), q = W[g].el.getBoundingClientRect(); if (q.bottom > r.top + r.height * .7 || q.top < r.top + r.height * .12) rd.scrollTo({ top: rd.scrollTop + (q.top - r.top) - r.height * .35, behavior: 'smooth' }); } };
    const vozesDoIdioma = () => { const lang = idiomaVoz(); const vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(x => x.lang.toLowerCase().startsWith(lang)); const pts = x => (/natural|neural/i.test(x.name) ? 0 : /online|premium|enhanced|google/i.test(x.name) ? 1 : 2) + (lang === 'pt' && /br/i.test(x.lang) ? 0 : 0.5); const base = vs.length ? vs : (window.speechSynthesis ? speechSynthesis.getVoices() : []); return base.slice().sort((a, b) => pts(a) - pts(b)); };
    const selV = el('select', { title: 'Escolher a voz (as “Natural/Online” soam bem mais humanas)', style: 'max-width:150px;border:1px solid #cfc6f3;border-radius:14px;padding:3px 6px;font:600 12px Roboto,Arial,sans-serif;color:#5b3fd1;background:#fff' });
    const enchV = async () => { const vs = vozesDoIdioma(); const sv = await store.get('voz:' + idiomaVoz()); selV.replaceChildren(...vs.map(x => el('option', { value: x.name }, x.name.replace(/^Microsoft\s+/i, '').replace(/\s*-\s*.*$/, '').slice(0, 28) + (/natural|neural/i.test(x.name) ? ' ★' : '')))); const ok = vs.find(x => x.name === sv) || vs[0]; if (ok) selV.value = ok.name; };
    selV.addEventListener('change', () => { store.set('voz:' + idiomaVoz(), selV.value); if (VOZ) reinicia(); });
    try { speechSynthesis.addEventListener('voiceschanged', enchV); } catch (e) {} enchV();
    const bSync = el('button', { title: 'Sincronizada: voz, palavras e vídeo andam juntos (o vídeo roda mudo e acompanha a voz). Ritmo livre: só a voz lê, o vídeo fica parado.', on: { click: () => { SYNC = !SYNC; setI(bSync, SYNC ? 'timer' : 'turtle'); store.set('sync', SYNC ? 1 : 0); if (VOZ) { vozPara(); vozLiga(); } } } }, ic('timer'));
    store.get('sync').then(v => { if (v === 0) { SYNC = false; setI(bSync, 'turtle'); } });
    const vozAtivaT = () => (aw >= 0 && W[aw] ? W[aw].s : 0);
    const vozVoice = () => { const vs = speechSynthesis.getVoices(); return vs.find(x => x.name === selV.value) || null; };
    const dizer = (texto, rate, onend, onb) => { const u = new SpeechSynthesisUtterance(texto); u.lang = idiomaVoz() === 'pt' ? 'pt-BR' : 'en-US'; u.rate = rate; u.volume = VOLV; const vo = vozVoice(); if (vo) { u.voice = vo; u.lang = vo.lang; } if (onb) u.onboundary = onb; if (onend) u.onend = onend; let ini = false; u.onstart = () => { ini = true; }; u.onerror = e => { if (e && e.error && !/interrupted|canceled/.test(e.error)) toast0('A voz falhou (' + e.error + '). Veja se o iPhone não está no modo silencioso e se há voz em português baixada.'); }; try { speechSynthesis.resume(); } catch (e) {} speechSynthesis.speak(u); setTimeout(() => { if (!ini && VOZ && !window.__avisoVoz) { window.__avisoVoz = 1; toast0('A voz não começou. Tire o iPhone do modo silencioso, aumente o volume e baixe uma voz em português (Ajustes > Acessibilidade > Conteúdo Falado > Vozes).'); } }, 3000); return u; };
    let vozTok = 0, sp = null, vozPausada = false, vozPrevT = 0, vozIgn = false, vozLast = -1;
    const palavraEm = ct => { let k = 0; for (let a = 0, b = W.length - 1; a <= b;) { const m = (a + b) >> 1; if (W[m].s <= ct) { k = m; a = m + 1; } else b = m - 1; } return k; };
    const falaPar = (pn, g0) => { if (!VOZ) return; if (pn >= paras.length) { vozPara(); return; } const pr = paras[pn]; g0 = Math.max(pr.i0, g0 == null ? pr.i0 : g0); const ws = W.slice(g0, pr.i1 + 1); const off = []; let c = 0; ws.forEach(w => { off.push(c); c += w.el.textContent.length + 1; }); const txt = ws.map(w => w.el.textContent).join(' '); const my = ++vozTok; sp = { pn, g0, off, len: txt.length, my, t0: performance.now(), rate: VEL, bch: -1, bt: 0 }; const me = sp; dizer(txt, VEL, () => { if (my !== vozTok) return; const d = (performance.now() - me.t0) / 1000; if (d > 1) vozSpc = 0.6 * vozSpc + 0.4 * Math.min(0.2, Math.max(0.03, (d / Math.max(1, me.len)) * me.rate)); falaPar(pn + 1); }, e => { if (my !== vozTok || (e.name && e.name !== 'word')) return; me.bch = e.charIndex; me.bt = performance.now(); }); };
    const progresso = () => { if (!sp) return 0; const now = performance.now(); let ch; if (sp.bch >= 0) ch = sp.bch + Math.min(14, ((now - sp.bt) / 1000) / (vozSpc / sp.rate)); else ch = ((now - sp.t0) / 1000) / (vozSpc / sp.rate); let k = 0; while (k + 1 < sp.off.length && sp.off[k + 1] <= ch) k++; return k; };
    const vozLoop = () => { if (!VOZ) return; const v = video(); if (vozPausada || !sp) return; const g = sp.g0 + progresso(); if (g !== vozLast) { vozLast = g; marcaV(g); } if (!v) return; const ct = v.currentTime; if (ct - vozPrevT > 7 || ct - vozPrevT < -3) { const gg = palavraEm(ct); speokeReset(); falaPar(W[gg].p, gg); vozPrevT = ct; return; } const drift = W[g].s - ct; if (Math.abs(drift) > 9) { if (Date.now() - (window.__lastSk || 0) > 6000) { window.__lastSk = Date.now(); v.currentTime = W[g].s; } vozPrevT = ct; } else { try { vozK = Math.max(0.6, Math.min(1.2, vozK + drift * 0.004)); vozOwn = Math.max(0.5, Math.min(4, VEL * vozK + drift * 0.4)); if (v.paused !== true && Math.abs(vozOwn - (window.__lastR || 0)) > 0.1 && Date.now() - (window.__lastRT || 0) > 4000) { window.__lastR = vozOwn; window.__lastRT = Date.now(); v.playbackRate = vozOwn; } } catch (e) {} vozPrevT = ct; } if (v.paused && !vozIgn && Date.now() - (window.__lastPl || 0) > 3000) { window.__lastPl = Date.now(); v.play && v.play().catch(() => {}); } };
    const speokeReset = () => { vozTok++; try { speechSynthesis.cancel(); } catch (e) {} };
    const vozPausaV = fn => { vozIgn = true; try { fn(); } catch (e) {} setTimeout(() => { vozIgn = false; }, 1500); };
    const vozPausa = (pausaVideo) => { if (!VOZ || vozPausada) return; vozPausada = true; speokeReset(); setI(bVoz, 'play'); bVoz.title = 'Continuar a voz'; const v = video(); if (pausaVideo && v) vozPausaV(() => v.pause()); };
    const vozContinua = (tocaVideo) => { if (!VOZ || !vozPausada) return; vozPausada = false; setI(bVoz, 'pause'); bVoz.title = 'Pausar a voz'; const v = video(); if (v) { if (tocaVideo && v.paused) vozPausaV(() => v.play && v.play().catch(() => {})); vozPrevT = v.currentTime; const g = palavraEm(v.currentTime); falaPar(W[g].p, g); } };
    const aoVideoPausar = () => {};
    const aoVideoTocar = () => {};
    const reinicia = () => { if (!VOZ || vozPausada) return; speokeReset(); const v = video(); if (SYNC && v) { const g = palavraEm(v.currentTime); falaPar(W[g].p, g); } else { const i = vozI; vozI = -1; setTimeout(() => vozFala(Math.max(0, i)), 60); } };
    let vozRate0 = 1, vozOwn = 0, vozK = 0.85;
    const bVolR = el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(VOLV), title: 'Volume da voz da leitora', style: 'width:70px;accent-color:#7c5cff;cursor:pointer' });
    store.get('volv').then(x => { if (typeof x === 'number') { VOLV = x; bVolR.value = String(x); } });
    bVolR.addEventListener('input', () => { VOLV = +bVolR.value; store.set('volv', VOLV); });
    bVolR.addEventListener('change', () => { if (VOZ && !vozPausada) reinicia(); });
    const vozLiga = () => { if (!('speechSynthesis' in window)) { toast0('Este navegador não tem voz de leitura.'); return; } if (!W.length) return; VOZ = true; vozPausada = false; bVoz.classList.add('on'); setI(bVoz, 'pause'); bVoz.title = 'Pausar a voz'; bStop.style.display = ''; const v = video(); vozPausaV(() => {}); if (SYNC) { try { if (v) { vozMuted = v.muted; vozRate0 = v.playbackRate || 1; vozOwn = vozRate0; vozK = 0.85; if (Math.abs(vozRate0 - VEL) > 0.01) { VEL = Math.max(0.5, Math.min(3, Math.round(vozRate0 * 100) / 100)); bVel.textContent = VEL + '×'; store.set('vel', VEL); } v.muted = true; v.addEventListener('pause', aoVideoPausar); v.addEventListener('play', aoVideoTocar); v.play && v.play().catch(() => {}); } } catch (e) {} const g = v && v.currentTime > 0.5 ? palavraEm(v.currentTime) : (aw >= 0 && W[aw] ? aw : 0); vozPrevT = v ? v.currentTime : 0; vozLast = -1; clearInterval(vozIv); vozIv = setInterval(vozLoop, 150); falaPar(W[g].p, g); setTimeout(() => { try { if (VOZ && SYNC && video() && video().paused !== false) toast0('Toque no play do vídeo para ele acompanhar a leitura (o iPhone não deixa iniciar sozinho).'); } catch (e) {} }, 3500); } else { try { v && v.pause && v.pause(); } catch (e) {} vozFala(aw >= 0 && W[aw] ? W[aw].p : 0); } };
    vozPara = () => { const v = video(); try { if (v) { v.removeEventListener('pause', aoVideoPausar); v.removeEventListener('play', aoVideoTocar); v.playbackRate = vozRate0 || 1; if (vozMuted !== null) v.muted = vozMuted; } } catch (e) {} VOZ = false; vozI = -1; vozPausada = false; sp = null; clearInterval(vozIv); try { speechSynthesis.cancel(); } catch (e) {} vozMuted = null; bVoz.classList.remove('on'); setI(bVoz, 'vol'); bStop.style.display = 'none'; };
    const vozClique = () => { if (!VOZ) vozLiga(); else if (!SYNC) vozPara(); else if (vozPausada) vozContinua(true); else vozPausa(true); };
    bVoz.onclick = vozClique;
    vozFala = i => { if (!VOZ) return; if (i >= paras.length) { vozPara(); return; } vozI = i; const pr = paras[i], ws = W.slice(pr.i0, pr.i1 + 1); const off = []; let c = 0; ws.forEach(w => { off.push(c); c += w.el.textContent.length + 1; }); marcaV(pr.i0); const v = video(); try { if (v && W[pr.i0]) v.currentTime = W[pr.i0].s; } catch (e) {} dizer(ws.map(w => w.el.textContent).join(' '), VEL, () => { if (VOZ && vozI === i) vozFala(i + 1); }, e => { if (!VOZ || vozI !== i) return; let k = 0; while (k + 1 < off.length && off[k + 1] <= e.charIndex) k++; marcaV(pr.i0 + k); }); };
    const idb = (m, v) => new Promise(r => { try { const q = indexedDB.open('bibyt', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onerror = () => r(null); q.onsuccess = () => { try { const t = q.result.transaction('h', m === 'set' ? 'readwrite' : 'readonly'), st = t.objectStore('h'), x = m === 'set' ? st.put(v, 'dir') : st.get('dir'); x.onsuccess = () => r(x.result || null); x.onerror = () => r(null); } catch (e) { r(null); } }; } catch (e) { r(null); } });
    const nz = z => String(z || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const achaNaPasta = async dir => { const tt = nz((META.titulo || document.title).replace(/^\(\d+\)\s*/, '').replace(/ - YouTube$/, '')).slice(0, 40); const arq = []; try { for await (const [n, h] of dir.entries()) if (h.kind === 'file' && /\.(md|txt)$/i.test(n)) arq.push(h); } catch (e) {} if (atual) { const hi = arq.find(x => x.name.includes(atual)); if (hi) return await hi.getFile(); } if (tt.length >= 6) { const h = arq.find(x => nz(x.name).includes(tt)); if (h) return await h.getFile(); } const lim = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(() => r(null), ms))]); for (const h of arq) { try { const t = await lim((async () => (await (await h.getFile()).slice(0, 2500).text()))(), 3000); if (t && atual && t.includes('v=' + atual)) return await h.getFile(); } catch (e) {} } return null; };
    const manual = async () => { if (window.showOpenFilePicker) { try { const [h] = await showOpenFilePicker({ id: 'bibtraduzidas', startIn: 'downloads', types: [{ description: 'Transcrição (.md, .txt)', accept: { 'text/markdown': ['.md'], 'text/plain': ['.txt'] } }] }); await usaArq(await h.getFile()); return; } catch (e) { if (e && e.name === 'AbortError') return; } } fIn.click(); };
    const bVL = el('button', { title: 'Conectar a pasta das transcrições prontas: a tradução deste vídeo é achada sozinha', on: { click: async () => { try { let d = await idb('get'); if (d) { const pm = await d.requestPermission({ mode: 'read' }); if (pm !== 'granted') d = null; } if (!d && window.showDirectoryPicker) { d = await showDirectoryPicker({ id: 'bibtraduzidas', startIn: 'downloads', mode: 'read' }); await idb('set', d); } if (d) { const f = await achaNaPasta(d); if (f) { await usaArq(f); return; } toast0('Não achei a tradução deste vídeo nessa pasta. Escolha o arquivo.'); } } catch (e) { if (e && e.name === 'AbortError') return; } manual(); } } }, ic('folder'));
    window.__bibAuto = async () => { try { const d = await idb('get'); if (d && (await d.queryPermission({ mode: 'read' })) === 'granted') { const f = await achaNaPasta(d); if (f) await usaArq(f); } } catch (e) {} };
    const usaArq = async f => { const r = trSepara(await f.text()); if (!r.pt.length) { toast0('Não achei trechos com minutos nesse arquivo.'); return; } store.set('tp2:' + atual, r.pt); if (r.og.length && !(await store.get('tx:' + atual))) store.set('tx:' + atual, r.og); store.set('ver:' + atual, 'pt'); abre2(); }; fIn.addEventListener('change', () => { if (fIn.files[0]) usaArq(fIn.files[0]); });
    const toast0 = m => { const t = el('div', { style: 'position:fixed;right:20px;bottom:150px;z-index:2147483600;background:#2b2150;color:#fff;padding:8px 14px;border-radius:10px;font:13px Roboto,Arial' }, m); document.body.append(t); setTimeout(() => t.remove(), 3500 + m.length * 60); };
    const bTr = el('button', { title: 'Traduzir esta transcrição para português com IA (usa sua chave de API, guardada só neste navegador)', on: { click: async () => {
      if (bTr.dataset.on) return;
      const og = CUES.orig; if (!og || !og.length) { toast0('Ainda não há transcrição original para traduzir.'); return; }
      let key = await getKey();
      if (!key) { toast0('Cadastre a chave primeiro; depois clique em traduzir de novo.'); abreKey(); return; }
      bTr.dataset.on = '1'; const lote = 70, B = []; for (let i = 0; i < og.length; i += lote) B.push(og.slice(i, i + lote));
      const out = new Array(B.length); let feitos = 0;
      const chama = async (b, n) => {
        const t = await llm(key, 'Você traduz legendas de vídeo do inglês para o português do Brasil, com naturalidade e fidelidade, sem acrescentar nem omitir informação. Termos técnicos de ciência/saúde ficam corretos. Responda SOMENTE com um array JSON de strings, com exatamente o mesmo número de itens da entrada, na mesma ordem.', JSON.stringify(b.map(c => c.s)), 8000, true); const m = t.match(/\[[\s\S]*\]/); const a = m ? JSON.parse(m[0]) : null;
        if (!a || a.length !== b.length) { if (n < 2) return chama(b, n + 1); return b.map(c => c.s); }
        return a.map(String);
      };
      try {
        let k = 0; await Promise.all((!/^sk-ant-/.test(key) ? [0] : [0, 1, 2]).map(async () => { while (k < B.length) { const i = k++; out[i] = await chama(B[i], 0); feitos++; bTr.textContent = Math.round(feitos / B.length * 100) + '%'; } }));
        const pt = []; B.forEach((b, i) => b.forEach((c, j) => pt.push({ t: c.t, s: out[i][j] })));
        store.set('tp2:' + atual, pt); store.set('ver:' + atual, 'pt'); toast0('Tradução pronta.'); abre2();
      } catch (e) { toast0('Não consegui traduzir: ' + (e.message || e)); setI(bTr, 'globe'); delete bTr.dataset.on; }
    } } }, ic('globe'));
    const bKey = el('button', { title: 'Chave da API (ver, trocar ou excluir)', on: { click: () => abreKey() } }, ic('key'));
    const marcaKey = async () => { const k = await getKey(); bKey.dataset.on = k ? '1' : ''; bKey.title = k ? 'Chave da API salva (termina em ' + String(k).slice(-4) + ') — clique para ver, trocar ou excluir' : 'Chave da API: nenhuma salva — clique para cadastrar'; };
    const abreKey = async (depois) => {
      const atu = await getKey();
      const ov = el('div', { style: 'position:fixed;inset:0;z-index:2147483640;background:rgba(30,20,60,.45);display:flex;align-items:center;justify-content:center' });
      const box = el('div', { style: 'background:#fff;color:#222;border-radius:14px;padding:18px;width:min(440px,92vw);font:14px Roboto,Arial;box-shadow:0 10px 40px rgba(0,0,0,.4)' });
      const fecha = () => ov.remove();
      const prov = k => /^sk-ant-/.test(k) ? 'Anthropic' : 'Gemini';
      const st = el('div', { style: 'margin-bottom:10px;font-weight:600' });
      const campo = el('input', { type: 'password', placeholder: 'Cole a chave aqui', style: 'width:100%;box-sizing:border-box;border:1px solid #cfc8ee;border-radius:8px;padding:8px;font:13px monospace' });
      const msg = el('div', { style: 'min-height:18px;font-size:12px;color:#b3261e;margin-top:6px' });
      const mostra = el('button', { style: 'margin-top:8px;padding:6px 10px;border:1px solid #cfc8ee;border-radius:8px;background:#f6f3ff;cursor:pointer' });
      const sal = el('button', { style: 'padding:7px 12px;border:0;border-radius:8px;background:#5b3fd0;color:#fff;cursor:pointer' }, 'Salvar');
      const exc = el('button', { style: 'padding:7px 12px;border:1px solid #b3261e;border-radius:8px;background:#fff;color:#b3261e;cursor:pointer' }, 'Excluir');
      const fch = el('button', { style: 'padding:7px 12px;border:1px solid #cfc8ee;border-radius:8px;background:#fff;cursor:pointer' }, 'Fechar');
      let atual = atu, vis = false;
      const pinta = () => {
        st.textContent = atual ? 'Chave salva: ' + prov(atual) + ' (…' + String(atual).slice(-4) + ')' : 'Nenhuma chave salva.';
        st.style.color = atual ? '#1b7a3a' : '#b3261e';
        mostra.style.display = atual ? '' : 'none'; exc.style.display = atual ? '' : 'none';
        mostra.textContent = vis ? 'Ocultar chave' : 'Mostrar chave';
        campo.type = 'text'; campo.type = vis && !campo.value ? 'text' : 'password';
        if (vis && atual) campo.value = atual; else if (!vis && campo.value === atual) campo.value = '';
        sal.textContent = atual ? 'Salvar nova' : 'Salvar';
      };
      mostra.onclick = () => { vis = !vis; pinta(); };
      sal.onclick = async () => { const v = campo.value.trim(); if (v.length < 20 || /\s/.test(v)) { msg.textContent = 'Essa chave não parece certa.'; return; } setKey(v); atual = v; vis = false; campo.value = ''; msg.style.color = '#1b7a3a'; msg.textContent = 'Chave salva.'; pinta(); marcaKey(); if (depois) { fecha(); depois(v); } };
      exc.onclick = () => { if (!confirm('Excluir a chave salva?')) return; delKey(); atual = ''; vis = false; campo.value = ''; msg.style.color = '#1b7a3a'; msg.textContent = 'Chave excluída.'; pinta(); marcaKey(); };
      fch.onclick = fecha; ov.addEventListener('mousedown', e => { if (e.target === ov) fecha(); });
      box.append(el('div', { style: 'font-size:16px;font-weight:700;margin-bottom:8px' }, 'Chave da API'), st, campo, mostra, msg,
        el('div', { style: 'font-size:12px;color:#666;margin:6px 0 10px' }, 'Gemini (grátis em aistudio.google.com/apikey) ou Anthropic (sk-ant-…). Fica salva neste navegador até você excluir.'),
        el('div', { style: 'display:flex;gap:8px;justify-content:flex-end' }, exc, sal, fch));
      ov.append(box); document.body.append(ov); pinta(); campo.focus();
    };
    marcaKey();
    const bCola = el('button', { title: 'Colar uma tradução pronta (texto com minutos, ex.: 0:00 Olá…)', on: { click: () => {
      const ta = el('textarea', { placeholder: 'Cole aqui a tradução (cada trecho começando com o minuto, ex.: 0:17 E agora…)', style: 'width:100%;height:55vh;border:1px solid #cfc8ee;border-radius:8px;padding:8px;font:13px Roboto,Arial' });
      const fecha0 = () => m.remove();
      const m = el('div', { style: 'position:fixed;inset:0;z-index:2147483600;background:#0007;display:flex;align-items:center;justify-content:center' }, el('div', { style: 'background:#fff;border-radius:12px;padding:14px;width:min(640px,92vw);display:flex;flex-direction:column;gap:8px;font:13px Roboto,Arial' }, el('b', {}, 'Colar tradução'), ta, el('div', { style: 'display:flex;gap:8px;justify-content:flex-end' }, el('button', { on: { click: fecha0 } }, 'Cancelar'), el('button', { class: 'on', on: { click: () => { const t = ta.value; if (!t.trim()) return; fecha0(); usaArq({ text: async () => t }); } } }, 'Usar esta tradução'))));
      document.body.append(m); ta.focus();
    } } }, ic('paste'));
    const bAsk = el('button', { title: 'Tirar uma dúvida com a IA sobre este trecho', on: { click: () => {
      const old = P.querySelector('.ask'); if (old) { old.remove(); return; }
      const s = (getSelection() || '').toString().trim();
      const k = Math.max(0, aw), pn = W[k] ? W[k].p : 0;
      const trecho = s || paras.slice(Math.max(0, pn - 1), pn + 2).map(p => W.slice(p.i0, p.i1 + 1).map(w => w.el.textContent).join(' ')).join('\n\n');
      const q = el('textarea', { placeholder: 'Escreva sua dúvida e aperte Enter (Shift+Enter quebra a linha)…', style: 'width:100%;min-height:70px;border:1px solid #cfc8ee;border-radius:8px;padding:8px;font:inherit;font-weight:400' });
      const info = el('div', { style: 'font-weight:400;font-size:12px;color:#6b6490;display:flex;justify-content:space-between;align-items:center;gap:8px' }, s ? 'Vou enviar o trecho que você selecionou.' : 'Vou enviar o trecho que está tocando agora.', el('button', { title: 'Fechar', style: 'padding:1px 8px', on: { click: () => box.remove() } }, ic('x')));
      const env = () => {
        const d = q.value.trim(); if (!d) { q.focus(); return; }
        const tit = (META.titulo || tituloAtual() || '').trim();
        const msg = 'Estou estudando a aula em vídeo "' + tit + '" (' + (video() ? tf(video().currentTime) : '') + '). Trecho da transcrição:\n\n' + trecho.slice(0, 3500) + '\n\nMinha dúvida: ' + d + '\n\nResponda em português do Brasil, de forma didática e completa: explique o conceito passo a passo, com todos os mecanismos envolvidos (bioquímicos/fisiológicos, quando for o caso) e dê exemplos práticos. Não faça ressalvas sobre nível de evidência nem separe o que é consenso do que é hipótese; apenas explique. Use títulos curtos, listas e negrito para organizar; evite tabelas.';
        getKey().then(async key => {
          if (!key) { let ok = false; try { await navigator.clipboard.writeText(msg); ok = true; } catch (e) {} resp.style.display = ''; resp.textContent = ok ? 'Pergunta copiada com o trecho. Abra a extensão do Claude no Chrome (ícone na barra do navegador) e cole com Ctrl+V.' : 'Não consegui copiar. Cole sua chave da API no botão de chave para a resposta aparecer aqui.'; return; }
          resp.style.display = ''; resp.textContent = 'Pensando…'; benv.disabled = true; resp.style.whiteSpace = 'normal';
          try {
            const fim = await llmStream(key, '', msg, 4000, false, tx => { resp.innerHTML = mdHtml(tx); }); if (!fim) resp.textContent = 'Sem resposta.';
          } catch (e) { resp.textContent = 'Não consegui responder: ' + (e.message || e); }
          benv.disabled = false;
        });
      };
      const resp = el('div', { style: 'display:none;white-space:pre-wrap;font-weight:400;font-size:13px;line-height:1.5;background:#fff;border:1px solid #e1dbf7;border-radius:8px;padding:10px;max-height:40vh;overflow:auto;user-select:text' }); let benv = null;
      const box = el('div', { class: 'ask', style: 'flex:none;max-height:55%;overflow:auto;box-sizing:border-box;margin:8px;display:flex;flex-direction:column;gap:6px;background:#f6f3ff;border:1px solid #cfc8ee;border-radius:10px;padding:10px;box-shadow:0 8px 24px rgba(60,40,140,.25);font-weight:400' }, info, q, el('div', { style: 'display:flex;gap:8px;align-items:center' }, (benv = el('button', { style: 'white-space:nowrap', on: { click: env } }, 'Perguntar')), el('span', { style: 'font-weight:400;font-size:11px;color:#6b6490;white-space:normal;flex:1 1 140px;min-width:0;overflow:visible;text-overflow:clip' }, 'Responde aqui mesmo (usa sua chave: Gemini grátis ou Anthropic). Sem chave, copia a pergunta para você colar na extensão do Claude.')), resp);
      q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); env(); } });
      P.querySelector('.h').after(box); q.focus();
    } } }, ic('chat'));
    P = el('div', { id: 'bibyt' }, el('div', { class: 'h' }, el('span', { title: 'Ler junto' }, ic('book'), el('small', { style: 'font-weight:400;color:#9a90c8' }, 'v3.44 · celular')), bVO, bVP, bVL, bTr, bCola, bKey, bVoz, bVolR, bAsk, bStop, selV, bSync, bVel, el('a', { href: 'https://drive.google.com/drive/folders/1LjIK6R7ApkRzWjEvMvZsEAB-v67BhrsI', target: '_blank', rel: 'noopener', title: 'Abrir no Google Drive a pasta 02. Transcrições prontas', style: 'text-decoration:none;border:1px solid #cfc6f3;border-radius:14px;padding:3px 10px;font:600 12px Roboto,Arial,sans-serif;color:#5b3fd1' }, ic('cloud')), fIn, el('button', { class: 'lw-', title: 'Leitura menor (anotações maiores)', on: { click: () => passoLW(60) } }, ic('prev')), el('button', { class: 'lw+', title: 'Leitura maior (anotações menores)', on: { click: () => passoLW(-60) } }, ic('next')), el('button', { title: 'Alternar: ferramentas ao lado / embaixo', on: { click: async () => { const l = P.classList.toggle('lat'); store.set('lay2', l ? 1 : 0); } } }, ic('swap')), J ? null : el('button', { title: 'Abrir numa janela com o vídeo embutido', on: { click: () => { try { chrome.runtime.sendMessage({ a: 'janela', v: atual }); } catch (e) {} } } }, ic('win')), J ? null : el('button', { on: { click: fecha } }, ic('x'))), rd, grip, vgrip, low, J ? null : wgrip); document.body.append(P); if (!J) { try { RO = new ResizeObserver(() => reserva(P ? P.offsetWidth : 0)); RO.observe(P); } catch (e) {} }
 const lay = await store.get('lay2'); if (lay === 1) P.classList.add('lat');    const hFr = async () => { const f = (await store.get('split')) || 0.5; rd.style.flex = 'none'; rd.style.height = Math.round((innerHeight - TOP() - 40) * f) + 'px'; return f; }; await hFr();
    grip.addEventListener('mousedown', ev => { ev.preventDefault(); const mv = e => { const top = P.getBoundingClientRect().top + 42; const h = Math.max(100, Math.min(innerHeight - top - 150, e.clientY - top)); rd.style.height = h + 'px'; store.set('split', h / (innerHeight - TOP() - 40)); }; const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });
    { const lw = await store.get('lw'); if (lw) P.style.setProperty('--lw', lw + 'px'); const pw = await store.get('pw'); if (pw && !J) P.style.setProperty('--pw', pw + 'px'); }
    const arrasta = (el0, fn) => el0.addEventListener('mousedown', ev => { ev.preventDefault(); const sh = el('div', { style: 'position:fixed;inset:0;z-index:2147483600;cursor:' + (el0.style.cursor || getComputedStyle(el0).cursor) }); document.body.append(sh); const mv = e => fn(e); const up = () => { sh.remove(); removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });
    arrasta(vgrip, e => { const r = P.getBoundingClientRect(); const w = Math.max(200, Math.min(r.width - 220, r.right - e.clientX - 8)); P.style.setProperty('--lw', w + 'px'); store.set('lw', Math.round(w)); });
    const passoLW = d => { if (!P.classList.contains('lat')) { P.classList.add('lat'); store.set('lay2', 1); } const r = P.getBoundingClientRect(); const at = parseFloat(getComputedStyle(P).getPropertyValue('--lw')) || P.querySelector('.low').getBoundingClientRect().width; const w = Math.max(200, Math.min(r.width - 220, at + d)); P.style.setProperty('--lw', w + 'px'); store.set('lw', Math.round(w)); };
    vgrip.addEventListener('dblclick', () => { P.style.removeProperty('--lw'); store.set('lw', 0); });
    arrasta(wgrip, e => { const w = Math.max(360, Math.min(innerWidth - 80, innerWidth - e.clientX)); P.style.setProperty('--pw', w + 'px'); store.set('pw', Math.round(w)); });
    mostra((await store.get('aba')) || 'nota');
    HL = (await store.get('hl:' + atual)) || []; NOTA = (await store.get('nt:' + atual)) || ''; nota.value = NOTA;
    let cues = await carregaCues();
    if (!cues && J) { rd.replaceChildren(el('p', { class: 'cm' }, 'Buscando a transcrição automaticamente… uma aba abre e fecha sozinha (até 1 min).')); await new Promise(r => { try { chrome.runtime.sendMessage({ a: 'buscaTx', v: atual }, () => { void chrome.runtime.lastError; r(); }); } catch (e) { r(); } }); cues = await store.get('tx:' + atual); if (!cues || !cues.length) cues = null; }
    CUES.pt = (await store.get('tp2:' + atual)) || null; if (!CUES.pt) { try { const r = await fetch('https://iannyp.github.io/paginas-estudo/traducoes/' + atual + '.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { CUES.pt = j; store.set('tp2:' + atual, j); } } } catch (e) {} } if (CUES.pt && !CUES.pt.length) CUES.pt = null; CUES.orig = cues;
    if (!cues && CUES.pt) cues = CUES.pt;
    { const v0 = await store.get('ver:' + atual); VER = CUES.pt && (v0 !== 'orig' || !CUES.orig) ? 'pt' : 'orig'; HL = (await store.get('hl:' + atual + (VER === 'pt' ? ':pt' : ''))) || []; if (cues === CUES.pt && VER !== 'pt') cues = CUES.orig; if (VER === 'pt') cues = (CUES.orig ? refina(CUES.pt, CUES.orig) : CUES.pt); }
        const marca = () => { const soPT = CUES.orig && !CUES.pt && ehPT(CUES.orig); bTr.style.display = soPT ? 'none' : ''; bVO.classList.toggle('on', VER === 'orig'); bVP.classList.toggle('on', VER === 'pt'); bVO.style.display = CUES.orig && !soPT ? '' : 'none'; bVP.style.display = CUES.pt ? '' : 'none'; setI(bVL, 'folder'); bVL.title = CUES.pt ? 'Trocar a pasta das transcrições' : 'Conectar a pasta com a transcrição traduzida'; };
    trocaVer = async v => { if (v === VER || !CUES[v]) return; vozPara(); VER = v; try { enchV(); } catch (e) {} store.set('ver:' + atual, v); HL = (await store.get('hl:' + atual + (v === 'pt' ? ':pt' : ''))) || []; montaTexto(v === 'pt' && CUES.orig ? refina(CUES.pt, CUES.orig) : CUES[v], rd); paint(); listaHL(hlBox); aw = -1; marca(); };
    marca(); try { enchV(); } catch (e) {}
    if (!CUES.pt && window.__bibAutoTent !== atual) { window.__bibAutoTent = atual; window.__bibAuto && window.__bibAuto(); }
    if (!cues) {
      const ta = el('textarea', { rows: '8', placeholder: 'Não consegui obter a transcrição automaticamente. Cole aqui o texto. Com minutos (0:05 Texto) o sincronismo é exato; sem minutos, eu distribuo pela duração do vídeo (estimado).' }); ta.addEventListener('keydown', e => e.stopPropagation());
      rd.replaceChildren(DIAG.length ? el('p', { class: 'cm', style: 'color:#b45309' }, 'Detalhe técnico: ' + DIAG.join(' · ')) : null, el('p', { class: 'cm' }, J ? 'Não consegui buscar a transcrição aqui. Se você já usou o “Ler junto” na página deste vídeo no YouTube, ela fica salva e aparece sozinha. Senão, cole o texto abaixo (uma linha por trecho, com o minuto).' : 'Este vídeo não mostrou a transcrição (talvez não tenha legenda). Abra “Mostrar transcrição” na descrição do vídeo e tente de novo, ou cole o texto abaixo.'), ta, el('button', { on: { click: () => { let c = doTexto(ta.value); if (!c.length) { const ps = ta.value.split(/\n+/).map(x => x.trim()).filter(Boolean); const nw = ps.reduce((a, x) => a + x.split(/\s+/).length, 0); const vv = video(); const dur = (vv && (vv.duration || 0)) || 0; const rate = dur > 60 ? dur / nw : 0.45; let acc = 0; c = ps.map(x => { const o = { t: acc, s: x }; acc += x.split(/\s+/).length * rate; return o; }); if (!c.length) { ta.placeholder = 'Cole o texto da transcrição.'; return; } } store.set('tx:' + atual, c); iniciaLeitura(c); } } }, 'Usar este texto'), el('button', { on: { click: () => { rd.replaceChildren(); abre2(); } } }, 'Tentar de novo'));
      listaHL(hlBox); P.__rd = rd; P.__hl = hlBox; return;
    }
    P.__rd = rd; P.__hl = hlBox; iniciaLeitura(cues);
    function abre2() { fecha(); abre(); }
    function iniciaLeitura(c) { montaTexto(c, rd); paint(); listaHL(hlBox); aw = -1; clearInterval(iv); iv = setInterval(tick, 200); ['wheel', 'touchstart', 'pointerdown'].forEach(ev => rd.addEventListener(ev, () => { solto = Date.now(); }, { passive: true })); rd.addEventListener('mouseup', () => setTimeout(selecao, 10)); rd.addEventListener('click', ev => { const w = ev.target.closest && ev.target.closest('.w'); const s = getSelection(); if (w && (!s || s.isCollapsed)) seek(W[+w.dataset.g].s); }); }
  }
  let RO = null, rsvT = 0; let VOLV = 1;
  function reserva(w) {
    if (J) return; let st = document.getElementById('bibyt-rsv');
    if (w > 0) {
      if (!st) { st = document.createElement('style'); st.id = 'bibyt-rsv'; document.documentElement.append(st); }
      const W = w + 'px';
      st.textContent = 'ytd-app{width:calc(100vw - ' + W + ')!important;max-width:calc(100vw - ' + W + ')!important;overflow-x:hidden!important}' +
        'ytd-watch-flexy #player-container-outer,ytd-watch-flexy #player-container-inner,ytd-watch-flexy #movie_player,ytd-watch-flexy #player,ytd-watch-flexy #primary,ytd-watch-flexy #primary-inner,ytd-watch-flexy #columns{max-width:calc(100vw - ' + W + ' - 8px)!important}' +
        'ytd-watch-flexy .html5-video-container,ytd-watch-flexy video.html5-main-video{max-width:100%!important}' +
        'ytd-watch-flexy video.html5-main-video{object-fit:contain!important}';
    } else if (st) st.remove();
    clearTimeout(rsvT); rsvT = setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 80);
  }
  function fecha() { vozPara(); clearInterval(iv); try { if (RO) RO.disconnect(); } catch (e) {} RO = null; reserva(0); if (P) P.remove(); P = null; bar.style.display = 'none'; }

  function tick() {
    if (!P || vid() !== atual) { if (P && vid() !== atual) { fecha(); abre(); } return; }
    if (VOZ) return; const v = video(); if (!v || !W.length) return; const t = v.currentTime;
    let a = 0, b = W.length - 1, k = 0; while (a <= b) { const m = (a + b) >> 1; if (W[m].s <= t) { k = m; a = m + 1; } else b = m - 1; }
    if (k !== aw) {
      if (aw >= 0 && W[aw]) W[aw].el.classList.remove('ow'); aw = k; W[k].el.classList.add('ow');
      const pn = W[k].p; paras.forEach((p, i) => p.p.classList.toggle('on', i === pn));
      if (Date.now() - solto > 8000) { const rd = P.__rd, r = rd.getBoundingClientRect(), q = W[k].el.getBoundingClientRect(); if (q.bottom > r.top + r.height * .7 || q.top < r.top + r.height * .12) rd.scrollTo({ top: rd.scrollTop + (q.top - r.top) - r.height * .35, behavior: 'smooth' }); }
    }
  }

  /* ---------- seleção -> highlight ---------- */
  function selecao() {
    const s = getSelection(); if (!s || s.isCollapsed || !P) { bar.style.display = 'none'; return; }
    const sp = n => { n = n.nodeType === 3 ? n.parentElement : n; return n && n.closest ? n.closest('.w') : null; };
    let A = sp(s.anchorNode), B = sp(s.focusNode); if (!A || !B) { bar.style.display = 'none'; return; }
    let a = +A.dataset.g, b = +B.dataset.g; if (a > b) [a, b] = [b, a];
    const r = s.getRangeAt(0).getBoundingClientRect();
    bar.style.display = 'flex'; bar.style.left = Math.max(8, r.left) + 'px'; bar.style.top = Math.max(8, r.top - 44) + 'px';
    bar.replaceChildren(...Object.keys(COR).map(c => el('button', { class: 'd', title: NOME[c], style: 'background:' + COR[c], on: { mousedown: ev => ev.preventDefault(), click: () => {
      const tx = W.slice(a, b + 1).map(w => w.el.textContent).join(' ');
      HL.push({ a, b, t: W[a].s, tx, c, n: '', tg: [] }); salvaHL(); getSelection().removeAllRanges(); bar.style.display = 'none'; paint(); listaHL(P.__hl);
    } } })));
  }
  document.addEventListener('mousedown', ev => { if (!bar.contains(ev.target)) bar.style.display = 'none'; });
  if (J) { btn.style.display = 'none'; abre(); }
})();
