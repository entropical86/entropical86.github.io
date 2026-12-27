// Screaming in the Void: the hair in the artwork dissolves into streams of glowing dots that move at the track's own 136 BPM.
{
  const BPM = 136;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const face = document.getElementById('face'), cv = document.getElementById('dots'), g = cv.getContext('2d');
  // where each strand leaves the picture on the left: height in the 1920 px artwork, and its colour there
  const STRANDS = `60:bd65b9 94:70b0d6 111:65b5d0 128:66b5d3 145:6cb3d3 162:6fb4d5 179:65afd2 196:6db5ce 213:65b0cf 230:60afce 281:dfe5a5 315:e9d5a3 332:e48d84 349:e69383 366:e9927e 383:e1916e 400:ea9580 417:eb9f87 434:f1ac8f 451:e98878 468:e38c78 485:e48879 502:e28c73 519:de8c76 536:d06776 553:b53864 570:da827e 587:d9847d 604:d78079 621:cf649a 638:cf6299 655:cd659a 672:c54a9b 689:d460a7 706:d661a8 723:d860a8 740:d763ac 757:d866ab 774:d764a9 791:7ebfe7 808:a4dbf9 825:88c9e7 842:94d2eb 859:80bfe2 876:71b6d7 893:ba4884 910:b7488a 927:5c8aa2 944:7bc2e2 961:7cc5e5 978:7dc0dd 995:b24886 1012:712e59 1063:6b5caf 1080:ae97db 1165:4e5371 1216:a7956f 1233:b2a072 1250:a7996a 1267:918263 1284:7f7359 1301:81815f 1318:796d55`
    .split(' ').map(s => { const [y, c] = s.split(':'); return { y: +y, c: '#' + c, seed: Math.sin(y * 12.9898) * 43758.5453 % 1 }; });
  let W, H, edge, scale, top, last = 0, seen = true, playing = false, drive = 0;

  for (const s of STRANDS) {
    // one soft dot per strand, drawn once and stamped from then on
    const d = s.dot = document.createElement('canvas'), q = d.getContext('2d');
    d.width = d.height = 32;
    const f = q.createRadialGradient(16, 16, 0, 16, 16, 16);
    f.addColorStop(0, s.c); f.addColorStop(.32, s.c); f.addColorStop(.42, s.c + '50'); f.addColorStop(1, s.c + '00');
    q.fillStyle = f; q.fillRect(0, 0, 32, 32);
  }

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = face.clientWidth, h = face.clientHeight;
    scale = Math.max(w / 1080, h / 1920);
    const [, at] = getComputedStyle(face).objectPosition.split(' ');
    top = (h - 1920 * scale) * parseFloat(at) / 100;
    edge = face.offsetLeft + (w - 1080 * scale) / 2 + 1080 * scale * .1;
  }

  function draw(t) {
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    const beat = t * BPM / 60, hit = Math.pow(1 - beat % 1, 3), far = Math.max(edge, 1), gap = W < 760 ? 8 : 13;
    for (const s of STRANDS) {
      const y0 = top + s.y * scale, shift = (t * (50 + 40 * Math.abs(s.seed)) * (1 + drive * .4)) % gap;
      for (let d = shift; d < far + 20; d += gap) {
        const k = d / far, n = d / 90;
        // calm at the hair, wilder the further into the void
        const swing = Math.min(1, d / 260) * scale * (46 + 50 * k);
        const y = y0 + d * .16 + swing * (Math.sin(n * .9 - t * 1.7 + s.y * .006) + .5 * Math.sin(n * 2.1 - t * 2.6 + s.seed * 6));
        // every beat sends a shock down the strands
        const w1 = d / 620 - beat % 1, w2 = w1 - 1, shock = Math.exp(-w1 * w1 * 60) + Math.exp(-w2 * w2 * 60);
        const a = Math.min(1, d / 40) * (1 - k * .72) * (.62 + .5 * shock * (.6 + drive * .6));
        const r = (3.4 + 3.2 * shock * (.5 + drive) + hit * drive) * (W < 760 ? .8 : 1.25);
        g.globalAlpha = Math.max(0, Math.min(1, a));
        g.drawImage(s.dot, edge - d - r * 2, y - r * 2 - shock * 10 * drive, r * 4, r * 4);
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    // darker under the words
    let f;
    if (W < 760) { f = g.createLinearGradient(0, H * .5, 0, H * .7); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000'); }
    else { f = g.createRadialGradient(0, H, 0, 0, H, edge); f.addColorStop(0, '#000e'); f.addColorStop(.5, '#000b'); f.addColorStop(1, '#0000'); }
    g.fillStyle = f; g.fillRect(0, 0, W, H);
  }

  let looping = false;
  function frame(ms) {
    if (still.matches || !seen || document.hidden) { looping = false; last = 0; if (still.matches) draw(4.1); return; }
    requestAnimationFrame(frame);
    if (last && ms - last < 30) return;
    drive += ((playing ? 1 : 0) - drive) * (last ? Math.min(.1, (ms - last) / 1000) : 0) * 2;
    last = ms;
    draw(ms / 1000);
  }
  const go = () => { if (!looping) { looping = true; requestAnimationFrame(frame); } };
  new ResizeObserver(() => { size(); draw(last ? last / 1000 : 4.1); }).observe(cv);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  still.addEventListener('change', go);

  /* ---------- the player ---------- */
  // Nothing loads from SoundCloud until somebody presses play. Without script the button simply opens the track there.
  const WIDGET = 'https://w.soundcloud.com';
  const play = document.getElementById('play'), dock = document.getElementById('dock');
  const clips = [...document.querySelectorAll('.clip')];
  let box = null;
  const tell = (method, value) => box && box.contentWindow.postMessage(JSON.stringify({ method, value }), WIDGET);
  play.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    for (const c of clips) c.pause();
    if (box) { tell('play'); return; }
    box = document.createElement('iframe');
    box.title = 'SoundCloud player: Screaming in the Void';
    box.allow = 'autoplay; encrypted-media';
    box.src = WIDGET + '/player/?url=' + encodeURIComponent(play.href) + '&color=%23c9449c&auto_play=true&hide_related=true&show_comments=false&show_teaser=false';
    dock.append(box);
    dock.hidden = false;
    document.body.classList.add('docked');
  });
  document.getElementById('shut').addEventListener('click', () => {
    box.remove(); box = null; playing = false; dock.hidden = true;
    document.body.classList.remove('docked');
    play.focus({ preventScroll: true });
  });
  // one thing sounds at a time
  for (const c of clips) c.addEventListener('play', () => { tell('pause'); for (const o of clips) if (o !== c) o.pause(); });
  // While the track plays, the strands hit harder.
  addEventListener('message', e => {
    if (e.origin !== WIDGET || !box || e.source !== box.contentWindow) return;
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (m.method === 'ready') for (const value of ['play', 'pause', 'finish']) tell('addEventListener', value);
    if (m.method === 'play') playing = true;
    if (m.method === 'pause' || m.method === 'finish') playing = false;
  });

  /* ---------- Run ---------- */
  const fire = document.getElementById('fire'), run = document.getElementById('run-clip'), lyrics = document.getElementById('lyrics');
  // the fire burns only while it is on screen, and not for people who ask for less motion
  let burning = true;
  const burn = () => { if (burning && !still.matches) fire.play().catch(() => {}); else fire.pause(); };
  new IntersectionObserver(e => { burning = e[0].isIntersecting; burn(); }).observe(fire);
  still.addEventListener('change', burn);

  document.getElementById('watch').addEventListener('click', () => { run.play().catch(() => {}); });

  // Kicks in run-reel.mp4, measured from the master: [seconds, strength]. The lyrics beside the reel jolt on each one.
  const KICKS = [[10.466, 16], [10.901, 6], [11.336, 6], [11.773, 6], [12.206, 6], [12.645, 6], [13.08, 6], [13.515, 6], [13.953, 6], [14.389, 6], [14.826, 6], [15.263, 6], [15.699, 6], [16.134, 6], [16.571, 6], [17.008, 6], [17.443, 6], [17.88, 6], [18.317, 6], [18.751, 6], [19.189, 6], [19.626, 6], [20.06, 6], [20.498, 6], [20.932, 6], [21.366, 6], [21.805, 6], [22.239, 6], [22.679, 6], [23.112, 6], [23.548, 6], [23.986, 6], [24.422, 11], [24.859, 6], [25.293, 6], [25.729, 6], [26.167, 6], [26.599, 6], [27.036, 6], [27.475, 6], [27.909, 6], [28.343, 6], [28.775, 6], [29.219, 6]];
  function jolt() {
    const t = run.currentTime;
    let x = 0, y = 0;
    if (!still.matches) for (const [i, [at, force]] of KICKS.entries()) {
      const d = t - at;
      if (d < 0 || d > .35) continue;
      const a = force * Math.exp(-d * 14);
      x += a * Math.cos(i * 2.4 + d * 55); y += a * Math.sin(i * 2.4 + d * 62);
    }
    lyrics.style.transform = x || y ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` : '';
    if (!run.paused && !run.ended) requestAnimationFrame(jolt); else lyrics.style.transform = '';
  }
  run.addEventListener('play', () => requestAnimationFrame(jolt));
}
