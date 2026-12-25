(() => {
  const dialog = document.querySelector('#film-dialog');
  const player = dialog.querySelector('video');
  let trigger;
  function close() { dialog.close(); }
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    player.pause();
    trigger?.focus({preventScroll:true});
  });
  function mount() {
    const content = document.querySelector('#work [data-framer-name="Content"]');
    if (!content || content.querySelector('#founder-film')) return;
    const film = document.querySelector('#film-template').content.firstElementChild.cloneNode(true);
    const cover = film.querySelector('.film-cover');
    const preview = cover.querySelector('video');
    function stop() {
      preview.pause();
      cover.classList.remove('previewing');
    }
    cover.onpointerenter = async event => {
      if (event.pointerType !== 'mouse' || dialog.open || navigator.connection?.saveData ||
          !matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return;
      preview.muted = true;
      if (!preview.src) preview.src = '/media/preview.mp4?v=2';
      preview.currentTime = 0;
      try {
        await preview.play();
        if (cover.matches(':hover') && !dialog.open) cover.classList.add('previewing');
        else stop();
      } catch { stop(); }
    };
    cover.onpointerleave = stop;
    film.addEventListener('click', event => {
      const button = event.target.closest('button[data-time]');
      if (!button) return;
      trigger = button;
      stop();
      dialog.showModal();
      if (!player.src) player.src = '/media/founder-film.mp4?v=3';
      player.currentTime = Number(button.dataset.time);
      player.play().catch(() => {});
    });
    content.append(film);
  }
  new MutationObserver(mount).observe(document.querySelector('#main'),{subtree:true,childList:true});
  mount();
})();