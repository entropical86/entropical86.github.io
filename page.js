// The songs play inside their own tile, the reels open in a pop-up.
{
  const WIDGET = 'https://w.soundcloud.com';
  const reel = document.getElementById('reel'), video = reel.querySelector('video');
  const players = []; // the SoundCloud players that are open
  const pauseAll = except => { for (const p of players) if (p !== except) p.contentWindow.postMessage(JSON.stringify({ method: 'pause' }), WIDGET); };

  // Nothing loads from SoundCloud until somebody presses play. Without script the button simply opens the track there.
  for (const play of document.querySelectorAll('.play')) play.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    pauseAll();
    const box = document.createElement('iframe');
    box.title = 'SoundCloud player: ' + play.dataset.track;
    box.allow = 'autoplay; encrypted-media';
    box.src = WIDGET + '/player/?url=' + encodeURIComponent(play.href) + '&color=%23c9449c&auto_play=true&hide_related=true&show_comments=false&show_teaser=false&show_artwork=false';
    players.push(box);
    play.closest('.song').querySelector('div').replaceWith(box);
    box.focus({ preventScroll: true });
  });
  // one thing sounds at a time
  addEventListener('message', e => {
    const box = e.origin === WIDGET && players.find(p => p.contentWindow === e.source);
    if (!box) return;
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (m.method === 'ready') box.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'play' }), WIDGET);
    if (m.method === 'play') pauseAll(box);
  });

  for (const b of document.querySelectorAll('.watch')) b.addEventListener('click', () => {
    pauseAll();
    video.poster = b.dataset.poster; video.src = b.dataset.src;
    video.setAttribute('aria-label', 'Reel for ' + b.dataset.track);
    reel.showModal();
    video.play().catch(() => {});
  });
  reel.querySelector('button').addEventListener('click', () => reel.close());
  reel.addEventListener('click', e => { if (e.target === reel) reel.close(); });
  reel.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
}
