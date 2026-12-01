(() => {
  const flows = [...document.querySelectorAll('.mobile-flow')]
    .filter(flow => flow.querySelector('[data-flow-from]'));
  if (!flows.length) return;
  flows.forEach(flow => flow.classList.add('mobile-flow--linked'));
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
        // A rounded hook based on Vector 2505.svg: only the straight middle
        // grows with the layout. Stroke, radii and arrowhead remain in CSS pixels.
        const startY = source.top - bounds.top + source.height * Number(connection.dataset.flowFromY);
        const endY = target.top - bounds.top + target.height * Number(connection.dataset.flowToY);
        const startX = connection.dataset.flowFromX
          ? source.left - bounds.left + source.width * Number(connection.dataset.flowFromX)
          : source.right - bounds.left + Number(connection.dataset.flowStartOffset || 0);
        const endX = target.right - bounds.left + 5;
        const wide = flow.classList.contains('mobile-flow--wide');
        const railX = bounds.width - (wide ? 2 : 12);
        const topRadius = Math.min(wide ? 12 : 27.893, railX - startX);
        const bottomRadius = Math.min(wide ? 12 : 20, railX - endX);
        if (topRadius <= 0 || bottomRadius <= 0 || endY - startY < topRadius + bottomRadius) return;
        const head = wide ? 4 : 6.34;
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', `M ${startX} ${startY} H ${railX - topRadius}
          A ${topRadius} ${topRadius} 0 0 1 ${railX} ${startY + topRadius}
          V ${endY - bottomRadius}
          A ${bottomRadius} ${bottomRadius} 0 0 1 ${railX - bottomRadius} ${endY}
          H ${endX} M ${endX + head} ${endY - head} L ${endX} ${endY} L ${endX + head} ${endY + head}`);
        path.setAttribute('data-flow-route', `${connection.dataset.flowFrom}:${connection.dataset.flowTo}`);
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
