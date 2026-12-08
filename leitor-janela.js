/* Janela com o vídeo do YouTube embutido + leitura (usa o content.js como painel). */
(() => {
  const $ = s => document.querySelector(s);
  const idDe = t => { t = (t || '').trim(); let m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/); if (m) return m[1]; return /^[\w-]{11}$/.test(t) ? t : ''; };
  const qid = new URLSearchParams(location.search).get('v') || '';
  const id = idDe(qid);
  let alt = 0; try { alt = +localStorage.getItem('bibalt') || 0; } catch (e) {}
  const u = $('#u'), st = $('#st'), pl = $('#pl');
  const ir = () => { const v = idDe(u.value); if (!v) { st.textContent = 'Link não reconhecido'; return; } location.search = '?v=' + v; };
  $('#go').addEventListener('click', ir); u.addEventListener('keydown', e => { if (e.key === 'Enter') ir(); });
  if (!id) { window.__bibYT = true; $('#vazio').style.display = 'flex'; return; }
  u.value = 'https://www.youtube.com/watch?v=' + id; const trocar = $('#alt'); trocar.style.display = ''; trocar.textContent = '↻ Player ' + (alt ? 'B' : 'A'); trocar.addEventListener('click', () => { try { localStorage.setItem('bibalt', alt ? '0' : '1'); } catch (e) {} location.reload(); });
  const yt = $('#yt'); yt.href = u.value; yt.style.display = '';
  class Fake extends EventTarget { constructor() { super(); this._t = 0; this.paused = true; this._m = false; this._r = 1; } get currentTime() { return this._t; } set currentTime(v) { this._t = v; cmd('seekTo', [v, true]); } play() { cmd('playVideo'); return Promise.resolve(); } pause() { cmd('pauseVideo'); } get muted() { return this._m; } set muted(v) { this._m = !!v; cmd(v ? 'mute' : 'unMute'); } get playbackRate() { return this._r; } set playbackRate(r) { this._r = r; cmd('setPlaybackRate', [r]); } }
  const fake = new Fake(); const estado = n => { if (typeof n !== 'number') return; const pz = n === 2 || n === 0; if (pz !== fake.paused) { fake.paused = pz; fake.dispatchEvent(new Event(pz ? 'pause' : 'play')); } };
  const J = window.__BIB_J = { id, fake, titulo: '', canal: '', top: () => 40 + pl.offsetHeight };
  const f = document.createElement('iframe');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = 'https://www.youtube' + (alt ? '-nocookie' : '') + '.com/embed/' + id + '?enablejsapi=1&rel=0&playsinline=1';
  pl.append(f);
  const cmd = (func, args) => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: args || [] }), '*'); } catch (e) {} };
  let got = false, tent = 0;
  addEventListener('message', e => {
    if (e.source !== f.contentWindow) return; let d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } }
    if (d && d.info && typeof d.info.duration === 'number' && d.info.duration > 0) fake.duration = d.info.duration;
    if (d && d.event === 'onStateChange') estado(d.info); if (d && d.info && typeof d.info.playerState === 'number') estado(d.info.playerState);
    if (d && d.info && typeof d.info.currentTime === 'number') { fake._t = d.info.currentTime; if (!got) { got = true; st.textContent = '● acompanhando o vídeo'; } }
  });
  const shake = () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (e) {} };
  f.addEventListener('load', () => { shake(); const t = setInterval(() => { if (got || ++tent > 20) { clearInterval(t); if (!got) st.textContent = 'Sem sincronia com o vídeo (clique numa palavra e dê play)'; return; } shake(); }, 600); });
  /* título e canal pelo oEmbed */
  J.pronto = fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then(r => r.json()).then(j => { J.titulo = j.title || ''; J.canal = j.author_name || ''; document.title = (J.titulo || 'Vídeo') + ' · Ler junto'; }).catch(() => {});
  const pt = () => document.documentElement.style.setProperty('--pt', J.top() + 'px'); pt(); addEventListener('resize', pt);
})();
