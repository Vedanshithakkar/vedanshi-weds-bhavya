/* Wedding details: edit here */
const PARK = { name: 'S R Park', map: 'https://share.google/XgoSsEjFiKBiwTZUL' };
const RSVP_WHATSAPP = '';   // country code + number, no + or spaces. Empty: the guest picks the chat.
const SONG = 'Wm4KBCU7AXs';   // YouTube id: Mangal Rang, official T-Series audio. Empty: only the soft santoor music.
const SONG_START = 167;        // seconds to skip at the beginning, also when it repeats
const DAY = '2027-02-27T';
/* sky = light in the sky, 0 dawn to 1 night. Meals have meal: 1. start/end only for fixed times. */
const STOPS = [
  { sky: .1, gu: 'ગણેશ સ્થાપના', name: 'Ganesh Sthapana', time: '8:00 AM', home: 1, txt: 'We begin at home, with Lord Ganesha’s blessings.', img: 'g-16', p: '52% 50%', start: '08:00', end: '09:00' },
  { sky: .2, meal: 1, name: 'Breakfast', time: '9:00 AM' },
  { sky: .3, gu: 'મંડપ મુહૂર્ત', name: 'Mandap Muhurat', time: 'After breakfast', txt: 'The mandap is blessed, ready for the evening.', img: 'g-01', p: '50% 25%' },
  { sky: .4, gu: 'હલ્દી · પીઠી', name: 'Haldi', time: 'After Mandap Muhurat', txt: 'Turmeric, laughter and blessings from the whole family.', img: 'g-03', p: '50% 40%' },
  { sky: .48, gu: 'ગરબા · ડાન્સ', name: 'Garba & Dance', time: 'After Haldi', txt: 'Dhol, garba and dancing together.', img: 'g-13', p: '50% 30%' },
  { sky: .53, meal: 1, name: 'Lunch', time: '11:45 AM' },
  { sky: .67, gu: 'સગાઈ', name: 'Engagement', time: '5:30 PM', txt: 'The evening opens with a promise.', img: 'r-01', p: '50% 50%', start: '17:30', end: '18:00' },
  { sky: .76, gu: 'રિંગ સેરેમની · જયમાળા', name: 'Ring Ceremony & Jaimala', time: '6:00 PM', txt: 'Rings and garlands, exchanged at sunset.', img: 'r-03', p: '50% 30%', start: '18:00', end: '19:00' },
  { sky: .87, gu: 'હસ્તમેળાપ', name: 'Hast Melap', time: '7:00 PM', txt: 'Two hands joined, for a lifetime.', img: 'g-02', p: '50% 50%', start: '19:00', end: '23:00' },
  { sky: .91, meal: 1, name: 'Dinner', time: '7:30 PM' },
  { sky: 1, gu: 'કન્યા વિદાય', name: 'Kanya Viday', time: '11:00 PM', txt: 'With full hearts, we say goodbye.', img: 'd-07', p: '50% 60%', start: '23:00', end: '23:30' },
];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const amp = t => t.replace(/&/g, '&amp;'), where = s => (s.home ? 'At home' : PARK.name);

const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
if (guest) { $('#dearName').textContent = guest; $('#dear').hidden = false; $('#name').value = guest; }

