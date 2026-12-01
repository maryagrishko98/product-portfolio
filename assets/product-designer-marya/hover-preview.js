const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

document.querySelectorAll('[data-hover-preview]').forEach(card => {
  const video = card.querySelector('video');
  let mouseOver = false;

  function preparePreview() {
    if (!desktop.matches || video.hasAttribute('src')) return;
    video.preload = 'auto';
    video.src = video.dataset.src;
  }

  function syncPlayback() {
    if (!desktop.matches || !mouseOver || document.hidden) {
      video.pause();
      return;
    }
    preparePreview();
    video.play().catch(() => {
      // Keep the poster visible if the browser cannot start playback.
    });
  }

  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    mouseOver = true;
    syncPlayback();
  });
  card.addEventListener('pointerleave', () => {
    mouseOver = false;
    syncPlayback();
  });
  video.addEventListener('playing', () => {
    if (!desktop.matches || !mouseOver || document.hidden) {
      video.pause();
      return;
    }
    video.classList.add('is-visible');
  });
  desktop.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) preparePreview();
    }, { rootMargin: '320px' });
    observer.observe(card);
  }
});
