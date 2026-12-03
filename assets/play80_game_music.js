(() => {
  const games = new Set(['crazyshow','arcade','wheel','dice','flight','ludo','2048','memory']);
  const music = new Audio();
  music.loop = true;
  music.volume = 0.72;
  function sync() {
    const screen = document.body.dataset.play80Screen;
    const muted = (screen === 'ludo' && localStorage.getItem('play80.ludo.sound') === 'off') ||
      (screen === 'crazyshow' && localStorage.getItem('play80.crazy.sound.v35') === 'off');
    if (!games.has(screen) || muted || document.hidden) {
      music.pause();
      return;
    }
    const src = screen === 'flight' ? 'sky_flight_loop.wav' : 'crazy_show_loop.wav';
    if (music.getAttribute('src') !== src) music.src = src;
    if (music.paused) music.play().catch(() => {});
  }
  new MutationObserver(sync).observe(document.body, {attributes:true, attributeFilter:['data-play80-screen']});
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('click', sync);
  sync();
})();