/* ---------- cabin wall: window openings are cut out, so the live sky shows through ---------- */
{
  const X = [100, 450, 800, 1150, 1500], w = 236, h = 344, y = 278;
  const r = (x, g, f, extra = '') => `<rect x="${x - w / 2 - g}" y="${y - g}" width="${w + g * 2}" height="${h + g * 2}" rx="${104 + g}" fill="${f}" ${extra}/>`;
  $('#wall').innerHTML = `<defs>
    <linearGradient id="a" x2="0" y2="1"><stop stop-color="#c9c3b9"/><stop offset=".2" stop-color="#e6e2da"/><stop offset=".62" stop-color="#e0dbd2"/><stop offset="1" stop-color="#bdb6ab"/></linearGradient>
    <linearGradient id="b" x1=".1" x2=".7" y2="1"><stop stop-color="#b9b2a7"/><stop offset=".5" stop-color="#dcd7ce"/><stop offset="1" stop-color="#fbf9f5"/></linearGradient>
    <linearGradient id="c" x1=".1" x2=".7" y2="1"><stop stop-color="#8f887d"/><stop offset=".6" stop-color="#c9c3b9"/><stop offset="1" stop-color="#ebe7e0"/></linearGradient>
    <linearGradient id="s" x2="0" y2="1"><stop stop-color="#d9d4cb"/><stop offset=".9" stop-color="#efece6"/><stop offset="1" stop-color="#c8c2b8"/></linearGradient>
    <linearGradient id="p"><stop stop-color="#0000"/><stop offset=".5" stop-color="#0002"/><stop offset=".52" stop-color="#fff6"/><stop offset="1" stop-color="#fff0"/></linearGradient>
    <filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
    <mask id="m"><rect width="1600" height="1000" fill="#fff"/>${X.map(x => r(x, 0, '#000')).join('')}</mask>
    ${X.map((x, i) => `<clipPath id="k${i}">${r(x, 1, '#000')}</clipPath>`).join('')}</defs>
    ${X.map((x, i) => `<g clip-path="url(#k${i})"><g ${i === 2 ? 'id="shade"' : `transform="translate(0 ${[-120, -230, 0, -190, -90][i]})"`}><rect x="${x - 125}" y="${y - 10}" width="250" height="${h - 34}" fill="url(#s)"/>${[...Array(12)].map((_, j) => `<path d="M${x - 125} ${y + 16 + j * 25}h250" stroke="#b9b2a6" stroke-opacity=".5"/>`).join('')}<rect x="${x - 34}" y="${y + h - 66}" width="68" height="9" rx="4.5" fill="#a59e92"/></g></g>`).join('')}
    <g mask="url(#m)"><rect width="1600" height="1000" fill="url(#a)"/>${[275, 625, 975, 1325].map(x => `<rect x="${x - 5}" width="10" height="1000" fill="url(#p)"/>`).join('')}
    ${X.map(x => `<g>${r(x, 50, '#7d766b', 'opacity=".34" filter="url(#f)" transform="translate(6 16)"')}${r(x, 46, 'url(#b)')}${r(x, 30, '#eeebe5')}${r(x, 17, 'url(#c)')}${r(x, 6, '#6f695f')}</g>`).join('')}</g>`;
}

