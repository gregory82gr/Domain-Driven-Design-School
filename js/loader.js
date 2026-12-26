/* Loads the content of a page when it is opened, so that the first visit downloads only the app shell.
   index.html loads the shell; js/pages.js (generated) knows every page by name and says which file holds it.
   The service worker still saves every file in the background, so the whole app works offline. */
window.DDD = window.DDD || {};

(function () {
  /* Shared files, in the order they must run (names are paths under js/, without .js). */
  const PAGE = ['glossary', 'distinctions', 'figures', 'umlkit', 'sources', 'pictures', 'dead-ends'];
  const SHARED = [...PAGE, 'lesson', 'theory', 'origins', 'help', 'labs', 'labs/overview', 'practice'];

  function pageFiles(id) {
    const { section, src, practice } = DDD.pageFiles[id];
    // A project page shows a table of all its sprints, so it needs their files too.
    const project = id.startsWith('lab-') ? DDD.findCatalogEntry(id).group.patterns.map(p => p[0]).filter(x => DDD.pageFiles[x]).map(x => DDD.pageFiles[x].src) : [];
    return [...PAGE, section === 'labs' ? 'labs' : 'lesson', src, ...project, ...(practice ? ['practice', 'practice/' + id] : [])];
  }
  const pagesOf = secId => Object.keys(DDD.pageFiles).filter(id => DDD.pageFiles[id].section === secId);

  /* The files behind a route, as returned by parse() in app.js. */
  function filesFor(r) {
    switch (r.view) {
      case 'pattern': return pageFiles(r.pattern);
      case 'test': return pagesOf(r.section).flatMap(pageFiles).filter(f => !f.startsWith('practice'));
      case 'critical': return Object.keys(DDD.pageFiles).filter(id => DDD.pageFiles[id].section !== 'labs').flatMap(pageFiles).filter(f => !f.startsWith('practice'));
      case 'section': return ['figures', 'umlkit', 'lesson', 'theory', ...(r.section === 'labs' ? ['labs/overview'] : [])];
      case 'distinctions': return ['distinctions'];
      case 'origins': return ['figures', 'umlkit', 'lesson', 'origins'];
      case 'hidden': return ['figures', 'dead-ends'];
      case 'questions': return ['sources'];
      case 'exercises': return ['practice'];
      case 'help': return ['help'];
      case 'about': return ['help', 'glossary'];
      case 'glossary': case 'index': return ['glossary'];
      default: return [];
    }
  }
  const everything = () => [...SHARED, ...Object.keys(DDD.pageFiles).flatMap(pageFiles)];

  const loading = {}; // file -> promise
  const loaded = new Set();
  const missing = files => [...new Set(files)].filter(f => !loaded.has(f));

  function script(file) {
    return loading[file] || (loading[file] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `js/${file}.js`;
      s.async = false; // download together, run in the order given
      s.onload = () => { loaded.add(file); resolve(); };
      s.onerror = () => { s.remove(); reject(new Error(`js/${file}.js could not be loaded`)); };
      document.head.append(s);
    }));
  }
  /* Resolves when all the files have run. After a failure it can be called again: the file that failed
     and the ones after it, which may have needed it, are loaded once more. */
  async function load(files) {
    const list = missing(files);
    const results = await Promise.allSettled(list.map(script));
    const bad = results.findIndex(x => x.status === 'rejected');
    if (bad >= 0) {
      for (const f of list.slice(bad)) { delete loading[f]; loaded.delete(f); }
      throw results[bad].reason;
    }
  }

  DDD.loader = { shared: SHARED, filesFor, everything, missing, load };
})();
