(() => {
  const flows = [...document.querySelectorAll('.mobile-flow')]
    .filter(flow => flow.querySelector('[data-flow-from]'));
  if (!flows.length) return;
  const mobile = matchMedia('(max-width: 720px)');
  const ns = 'http://www.w3.org/2000/svg';
  const overlays = new WeakMap();
  let pending = false;

  function draw() {
    pending = false;
    flows.forEach(flow => {
      if (!mobile.matches) {
        overlays.get(flow)?.remove();
        overlays.delete(flow);
        return;
      }
      const bounds = flow.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      let svg = overlays.get(flow);
      if (!svg) {
        svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'mobile-flow__arrows');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        flow.append(svg);
        overlays.set(flow, svg);
      }
      svg.replaceChildren();
      svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
      const steps = new Map([...flow.querySelectorAll('[data-flow-screen]')]
        .map(step => [step.dataset.flowScreen, step]));
      flow.querySelectorAll('[data-flow-from][data-flow-to]').forEach(connection => {
        const from = steps.get(connection.dataset.flowFrom);
        const to = steps.get(connection.dataset.flowTo);
        if (!from || !to) return;
        const source = from.querySelector('.mobile-flow__screen').getBoundingClientRect();
        const target = to.querySelector('.mobile-flow__screen').getBoundingClientRect();
        // Only bridge the empty gap. Both ends stay 8px outside the images and captions.
        const startY = from.getBoundingClientRect().bottom - bounds.top + 8;
        const endY = target.top - bounds.top - 8;
        if (endY - startY < 12) return;
        const ratio = Number(connection.dataset.flowX);
        const startX = source.left - bounds.left + source.width * ratio;
        const endX = target.left - bounds.left + target.width * ratio;
        const middleY = (startY + endY) / 2;
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', `M ${startX} ${startY} C ${startX} ${middleY} ${endX} ${middleY} ${endX} ${endY}`);
        path.setAttribute('data-flow-route', 'true');
        svg.append(path);
      });
    });
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(draw);
  flows.forEach(flow => {
    observer.observe(flow);
    flow.querySelectorAll('.mobile-flow__screen').forEach(image => image.addEventListener('load', schedule));
  });
  mobile.addEventListener('change', schedule);
  document.fonts.ready.then(schedule);
  schedule();
})();
