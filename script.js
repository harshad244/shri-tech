/* Shrinath Teli portfolio: vanilla JS (Three.js + GSAP are optional enhancements) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const mobile = innerWidth < 860;
  document.documentElement.classList.add('js');
  $('#yr').textContent = new Date().getFullYear();

  /* ---- Mobile menu ---- */
  const burger = $('.burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  const closeMenu = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  $$('#menu a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  addEventListener('resize', () => { if (innerWidth > 860) closeMenu(); });

  /* ---- Hire Me social modal ---- */
  const hireModal = $('#hire-modal');
  const hireButton = $('#hire-me');
  let hireLastFocus = null;

  function openHireModal() {
    hireLastFocus = document.activeElement;
    hireModal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.social-modal-close', hireModal).focus();
  }

  function closeHireModal() {
    hireModal.hidden = true;
    document.body.style.overflow = '';
    if (hireLastFocus) hireLastFocus.focus();
  }

  hireButton.addEventListener('click', openHireModal);
  $('.social-modal-close', hireModal).addEventListener('click', closeHireModal);
  $('.social-modal-backdrop', hireModal).addEventListener('click', closeHireModal);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !hireModal.hidden) closeHireModal();
  });

  /* ---- Scroll progress + reveal (IntersectionObserver, works without GSAP) ---- */
  const bar = $('.progress');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---- GSAP hero intro (optional) ---- */
  if (window.gsap && !reduce) {
    gsap.from('.hero-text > *', { y: 30, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out' });
    gsap.from('.photo', { scale: .85, opacity: 0, duration: 1.1, delay: .3, ease: 'back.out(1.4)' });
  }

  /* ---- Magnetic buttons + 3D tilt cards (desktop) ---- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .25}px)`;
      });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(6px)`;
      });
      c.addEventListener('mouseleave', () => c.style.transform = '');
    });
    /* custom cursor */
    const cur = $('.cursor');
    document.body.classList.add('has-cursor');
    addEventListener('mousemove', e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
    $$('a,button,.media,input,textarea').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('big'));
      el.addEventListener('mouseleave', () => cur.classList.remove('big'));
    });
  }

  /* ---- Full-screen media viewer ---- */
  const lb = $('#lb'), body = $('.lb-body');
  let lastFocus = null;
  function openViewer(src) {
    lastFocus = document.activeElement;
    body.innerHTML = '';
    let el;
    if (src.tagName === 'VIDEO') {
      el = document.createElement('video');
      el.controls = true; el.autoplay = true; el.playsInline = true;
      el.poster = src.poster || '';
      el.src = src.currentSrc || src.querySelector('source').src;
      el.currentTime = src.currentTime || 0;
      src.pause();
    } else {
      el = document.createElement('img');
      el.src = src.currentSrc || src.src; el.alt = src.alt || '';
    }
    body.appendChild(el);
    lb.hidden = false; document.body.style.overflow = 'hidden';
    $('.lb-x').focus();
  }
  function closeViewer() {
    lb.hidden = true; body.innerHTML = ''; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', e => {
    const img = e.target.closest('img.media');
    const exp = e.target.closest('.expand');
    if (img) openViewer(img);
    else if (exp) openViewer($('.media', exp.parentElement));
  });
  $('.lb-x').addEventListener('click', closeViewer);
  lb.addEventListener('click', e => { if (e.target === lb) closeViewer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeViewer(); });

  /* ---- Contact form: opens the visitor's email app (no backend needed) ---- */
  const TO = 'your-email@example.com'; // TODO: put the real email here
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const sub = encodeURIComponent('Portfolio message from ' + f.get('name'));
    const msg = encodeURIComponent(f.get('message') + '\n\n' + f.get('name') + ' (' + f.get('email') + ')');
    location.href = `mailto:${TO}?subject=${sub}&body=${msg}`;
    $('#hint').textContent = 'Opening your email app...';
  });

  /* ---- Three.js hero: glowing PCB with floating components ---- */
  const canvas = $('#scene');
  if (!window.THREE || reduce) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile }); } catch (_) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 100);
  cam.position.set(0, 3.2, 9);
  cam.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0x6677ff, .7));
  const pl = new THREE.PointLight(0x00e5ff, 2, 30); pl.position.set(3, 6, 5); scene.add(pl);
  const pl2 = new THREE.PointLight(0xa855ff, 1.6, 30); pl2.position.set(-5, 3, 2); scene.add(pl2);

  const board = new THREE.Group(); scene.add(board);
  board.rotation.x = -.9;
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(12, 7.5, .15), new THREE.MeshStandardMaterial({ color: 0x07123a, metalness: .6, roughness: .45 }));
  board.add(pcb);
  board.add(new THREE.GridHelper(12, 24, 0x00e5ff, 0x12306b).rotateX(Math.PI / 2).translateY(0));
  board.children[1].position.z = .09; board.children[1].scale.z = 7.5 / 12;

  // neon traces
  const lm = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: .9 });
  const pm = new THREE.LineBasicMaterial({ color: 0xa855ff, transparent: true, opacity: .9 });
  const traces = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < (mobile ? 8 : 16); i++) {
    let x = rnd(-5.5, 5.5), y = rnd(-3.4, 3.4), pts = [new THREE.Vector3(x, y, .12)];
    for (let k = 0; k < 4; k++) {
      if (k % 2) y += rnd(-1.5, 1.5); else x += rnd(-2.2, 2.2);
      x = Math.max(-5.8, Math.min(5.8, x)); y = Math.max(-3.6, Math.min(3.6, y));
      pts.push(new THREE.Vector3(x, y, .12));
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), i % 3 ? lm.clone() : pm.clone());
    l.userData.p = Math.random() * 6; traces.push(l); board.add(l);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(.09, 12), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x00e5ff : 0xa855ff }));
    pad.position.copy(pts[pts.length - 1]); board.add(pad);
  }

  // floating components
  const parts = [];
  const add = (geo, color, emissive) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: emissive || 0x000000, metalness: .4, roughness: .4 }));
    m.position.set(rnd(-5, 5), rnd(-2.5, 2.5), rnd(.6, 2.4));
    m.userData = { s: rnd(.4, 1), o: Math.random() * 6, z: m.position.z };
    board.add(m); parts.push(m); return m;
  };
  const n = mobile ? 1 : 2;
  for (let i = 0; i < n; i++) {
    add(new THREE.BoxGeometry(1.1, .2, .9), 0x111622);                                   // IC chip
    add(new THREE.CylinderGeometry(.12, .12, .8, 12), 0xc9a15c).rotation.z = Math.PI / 2; // resistor
    add(new THREE.CylinderGeometry(.22, .22, .6, 16), 0x2457ff);                         // capacitor
    add(new THREE.SphereGeometry(.18, 16, 16), 0x00e5ff, 0x00bfff);                      // LED
  }

  // particles
  const pg = new THREE.BufferGeometry(), N = mobile ? 120 : 300, pp = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) pp[i] = rnd(-9, 9);
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x66ccff, size: .04, transparent: true, opacity: .7 }));
  scene.add(dust);

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w < 700 ? 13 : 9; cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  let mx = 0, my = 0, visible = true;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe($('#home'));

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    board.rotation.z += (mx * .5 - board.rotation.z) * .05;
    board.rotation.x += (-.9 + my * .3 - board.rotation.x) * .05;
    parts.forEach(p => { p.position.z = p.userData.z + Math.sin(t * p.userData.s + p.userData.o) * .35; p.rotation.y += .005; });
    traces.forEach(l => l.material.opacity = .45 + .45 * Math.sin(t * 2 + l.userData.p));
    dust.rotation.y = t * .02;
    renderer.render(scene, cam);
  })();
})();