/* ---------- stops ---------- */
const utc = t => new Date(`${DAY}${t}:00+05:30`).toISOString().replace(/[-:]|\.\d{3}/g, '');
const gcal = s => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: `${s.name} · Vedanshi & Bhavya`, dates: `${utc(s.start)}/${utc(s.end)}`, location: where(s), details: s.home ? '' : `Map: ${PARK.map}`, ctz: 'Asia/Kolkata' })}`;
$('#stops').innerHTML = STOPS.map((s, i) => `<section class="stop${s.meal ? ' meal' : ''}" data-t="${s.sky}" data-side="${i % 2 ? -1 : 1}"><article class="card">
  ${s.img ? `<span class="win" style="--p:${s.p}"><img src="img/${s.img}.webp" alt="" loading="lazy"></span>` : ''}${s.gu ? `<p class="gu" lang="gu">${s.gu}</p>` : ''}
  <h3>${amp(s.name)}</h3><p class="t">${s.time}</p><p class="x">${where(s)}${s.txt ? `<br>${s.txt}` : ''}</p>
  ${s.meal ? '' : `<p class="links">${s.home ? '' : `<a href="${PARK.map}" target="_blank" rel="noopener">Map</a>`}${s.start ? `<a href="${amp(gcal(s))}" target="_blank" rel="noopener">Add to calendar</a>` : ''}</p>`}</article></section>`).join('');
$('#list').innerHTML = STOPS.map(s => `<li${s.meal ? ' class="m"' : ''}><b>${s.time.replace(/^After .*/, 'Then')}</b><strong>${amp(s.name)}</strong><span>${where(s)}</span></li>`).join('');
$('#which').insertAdjacentHTML('beforeend', STOPS.filter(s => !s.meal).map(s => `<label class="pick"><input type="checkbox" value="${amp(s.name)}" checked><span>${amp(s.name)}</span></label>`).join(''));
$('#map').href = PARK.map;
$('#calAll').onclick = () => {
  const esc = t => t.replace(/[\\,;]/g, m => '\\' + m), now = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vedanshi Bhavya//Wedding//EN', ...STOPS.filter(s => s.start).flatMap((s, i) => ['BEGIN:VEVENT', `UID:vb-sky-${i}@vedanshi-weds-bhavya`, `DTSTAMP:${now}`, `DTSTART:${utc(s.start)}`, `DTEND:${utc(s.end)}`, `SUMMARY:${esc(s.name + ' · Vedanshi & Bhavya')}`, `LOCATION:${where(s)}`, 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'vedanshi-bhavya-wedding.ics'; a.click();
};

/* ---------- photos ---------- */
const G = window.GALLERY || {}, seen = new Set(), pics = [...(G.grid || []), ...(G.reel || []), ...(G.deck || [])].filter(p => !seen.has(p.src) && seen.add(p.src));
$('#row').innerHTML = pics.map((p, i) => `<button type="button" class="win" data-i="${i}" aria-label="Open photo ${i + 1}"><img src="${p.src}" alt="" loading="lazy"></button>`).join('');
let cur = 0; const big = $('#big'), show = i => { cur = (i + pics.length) % pics.length; big.querySelector('img').src = (pics[cur].full || pics[cur].src); };
$('#row').onclick = e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); big.showModal(); } };
$('#bigX').onclick = () => big.close(); $('#bigP').onclick = () => show(cur - 1); $('#bigN').onclick = () => show(cur + 1);
big.onclick = e => { if (e.target === big) big.close(); };
big.onkeydown = e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); };

/* ---------- RSVP and share ---------- */
const form = $('#form'); let seats = 2;
$$('[data-s]').forEach(b => b.onclick = () => { seats = Math.min(20, Math.max(1, seats + +b.dataset.s)); $('#seats').textContent = seats; });
form.onchange = () => form.classList.toggle('no', form.attend.value === 'no');
form.onsubmit = e => {
  e.preventDefault();
  const name = $('#name').value.trim(), yes = form.attend.value === 'yes', msg = $('#msg').value.trim();
  $('#err').textContent = name ? '' : 'Please write your name first.';
  if (!name) return $('#name').focus();
  const t = `RSVP: Vedanshi & Bhavya, 27 Feb 2027\n\nName: ${name}\n` + (yes ? `Joyfully accept\nSeats: ${seats}\nCeremonies: ${$$('#which input:checked').map(i => i.value).join(', ') || 'to decide'}` : 'Sending blessings from afar') + (msg ? `\n\n${msg}` : '');
  window.open(`https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
};
$('#share').onclick = async () => {
  const url = location.origin + location.pathname, text = 'You are invited to the wedding of Vedanshi & Bhavya on 27 February 2027';
  if (navigator.share) return navigator.share({ title: document.title, text, url }).catch(() => {});
  try { await navigator.clipboard.writeText(url); $('#share').textContent = 'Link copied'; } catch { window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank', 'noopener'); }
};

/* ---------- dock ---------- */
const links = $$('.dock a'), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('at', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
links.forEach(a => io.observe($(a.hash)));

/* ---------------- Music: a soft santoor & tanpura in Raag Bhoopali, made live with Web Audio ---------------- */
const Music = (() => {
  let ac, master, delayIn, playing = false, timer = 0, nextT = 0, step = 0, droneT = 0;
  const SA = 293.66; // D4
  const ratio = { S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3 };
  const note = n => { // e.g. "G", ".D" (lower), "S'" (upper)
    let f = SA * ratio[n.replace(/[.']/g, '')];
    if (n.startsWith('.')) f /= 2;
    if (n.endsWith("'")) f *= 2;
    return f;
  };
  // phrase: [note, beats]  — '-' is a rest
  const tune = [
    ['G', 1], ['R', 1], ['S', 1], ['.D', 1], ['S', 1], ['R', 1], ['G', 2],
    ['P', 1], ['G', 1], ['D', 1], ['P', 1], ['G', 1], ['R', 1], ['S', 2],
    ['G', 1], ['P', 1], ['D', 1], ["S'", 2], ['D', 1], ['P', 1], ['G', 1],
    ['R', 1], ['G', 1], ['P', 1], ['G', 1], ['R', 1], ['S', 1], ['.D', 1], ['S', 3], ['-', 1],
  ];
  const beat = 60 / 72;

  const init = () => {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);
    // echo for a sense of space
    delayIn = ac.createGain(); delayIn.gain.value = .28;
    const d = ac.createDelay(1); d.delayTime.value = beat * .75;
    const fb = ac.createGain(); fb.gain.value = .32;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    delayIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
  };
  const pluck = (f, t, gain = .16, decay = 1.6) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .004);
    g.gain.exponentialRampToValueAtTime(.0001, t + decay);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 9, t); lp.frequency.exponentialRampToValueAtTime(f * 2.5, t + .4);
    [[1, 'triangle', 1], [2, 'sine', .35], [3.01, 'sine', .12]].forEach(([m, type, a]) => {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = f * m;
      const og = ac.createGain(); og.gain.value = a;
      o.connect(og).connect(lp); o.start(t); o.stop(t + decay + .05);
    });
    lp.connect(g); g.connect(master); g.connect(delayIn);
  };
  const tanpura = (f, t) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.05, t + .08);
    g.gain.exponentialRampToValueAtTime(.0001, t + 3.6);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 3;
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const o2 = ac.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f * 1.003;
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
    o.start(t); o2.start(t); o.stop(t + 3.7); o2.stop(t + 3.7);
  };
  const schedule = () => {
    const ahead = ac.currentTime + .6;
    while (nextT < ahead) {
      const [n, b] = tune[step % tune.length];
      if (n !== '-') {
        const f = note(n);
        pluck(f, nextT);
        if (b >= 2) for (let k = 1; k < b * 3; k++) pluck(f, nextT + k * beat / 3, .05 * (1 - k / (b * 3)), .5); // santoor tremolo
      }
      nextT += b * beat;
      step++;
    }
    while (droneT < ahead) {
      const seq = [SA * .75 / 2, SA / 2, SA / 2, SA / 4];
      seq.forEach((f, i) => tanpura(f, droneT + i * 1.2));
      droneT += 4.8;
    }
  };
  const start = () => {
    if (!ac) init();
    ac.resume();
    playing = true;
    nextT = droneT = ac.currentTime + .1;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.linearRampToValueAtTime(.55, ac.currentTime + 2);
    clearInterval(timer);
    timer = setInterval(schedule, 150);
    schedule();
    btn.setAttribute('aria-pressed', 'true');
    btn.textContent = 'Pause music';
  };
  const stop = () => {
    playing = false;
    if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(0, ac.currentTime + .6);
    clearInterval(timer);
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = 'Play music';
  };
  const btn = $('#musicBtn');
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else if (playing) ac.resume();
  });
  return { start, stop, get playing() { return playing; } };
})();

