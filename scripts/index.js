(() => {
  const toggle = document.querySelector('.filter-toggle');
  const panel = document.getElementById('filter-list');
  const options = [...panel.querySelectorAll('.filter-option')];
  const label = toggle.querySelector('span');
  const alphabet = document.querySelector('.alphabet');
  const empty = document.querySelector('.empty');
  // Start with the full static list. Only visibility and grid spans change.
  const catalogue = [...alphabet.querySelectorAll('.letter')].map(section => ({
    section,
    rows: [...section.querySelectorAll('.listing')].map(row => ({
      row,
      tags: new Set(row.dataset.tags.split(' '))
    }))
  }));

  function apply(selected) {
    const choices = new Map();
    const labels = [];
    for (const option of options) {
      const { group, key } = option.dataset;
      const active = selected.has(key);
      option.setAttribute('aria-pressed', String(active));
      if (!active) continue;
      const name = option.querySelector('span').textContent;
      labels.push(name);
      if (!choices.has(group)) choices.set(group, []);
      choices.get(group).push(key);
    }
    label.textContent = labels.join(', ') || 'No filters selected';
    toggle.classList.toggle('active', labels.length > 0);
    const groups = [...choices.values()];
    let visible = 0;
    for (const { section, rows } of catalogue) {
      let matches = 0;
      for (const { row, tags } of rows) {
        row.hidden = !groups.every(group => group.some(tag => tags.has(tag)));
        if (!row.hidden) matches++;
      }
      section.hidden = matches === 0;
      if (matches) section.style.setProperty('--rows', matches);
      visible += matches;
    }
    empty.hidden = visible > 0;
    alphabet.hidden = !visible;
  }

  function restore() {
    const params = new URLSearchParams(location.hash.slice(1));
    apply(new Set(params.getAll('tag')));
  }

  function showPanel(show) {
    toggle.setAttribute('aria-expanded', String(show));
    panel.hidden = !show;
  }

  toggle.addEventListener('click', () => showPanel(panel.hidden));
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    showPanel(false);
    toggle.focus();
  });
  panel.addEventListener('click', event => {
    const button = event.target.closest('.filter-option');
    if (!button) return;
    const selected = new Set(options.filter(option => option.getAttribute('aria-pressed') === 'true')
      .map(option => option.dataset.key));
    const key = button.dataset.key;
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    apply(selected);
    const params = new URLSearchParams();
    for (const tag of selected) params.append('tag', tag);
    const hash = params.size ? '#' + params : '';
    try {
      history.replaceState(null, '', location.href.split('#')[0] + hash);
    } catch {
      // Some file:// browsers restrict the history API.
      location.hash = hash;
    }
  });
  window.addEventListener('hashchange', restore);
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  restore();
})();
