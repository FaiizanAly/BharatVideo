// Apply the saved appearance before the first paint.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const modes = ['system', 'light', 'dark'];
  let mode = 'system';
  try {
    const saved = localStorage.getItem('bv.theme');
    if (modes.includes(saved)) mode = saved;
  } catch {}
  const theme = document.createElement('button');
  theme.className = 'appearance';
  function apply() {
    root.dataset.theme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    theme.title = 'Theme: ' + mode + ' · Switch to ' + modes[(modes.indexOf(mode)+1)%3];
    theme.setAttribute('aria-label', theme.title);
    const icons = {
      system: '<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8M12 18v3"/>',
      light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
      dark: '<path d="M21 14A9.3 9.3 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z"/>'
    };
    theme.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'+icons[mode]+'</svg>';
  }
  apply();
  system.addEventListener('change', apply);
  theme.onclick = () => {
    mode = modes[(modes.indexOf(mode)+1)%3];
    try { localStorage.setItem('bv.theme',mode); } catch {}
    apply();
  };

  // The red and green channels bend the backdrop inward at the lens rim.
  function lens() {
    if (!CSS.supports('backdrop-filter','url(#rim) blur(12px)') ||
        matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const map = ctx.createImageData(128,128);
    for (let y=0;y<128;y++) for (let x=0;x<128;x++) {
      const bend = n => 128 + 115*Math.sign(64-n)*Math.exp(-Math.min(n,127-n)/6);
      map.data.set([bend(x),bend(y),128,255],4*(y*128+x));
    }
    ctx.putImageData(map,0,0);
    document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="rim" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="${canvas.toDataURL()}" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="24" xChannelSelector="R" yChannelSelector="G"/>
      </filter></svg>`);
    root.classList.add('lens');
  }
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.nav-right, .auth-navbar');
    header.append(theme);
    if (document.querySelector('.navbar')) {
      const dock = document.createElement('nav');
      dock.className = 'dock';
      dock.ariaLabel = 'Quick navigation';
      const links = [
        ['Home','index.html','M3 10 12 3l9 7v11h-6v-7H9v7H3z'],
        ['Shorts','shorts.html','M6 4Q6 2 8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2z M10 9l5 3-5 3z'],
        ['Trending','index.html#main-video-grid','M2 18l7-7 4 4 9-10m-7 0h7v7'],
        ['Sign in','login.html','M3 21a9 8 0 0 1 18 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0']
      ];
      dock.innerHTML = links.map(([label,url,path]) => `<a href="${url}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>${label}</a>`).join('');
      document.body.append(dock);
      const mark = () => dock.querySelectorAll('a').forEach(a => a.classList.toggle('current',a.pathname+a.hash === location.pathname+location.hash || (location.pathname.endsWith('/') && !location.hash && a.textContent==='Home')));
      mark();
      window.addEventListener('hashchange',mark);
      const input = document.querySelector('#main-search');
      const submit = () => input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      document.querySelector('.search-btn').onclick = submit;
      input.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || !input.value.trim()) return;
        if (!document.querySelector('#main-video-grid')) {
          location.href = 'index.html?q='+encodeURIComponent(input.value.trim());
        } else {
          document.querySelector('#navbar').classList.remove('search-mode');
          input.blur();
        }
      });
      const query = new URLSearchParams(location.search).get('q');
      if (query && document.querySelector('#main-video-grid')) {
        input.value = query;
        requestAnimationFrame(submit);
      }
    }
    lens();
  });
})();
