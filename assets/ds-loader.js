// Résolution du namespace composants : _ds_bundle.js si présent, sinon chargement direct des sources .jsx (via Babel).
(function () {
  const LOADER = document.currentScript && document.currentScript.src;
  const cache = {};
  function findNS(names) {
    for (const k of Object.getOwnPropertyNames(window)) {
      try {
        const v = window[k];
        if (v && typeof v === "object" && names.every((n) => typeof v[n] === "function")) return v;
      } catch (e) {}
    }
    return null;
  }
  async function fetchModule(url) {
    if (cache[url]) return cache[url];
    cache[url] = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("AGLoader: " + url + " → " + res.status);
      const src = await res.text();
      let code = window.Babel.transform(src, { presets: [["env", { modules: false }], "react"], filename: url }).code;
      code = code.replace(/import\s+React\s+from\s+["']react["'];?/g, "const React = window.React;");
      const deps = [...code.matchAll(/from\s*["'](\.{1,2}\/[^"']+)["']/g)].map((m) => m[1]);
      for (const dep of [...new Set(deps)]) {
        const blob = await fetchModule(new URL(dep, url).href);
        code = code.split('"' + dep + '"').join(JSON.stringify(blob)).split("'" + dep + "'").join(JSON.stringify(blob));
      }
      return URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    })();
    return cache[url];
  }
  async function load(files) {
    const ns = {};
    for (const f of files) Object.assign(ns, await import(await fetchModule(new URL(f, document.baseURI).href)));
    return ns;
  }
  let bundleP = null;
  function tryBundle() {
    if (!bundleP) bundleP = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = LOADER ? new URL("../_ds_bundle.js", LOADER).href : "_ds_bundle.js";
      s.onload = resolve;
      s.onerror = () => { s.remove(); resolve(); };
      document.head.appendChild(s);
    });
    return bundleP;
  }
  async function boot(names, files) {
    await tryBundle();
    return findNS(names) || load(files);
  }
  window.AGLoader = { boot, load, findNS };
})();
