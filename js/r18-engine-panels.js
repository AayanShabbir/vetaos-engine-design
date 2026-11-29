// The panels are rebuilt by tabs.js, so observe tab activation instead of replacing its handlers.
(() => {
  const ids = ['orbital', 'fleet', 'overview', 'system'];
  const selectors = {
    orbital: '#harness-dock, #harness-inspector',
    fleet: '.v4-fleet-layout > *',
    overview: '.v4-overview-bento > .v4-bento-card',
    system: '.system-product-grid > .v4-system-card'
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const id of ids) {
    const panel = document.getElementById(`panel-${id}`);
    if (!panel) continue;
    const enter = () => {
      const items = panel.querySelectorAll(selectors[id]);
      items.forEach((item, index) => {
        item.classList.remove('r18-enter');
        item.style.setProperty('--r18-index', Math.min(index, 7));
      });
      if (panel.getAttribute('aria-hidden') !== 'false' || reduced.matches) return;
      requestAnimationFrame(() => items.forEach(item => item.classList.add('r18-enter')));
    };
    new MutationObserver(enter).observe(panel, { attributes: true, attributeFilter: ['aria-hidden'] });
    enter();
  }
  document.addEventListener('click', event => {
    if (reduced.matches || !(event.target instanceof Element)) return;
    const target = event.target.closest('#fleet-table-wrap tr.fleet-row, #fleet-grid .v4-fleet-card');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const ring = document.createElement('span');
    ring.className = 'r18-panel-ring';
    ring.setAttribute('aria-hidden', 'true');
    Object.assign(ring.style, {left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`});
    document.body.append(ring);
    ring.addEventListener('animationend', () => ring.remove(), {once: true});
    setTimeout(() => ring.remove(), 500);
  }, true);
})();
