(() => {
  const flows = [...document.querySelectorAll('.mobile-flow')];
  if (!flows.length) return;
  const mobile = matchMedia('(max-width: 720px)');
  const ns = 'http://www.w3.org/2000/svg';
  const overlays = new WeakMap();
  let pending = false;

  function svgNode(tag, attributes = {}) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  // A rounded orthogonal route matches the thin, open arrowheads in the source diagrams.
  function connect(svg, start, end, rail, marker) {
    const direction = Math.sign(end.y - start.y) || 1;
    const radius = Math.min(12, Math.abs(rail - start.x) / 2, Math.abs(end.x - rail) / 2, Math.abs(end.y - start.y) / 3);
    const out = Math.sign(rail - start.x) || 1;
    const incoming = Math.sign(end.x - rail) || -1;
    const path = svgNode('path', {
      d: `M ${start.x} ${start.y} H ${rail - out * radius} Q ${rail} ${start.y} ${rail} ${start.y + direction * radius} V ${end.y - direction * radius} Q ${rail} ${end.y} ${rail + incoming * radius} ${end.y} H ${end.x}`,
      'marker-end': `url(#${marker})`,
      'data-flow-route': 'true',
    });
    svg.append(path);
  }

  function draw() {
    pending = false;
    flows.forEach((flow, index) => {
      if (!mobile.matches) {
        overlays.get(flow)?.remove();
        overlays.delete(flow);
        return;
      }
      const bounds = flow.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      let svg = overlays.get(flow);
      if (!svg) {
        svg = svgNode('svg', { class: 'mobile-flow__arrows', 'aria-hidden': 'true', focusable: 'false' });
        flow.append(svg);
        overlays.set(flow, svg);
      }
      svg.replaceChildren();
      svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
      const markerId = `mobile-flow-head-${index}`;
      const defs = svgNode('defs');
      const marker = svgNode('marker', { id: markerId, viewBox: '-1 -6 9 12', refX: '7', refY: '0', markerWidth: '9', markerHeight: '12', markerUnits: 'userSpaceOnUse', orient: 'auto' });
      marker.append(svgNode('path', { d: 'M 1 -5 L 7 0 L 1 5' }));
      defs.append(marker);
      svg.append(defs);
      const steps = new Map([...flow.querySelectorAll('[data-flow-screen]')].map(step => [step.dataset.flowScreen, step]));
      const point = (step, coordinates) => {
        const image = step.querySelector('.mobile-flow__screen').getBoundingClientRect();
        const [x, y] = coordinates.split(' ').map(Number);
        return { x: image.x - bounds.x + image.width * x, y: image.y - bounds.y + image.height * y };
      };
      flow.querySelectorAll('[data-flow-note][data-flow-point]').forEach(note => {
        const side = note.dataset.flowSide;
        const rect = note.getBoundingClientRect();
        const step = note.closest('[data-flow-screen]');
        const [x, y] = note.dataset.flowPoint.split(' ').map(Number);
        // Left-hand captions address the left edge of the same feature, without crossing its text.
        const target = point(step, `${side === 'left' ? .025 : x} ${y}`);
        const caption = { x: side === 'left' ? rect.left - bounds.left - 3 : rect.right - bounds.left + 3, y: rect.top - bounds.top + rect.height / 2 };
        const rail = side === 'left' ? 8 : bounds.width - 12;
        if (note.dataset.flowDirection === 'from-screen') connect(svg, target, caption, rail, markerId);
        else connect(svg, caption, target, rail, markerId);
      });
      flow.querySelectorAll('[data-flow-from][data-flow-to]').forEach(connection => {
        const from = steps.get(connection.dataset.flowFrom);
        const to = steps.get(connection.dataset.flowTo);
        if (!from || !to) return;
        const start = point(from, connection.dataset.flowStart);
        const end = point(to, connection.dataset.flowEnd);
        connect(svg, start, end, connection.dataset.flowSide === 'left' ? 4 : bounds.width - 5, markerId);
      });
    });
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(schedule);
  flows.forEach(flow => {
    observer.observe(flow);
    flow.querySelectorAll('.mobile-flow__screen').forEach(image => image.addEventListener('load', schedule));
  });
  mobile.addEventListener('change', schedule);
  document.fonts.ready.then(schedule);
  schedule();
})();
