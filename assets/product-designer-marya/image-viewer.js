(() => {
  const links = document.querySelectorAll('.story__art > a, .mobile-flow__screen-link');
  if (!links.length) return;
  const viewer = document.createElement('dialog');
  if (typeof viewer.showModal !== 'function') return;
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', 'Просмотр схемы');
  viewer.innerHTML = `
    <div class="image-viewer__header">
      <p>Просмотр изображения</p>
      <button type="button" data-close autofocus>Закрыть</button>
    </div>
    <div class="image-viewer__tools">
      <button type="button" data-zoom-out aria-label="Уменьшить изображение">−</button>
      <p>Двигайте изображение в&nbsp;стороны<br>или меняйте масштаб</p>
      <button type="button" data-zoom-in aria-label="Увеличить изображение">+</button>
    </div>
    <div class="image-viewer__canvas" tabindex="0" aria-label="Увеличенное изображение; можно прокручивать">
      <img alt="">
    </div>`;
  document.body.append(viewer);
  const canvas = viewer.querySelector('.image-viewer__canvas');
  const image = viewer.querySelector('img');
  const minus = viewer.querySelector('[data-zoom-out]');
  const plus = viewer.querySelector('[data-zoom-in]');
  let scale = 1;
  let previousScroll = 0;

  function resize(next) {
    const previous = scale;
    scale = Math.max(.3, Math.min(2.5, next));
    const left = (canvas.scrollLeft + canvas.clientWidth / 2) * scale / previous;
    const top = (canvas.scrollTop + canvas.clientHeight / 2) * scale / previous;
    image.style.width = `${1200 * scale}px`;
    canvas.scrollLeft = left - canvas.clientWidth / 2;
    canvas.scrollTop = top - canvas.clientHeight / 2;
    minus.disabled = scale <= .3;
    plus.disabled = scale >= 2.5;
  }

  links.forEach(link => link.addEventListener('click', event => {
    if (!matchMedia('(max-width: 720px)').matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    const title = link.dataset.viewerTitle || image.alt;
    viewer.querySelector('.image-viewer__header p').textContent = title;
    viewer.setAttribute('aria-label', title);
    scale = 1;
    image.style.width = '1200px';
    minus.disabled = false;
    plus.disabled = false;
    previousScroll = window.scrollY;
    viewer.showModal();
    document.body.classList.add('has-image-viewer');
    canvas.scrollTo(0, 0);
  }));

  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  minus.addEventListener('click', () => resize(scale / 1.25));
  plus.addEventListener('click', () => resize(scale * 1.25));
  viewer.addEventListener('close', () => {
    document.body.classList.remove('has-image-viewer');
    window.scrollTo(0, previousScroll);
  });
  const mobile = matchMedia('(max-width: 720px)');
  mobile.addEventListener('change', () => { if (!mobile.matches && viewer.open) viewer.close(); });
})();
