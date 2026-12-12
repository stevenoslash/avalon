'use strict';
/* Visual + audio effects: role portraits, reveal overlays, particles, sounds. */

/* ---------- portraits (original heraldic busts) ---------- */
const PORTRAIT = (() => {
  const bust = c => `<path d="M14 100c3-19 17-29 36-29s33 10 36 29z" fill="${c}"/><circle cx="50" cy="50" r="15" fill="${c}"/>`;
  const art = {
    merlin: `${bust('#0d1730')}
      <path d="M35 47 L52 5 L67 47z" fill="#2e4f8f" stroke="#e7c063" stroke-width="1.5"/>
      <ellipse cx="51" cy="46" rx="22" ry="5" fill="#2e4f8f" stroke="#e7c063" stroke-width="1.5"/>
      <path d="M53 20l1.6 3.6 3.9.4-2.9 2.6.8 3.8-3.4-2-3.4 2 .8-3.8-2.9-2.6 3.9-.4z" fill="#ffe7a1"/>
      <path d="M40 56 Q50 92 60 56 Q50 63 40 56z" fill="#e9e1cf"/>
      <circle cx="45" cy="51" r="1.6" fill="#9fd2ff"/><circle cx="55" cy="51" r="1.6" fill="#9fd2ff"/>
      <path d="M80 30v62" stroke="#b9925a" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="27" r="5" fill="#9fd2ff"/><circle cx="80" cy="27" r="9" fill="#9fd2ff" opacity=".25"/>`,
    percival: `${bust('#0d1730')}
      <path d="M33 54 Q33 30 50 30 Q67 30 67 54 L67 64 L33 64z" fill="#c9ced8" stroke="#7d8696" stroke-width="1.5"/>
      <path d="M38 50h24" stroke="#1a1f2b" stroke-width="3.5" stroke-linecap="round"/><path d="M50 52v10" stroke="#7d8696" stroke-width="1.5"/>
      <path d="M50 30 C46 16 58 8 70 12 C62 14 58 20 56 30z" fill="#e7c063"/>
      <path d="M30 76 h40 l-4 6 h-32z" fill="#e7c063" opacity=".9"/>`,
    servant: `${bust('#0d1730')}
      <circle cx="45" cy="50" r="1.5" fill="#cfd8ea"/><circle cx="55" cy="50" r="1.5" fill="#cfd8ea"/>
      <path d="M34 66 h32 v12 c0 10-8 16-16 20 c-8-4-16-10-16-20z" fill="#2e4f8f" stroke="#e7c063" stroke-width="2"/>
      <path d="M50 69v24M40 78h20" stroke="#e7c063" stroke-width="3"/>`,
    assassin: `${bust('#14080b')}
      <path d="M27 66 C27 30 40 22 50 22 C60 22 73 30 73 66 L63 72 C60 58 56 52 50 52 C44 52 40 58 37 72z" fill="#2b0f15" stroke="#6b1d29" stroke-width="1.5"/>
      <ellipse cx="50" cy="56" rx="11" ry="12" fill="#050203"/>
      <path d="M43 54 l5 2M57 54 l-5 2" stroke="#ff4d5e" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M73 92 L86 50 L89 51 L78 93z" fill="#d6dbe4"/><path d="M70 90h14" stroke="#e7c063" stroke-width="3" stroke-linecap="round"/>`,
    morgana: `${bust('#14080b')}
      <path d="M33 52 C30 74 28 86 24 96 L40 92 C38 80 38 66 40 58z M67 52 C70 74 72 86 76 96 L60 92 C62 80 62 66 60 58z" fill="#3a1030"/>
      <path d="M36 40 L41 30 L46 38 L50 26 L54 38 L59 30 L64 40z" fill="#e7c063"/>
      <circle cx="45" cy="51" r="1.6" fill="#d78cff"/><circle cx="55" cy="51" r="1.6" fill="#d78cff"/>
      <path d="M46 58 q4 3 8 0" stroke="#d74a7a" stroke-width="1.6" fill="none"/>
      <path d="M78 14 a10 10 0 1 0 6 17 a8 8 0 1 1 -6 -17z" fill="#f2e8d2"/>`,
    mordred: `${bust('#14080b')}
      <path d="M33 44 L30 22 L40 36 L44 24 L50 36 L56 24 L60 36 L70 22 L67 44z" fill="#1d1014" stroke="#c4404c" stroke-width="1.8"/>
      <path d="M33 44h34" stroke="#c4404c" stroke-width="3"/>
      <path d="M43 52 l4 1M57 52 l-4 1" stroke="#ff4d5e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M18 96 C30 74 70 74 82 96" fill="none" stroke="#6b1d29" stroke-width="4"/>`,
    oberon: `${bust('#14080b')}
      <path d="M26 70 C26 28 40 18 50 18 C60 18 74 28 74 70 L64 76 L36 76z" fill="#1e2430" stroke="#4a5568" stroke-width="1.5"/>
      <ellipse cx="50" cy="56" rx="12" ry="13" fill="#0a0c10"/>
      <ellipse cx="50" cy="55" rx="5" ry="3.2" fill="#9be7a6"/><circle cx="50" cy="55" r="1.8" fill="#0a0c10"/>
      <path d="M38 34 q12 -10 24 0" stroke="#9be7a6" stroke-width="1" fill="none" opacity=".6"/>`,
    minion: `${bust('#14080b')}
      <path d="M33 56 Q33 32 50 32 Q67 32 67 56 L67 64 L33 64z" fill="#3a3f4a" stroke="#c4404c" stroke-width="1.5"/>
      <path d="M50 32 L50 14 M38 36 L30 24 M62 36 L70 24" stroke="#8b93a3" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="38" y="47" width="24" height="5" rx="2" fill="#0a0c10"/><circle cx="44" cy="49.5" r="1.3" fill="#ff4d5e"/><circle cx="56" cy="49.5" r="1.3" fill="#ff4d5e"/>`,
  };
  return (role, cls = '') => {
    const evil = SIDE[role] === 'evil';
    const id = 'pg' + role;
    return `<svg class="portrait ${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx="50%" cy="35%" r="70%">
      <stop offset="0" stop-color="${evil ? '#7a2230' : '#3f6fb5'}"/><stop offset="1" stop-color="${evil ? '#22080d' : '#101c38'}"/></radialGradient>
      <clipPath id="c${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
      <circle cx="50" cy="50" r="48" fill="url(#${id})"/><g clip-path="url(#c${id})">${art[role] || ''}</g>
      <circle cx="50" cy="50" r="48" fill="none" stroke="#e7c063" stroke-width="2.5"/></svg>`;
  };
})();

