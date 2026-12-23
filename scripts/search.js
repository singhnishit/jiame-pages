(() => {
  const box = document.querySelector('.search-box');
  const input = box.querySelector('input');
  const description = box.querySelector('textarea');
  const [regular, intelligent] = box.querySelectorAll('button');
  const help = document.querySelector('.search-help');
  const results = document.querySelector('.results');
  const heading = results.querySelector('h1');
  const normalize = text => text.trim().toLowerCase().replace(/[-‐‑–\s]+/g, ' ');
  const entries = [...results.querySelectorAll('.listing')].map(row => ({
    row, title: normalize(row.querySelector('a').textContent), alias: normalize(row.dataset.alias || '')
  }));

  function grow() {
    if (description.hidden) return;
    description.style.height = 'auto';
    description.style.height = description.scrollHeight + 'px';
  }

  function update() {
    const query = normalize(input.value);
    if (!description.hidden) {
      grow();
      help.hidden = false;
      results.hidden = true;
      return;
    }
    help.hidden = Boolean(query);
    results.hidden = !query;
    if (!query) return;
    let count = 0;
    for (const { row, title, alias } of entries) {
      const matches = query.length === 1 ? title.startsWith(query) : title.includes(query) || alias.includes(query);
      row.hidden = !matches;
      if (matches) count++;
    }
    heading.textContent = count + (count === 1 ? ' Result' : ' Results');
  }

  function setMode(expand) {
    if (input.hidden !== expand) {
      if (expand) description.value = input.value;
      else input.value = description.value.replace(/\r?\n/g, ' ');
    }
    box.classList.toggle('intelligent', expand);
    input.hidden = expand;
    description.hidden = !expand;
    regular.setAttribute('aria-pressed', String(!expand));
    intelligent.setAttribute('aria-pressed', String(expand));
    update();
    (expand ? description : input).focus({ preventScroll: true });
  }

  regular.addEventListener('click', () => setMode(false));
  intelligent.addEventListener('click', () => setMode(true));
  box.addEventListener('input', update);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      input.value = '';
      update();
    }
  });
  window.addEventListener('pageshow', update);
  window.addEventListener('resize', grow);
  document.fonts.ready.then(grow);
  update();
})();
