(() => {
  const dialog = document.querySelector('#film-dialog');
  const player = dialog.querySelector('video');
  let trigger, chapterSource, requestId = 0;
  const filmUrl = '/media/founder-film.mp4?v=3';
  // Some static hosts ignore byte ranges. A local blob supports accurate seeks.
  function seekableSource() {
    if (!chapterSource) {
      chapterSource = fetch(filmUrl).then(response => {
        if (!response.ok) throw new Error('Film unavailable');
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)).catch(error => {
        chapterSource = undefined;
        throw error;
      });
    }
    return chapterSource;
  }
  function close() { dialog.close(); }
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    requestId++;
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
    film.addEventListener('click', async event => {
      const button = event.target.closest('button[data-time]');
      if (!button) return;
      trigger = button;
      stop();
      dialog.showModal();
      const id = ++requestId;
      const time = Number(button.dataset.time);
      if (time && !player.src.startsWith('blob:')) {
        dialog.setAttribute('aria-busy', 'true');
        dialog.style.cursor = 'progress';
        try {
          const src = await seekableSource();
          if (id !== requestId || !dialog.open) return;
          player.src = src;
        } catch {
          if (id !== requestId || !dialog.open) return;
          player.src = filmUrl;
        } finally {
          dialog.removeAttribute('aria-busy');
          dialog.style.cursor = '';
        }
      } else if (!player.src) player.src = filmUrl;
      player.currentTime = time;
      player.play().catch(() => {});
    });
    content.append(film);
  }
  new MutationObserver(mount).observe(document.querySelector('#main'),{subtree:true,childList:true});
  mount();
})();