/* ---------- sound (synthesised, no files) ---------- */
const SFX = (() => {
  let ctx = null, muted = localStorage.getItem('avalon.mute') === '1';
  const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function tone(f, d = .2, type = 'sine', g = .18, at = 0, slide) {
    if (muted) return; const c = ac(); if (!c) return;
    const t0 = c.currentTime + at, o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .015); v.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + d + .05);
  }
  function noise(d = .15, g = .12, at = 0, hp = 1200) {
    if (muted) return; const c = ac(); if (!c) return;
    const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain();
    f.type = 'highpass'; f.frequency.value = hp; v.gain.value = g; s.buffer = b; s.connect(f).connect(v).connect(c.destination); s.start(c.currentTime + at);
  }
  return {
    unlock: ac,
    get muted(){ return muted; },
    toggle(){ muted = !muted; localStorage.setItem('avalon.mute', muted ? '1' : '0'); },
    tap(){ tone(660, .06, 'triangle', .08); },
    flip(){ noise(.09, .15, 0, 2500); tone(420, .08, 'triangle', .06); },
    good(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'triangle', .12, i * .09)); },
    bad(){ tone(110, 1.1, 'sawtooth', .12, 0, 70); tone(165, .9, 'sine', .14, .02, 90); noise(.3, .08, 0, 300); },
    vote(ok){ ok ? (tone(587, .2, 'triangle', .1), tone(880, .3, 'triangle', .1, .12)) : (tone(330, .25, 'square', .06), tone(247, .35, 'square', .06, .14)); },
    horn(){ [392, 392, 523].forEach((f, i) => tone(f, i === 2 ? .7 : .18, 'sawtooth', .07, i * .2)); },
    drum(n = 10){ for (let i = 0; i < n; i++) { tone(80, .12, 'sine', .25, i * .14 * (1 - i / 30)); noise(.05, .05, i * .14 * (1 - i / 30), 800); } },
    win(){ [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .45, 'triangle', .12, i * .14)); },
    lose(){ [392, 349, 311, 262].forEach((f, i) => tone(f, .6, 'sawtooth', .07, i * .22)); },
    pop(){ tone(900, .08, 'sine', .07, 0, 1400); },
  };
})();
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ---------- ambient embers + bursts ---------- */
const FXCANVAS = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'embers'; document.body.prepend(cv);
  const g = cv.getContext('2d'); let W, H, dpr;
  const parts = [];
  function size(){ dpr = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; }
  size(); addEventListener('resize', size);
  const ember = () => ({ x: Math.random() * W, y: H + Math.random() * H * .3, vx: (Math.random() - .5) * .3 * dpr, vy: -(.25 + Math.random() * .6) * dpr, r: (.6 + Math.random() * 1.6) * dpr, a: .15 + Math.random() * .45, c: '231,192,99', life: 1e9, amb: true });
  if (!reduce) for (let i = 0; i < 34; i++) { const e = ember(); e.y = Math.random() * H; parts.push(e); }
  function burst(kind){
    if (reduce) return;
    const cols = kind === 'good' ? ['111,160,235', '231,192,99', '242,232,210'] : kind === 'evil' ? ['196,64,76', '255,120,80', '60,10,15'] : ['231,192,99'];
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2, s = (2 + Math.random() * 7) * dpr;
      parts.push({ x: W / 2, y: H * .38, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3 * dpr, r: (1.5 + Math.random() * 3) * dpr, a: 1, c: cols[i % cols.length], life: 90 + Math.random() * 80, grav: .12 * dpr, sq: Math.random() < .5 });
    }
  }
  let last = 0;
  function loop(ts){
    requestAnimationFrame(loop);
    if (document.hidden || ts - last < 30) return; last = ts;
    g.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; if (p.grav) { p.vy += p.grav; p.vx *= .985; }
      p.life--;
      if (p.amb) { p.x += Math.sin(ts / 900 + p.r) * .2; if (p.y < -10) Object.assign(p, ember()); }
      else if (p.life <= 0 || p.y > H + 20) { parts.splice(i, 1); continue; }
      const al = p.amb ? p.a * (.6 + .4 * Math.sin(ts / 300 + p.x)) : Math.min(1, p.life / 40);
      g.fillStyle = `rgba(${p.c},${al})`;
      if (p.sq) { g.save(); g.translate(p.x, p.y); g.rotate(p.life / 8); g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    }
  }
  if (!reduce) requestAnimationFrame(loop);
  return { burst };
})();