/* The song plays in YouTube's own player. If it can't start (offline, blocked), the santoor plays instead. */
const Song = (() => {
  const btn = $('#musicBtn'); let yt, ready = false, want = false, on = false, timer = 0, away = false;
  const label = () => { const p = on || Music.playing; btn.textContent = p ? 'Pause music' : 'Play music'; btn.setAttribute('aria-pressed', p); };
  const santoor = () => { clearTimeout(timer); if (want && !on && !Music.playing) { try { Music.start(); } catch { /* no audio */ } } };
  const go = () => { yt.playVideo(); clearTimeout(timer); timer = setTimeout(santoor, 6000); };
  if (SONG) {
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('song', { videoId: SONG, host: 'https://www.youtube-nocookie.com', playerVars: { playsinline: 1, rel: 0, start: SONG_START, origin: location.origin }, events: {
        onReady: () => { ready = true; if (want) go(); },
        onError: () => { ready = false; $('#songBox').hidden = true; santoor(); },
        onStateChange: e => {
          if (e.data === 0 && want) { yt.seekTo(SONG_START, true); return yt.playVideo(); }                       // loop
          if (e.data === 1) { want = on = true; clearTimeout(timer); if (Music.playing) Music.stop(); }
          if ((e.data === 3 || e.data === -1) && on) { clearTimeout(timer); timer = setTimeout(() => { on = false; santoor(); label(); }, 12000); }   // frozen
          if (e.data === 2) { on = false; if (!away) want = false; }
          label();
        } } });
    };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { $('#songBox').hidden = true; santoor(); }; document.head.append(s);
  } else $('#songBox').hidden = true;
  const start = () => { want = true; if (ready) go(); else if (SONG) timer = setTimeout(santoor, 6000); else santoor(); };
  const stop = () => { want = false; clearTimeout(timer); if (ready) yt.pauseVideo(); if (Music.playing) Music.stop(); on = false; label(); };
  btn.onclick = () => (on || Music.playing ? stop() : start());
  document.addEventListener('visibilitychange', () => {
    if (!ready) return;
    if (document.hidden && on) { away = true; yt.pauseVideo(); } else if (!document.hidden && away) { yt.playVideo(); setTimeout(() => { away = false; }, 800); }
  });
  return { start, stop, get on() { return on; } };
})();

$('#open').onclick = () => {
  scrollTo(0, 0); $('#cabin').classList.add('up');
  Song.start();
  setTimeout(() => { $('#cabin').remove(); document.body.classList.remove('boarding'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 3300);
};
