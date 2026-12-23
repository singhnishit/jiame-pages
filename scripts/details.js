(() => {
  const panel = document.getElementById('details');
  const label = panel.querySelector('strong');
  const text = panel.querySelector('p');
  const triggers = '[data-info], [role="doc-noteref"], .filter-option';
  let source;
  let reading;
  let pinned = false;
  let timer;

  function close() {
    clearTimeout(timer);
    reading?.classList.remove('reading');
    reading = null;
    if (source?.hasAttribute('data-info')) source.setAttribute('aria-expanded', 'false');
    source = null;
    pinned = false;
    panel.hidden = true;
  }

  function position() {
    const anchor = source.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const filter = source.classList.contains('filter-option');
    const rightSide = filter && innerWidth - anchor.right > width + 24;
    const leftSide = filter && !rightSide && anchor.left > width + 24;
    const left = rightSide ? anchor.right + 8 : leftSide ? anchor.left - width - 8
      : anchor.left + (anchor.width - width) / 2;
    const below = anchor.bottom + 8;
    const top = rightSide || leftSide ? Math.min(anchor.top, innerHeight - height - 12)
      : below + height + 12 <= innerHeight ? below : anchor.top - height - 8;
    panel.style.left = Math.max(12, Math.min(left, document.documentElement.clientWidth - width - 12)) + 'px';
    panel.style.top = Math.max(12, top) + 'px';
  }

  function show(button) {
    clearTimeout(timer);
    if (source === button) return;
    close();
    source = button;
    const citation = button.getAttribute('role') === 'doc-noteref';
    label.hidden = citation;
    if (citation) {
      const ref = document.getElementById(button.hash.slice(1));
      const rect = ref.getBoundingClientRect();
      if (ref.closest('.margin-notes') && rect.top >= 0 && rect.bottom <= innerHeight) {
        reading = ref;
        reading.classList.add('reading');
        return;
      }
      panel.setAttribute('aria-labelledby', button.id);
      text.replaceChildren(ref.querySelector('span').cloneNode(true));
    } else {
      panel.setAttribute('aria-labelledby', label.id);
      label.textContent = button.getAttribute('aria-label') || button.textContent.trim();
      text.textContent = button.dataset.info || button.getAttribute('aria-description');
      if (button.hasAttribute('data-info')) button.setAttribute('aria-expanded', 'true');
    }
    panel.hidden = false;
    position();
  }

  function delayClose() {
    if (!pinned) timer = setTimeout(close, 140);
  }

  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    if (panel.contains(event.target)) clearTimeout(timer);
    const button = event.target.closest(triggers);
    if (button?.matches('.filter-option') && !event.target.closest('.glyph')) return;
    if (button && !pinned) show(button);
  });
  document.addEventListener('pointerout', event => {
    if (!source || event.pointerType === 'touch') return;
    if (source.contains(event.relatedTarget) || panel.contains(event.relatedTarget)) return;
    if (source.contains(event.target) || panel.contains(event.target)) delayClose();
  });
  document.addEventListener('focusin', event => {
    if (!panel.contains(event.target) && event.target !== source) close();
    if (event.target.matches(triggers) && event.target.matches(':focus-visible')) show(event.target);
  });
  document.addEventListener('focusout', event => {
    if ((event.target === source || panel.contains(event.target)) && !panel.contains(event.relatedTarget)) close();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest(triggers);
    if (button?.hasAttribute('data-info')) {
      if (button === source && pinned) close();
      else {
        show(button);
        pinned = true;
      }
    } else if (!panel.contains(event.target)) {
      if (button?.matches('[role="doc-noteref"]')) {
        const ref = document.getElementById(button.hash.slice(1));
        ref.querySelector('.backlink').href = '#' + button.id;
      }
      close();
    }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  window.addEventListener('resize', close);
  window.addEventListener('scroll', close, { passive: true });
  window.addEventListener('pagehide', close);
})();