/* ---------- overlay queue ---------- */
const FX = (() => {
  const root = document.createElement('div'); root.id = 'fx'; document.body.appendChild(root);
  const q = []; let busy = false, skip = null;
  root.addEventListener('click', () => skip && skip());
  const wait = ms => new Promise(r => { const id = setTimeout(r, ms); skip = () => { clearTimeout(id); r(); }; });
  async function run(){
    if (busy) return; busy = true;
    while (q.length) { const job = q.shift(); try { await job(); } catch (e) { console.warn(e); } }
    root.innerHTML = ''; root.className = ''; busy = false; skip = null;
  }
  const show = (html, cls = '') => { root.className = 'on ' + cls.split(' ').filter(Boolean).map(c => 'fx-' + c).join(' '); root.innerHTML = `<div class="fxbox">${html}</div><div class="fxskip">${t('tapSkip')}</div>`; };
  const push = fn => { q.push(fn); run(); };
  return {
    get busy(){ return busy; },
    banner(html, cls, ms = 1600, snd){ push(async () => { show(`<div class="fxbanner">${html}</div>`, cls); snd && snd(); await wait(ms); }); },
    start(n){ push(async () => {
      show(`<div class="deal">${Array.from({length:n}, (_, i) => `<div class="dc" style="--i:${i};--n:${n}"></div>`).join('')}</div><div class="fxtitle">${t('dealt')}</div><div class="fxsub">${t('dealtSub')}</div>`, 'start');
      SFX.horn(); buzz(60); await wait(2300);
    }); },
    vote(ev, order, nm){ push(async () => {
      const yes = order.filter(p => ev.votes[p]), no = order.filter(p => !ev.votes[p]);
      show(`<div class="fxtitle ${ev.ok ? 'good' : 'evil'}">${ev.ok ? t('passed') : t('rejected')} <span class="tally">${yes.length} : ${no.length}</span></div>
        <div class="vcols"><div>${yes.map((p, i) => `<span class="vchip yes" style="--i:${i}">✓ ${esc(nm(p))}</span>`).join('')}</div><div>${no.map((p, i) => `<span class="vchip no" style="--i:${i}">✕ ${esc(nm(p))}</span>`).join('')}</div></div>`, 'vote');
      SFX.vote(ev.ok); await wait(2600);
    }); },
    quest(qn, size, fails, success, need2){ push(async () => {
      const cards = shuffle(Array.from({length:size}, (_, i) => i < fails ? 'F' : 'S'));
      show(`<div class="fxsub">${t('quest', qn + 1)}${need2 ? ' · ' + t('twoFails') : ''}</div><div class="qcards">${cards.map((c, i) => `<div class="qc" id="qc${i}"><div class="qin"><div class="qb"></div><div class="qf ${c === 'F' ? 'bad' : 'ok'}">${c === 'F' ? '✕' : '✓'}<small>${c === 'F' ? t('fail') : t('success')}</small></div></div></div>`).join('')}</div><div class="stamp" id="stamp"></div>`, 'quest');
      await wait(700);
      for (let i = 0; i < cards.length; i++) { const el = document.getElementById('qc' + i); if (el) el.classList.add('flip'); SFX.flip(); if (cards[i] === 'F') buzz(40); await wait(cards.length > 3 ? 520 : 650); }
      const st = document.getElementById('stamp'); if (st) { st.className = 'stamp in ' + (success ? 'good' : 'evil'); st.textContent = success ? t('questOk') : t('questFail'); }
      success ? SFX.good() : SFX.bad(); buzz(success ? [30, 40, 30] : [200]); FXCANVAS.burst(success ? 'good' : 'evil');
      await wait(2200);
    }); },
    assassin(name, hit){ push(async () => {
      show(`<div class="fxsub">${t('assTitle')}</div><div class="dagger">${ICON.dagger}</div><div class="fxtitle">${esc(t('assPoints', name))}</div>`, 'assassin');
      SFX.drum(12); await wait(2200);
      show(`<div class="fxtitle ${hit ? 'evil' : 'good'}">${esc(hit ? t('isMerlin', name) : t('notMerlin', name))}</div>`, 'assassin');
      hit ? SFX.bad() : SFX.good(); buzz(hit ? 300 : [40, 40, 40]); await wait(1800);
    }); },
    over(V, nm, mineWin){ push(async () => {
      const roles = V.order.map(p => `<div class="og ${SIDE[V.roles[p]]}">${PORTRAIT(V.roles[p])}<b>${esc(nm(p))}</b><span>${t(V.roles[p])}</span></div>`).join('');
      show(`<div class="fxtitle big ${V.winner}">${V.winner === 'good' ? t('goodWins') : t('evilWins')}</div>
        ${mineWin === null ? '' : `<div class="fxsub">${mineWin ? t('youWin') : t('youLose')}</div>`}
        <div class="ogrid">${roles}</div>`, 'over ' + V.winner);
      FXCANVAS.burst(V.winner); (mineWin === false ? SFX.lose : SFX.win)(); buzz([60, 60, 120]);
      await wait(9000);
    }); },
  };
})();
