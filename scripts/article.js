(() => {
  const sources = document.getElementById('sources');
  if (!sources) return;

  const article = sources.closest('article');
  const wide = matchMedia('screen and (min-width: 1100px)');
  // Keep the initial anchor even when a later citation updates the return link.
  const notes = Array.from(sources.querySelectorAll('li'), note => ({
    note, anchor: document.getElementById(note.querySelector('.backlink').hash.slice(1))
  }));

  function positionNotes() {
    sources.classList.toggle('margin-notes', wide.matches);
    if (!wide.matches) return;
    const origin = article.getBoundingClientRect().top;
    const nextFree = [0, 0];
    // Read everything before setting positions. Track collisions in each margin.
    const positions = notes.map(({ anchor, note }, index) => {
      const side = index % 2;
      const y = Math.max(nextFree[side], anchor.getBoundingClientRect().top - origin);
      nextFree[side] = y + note.offsetHeight + 24;
      return Math.round(y);
    });
    notes.forEach(({ note }, index) => note.style.setProperty('--note-top', positions[index] + 'px'));
  }

  positionNotes();
  document.fonts.ready.then(positionNotes);
  window.addEventListener('resize', positionNotes);
  window.addEventListener('pageshow', positionNotes);
  new ResizeObserver(positionNotes).observe(article);
})();
