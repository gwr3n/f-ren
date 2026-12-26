// Enhance native fragment navigation with section switching.
(function(){
  var nav = document.querySelector('.site-nav');
  var sections = {
    top: [document.getElementById('header')],
    rhetor: [document.getElementById('rhetor')],
    about: [document.getElementById('about')],
    deal: [document.getElementById('deal')],
    contact: [document.getElementById('contact')]
  };
  var routes = Object.keys(sections);

  if (nav && typeof ResizeObserver === 'function') {
    nav.classList.add('is-sticky');
    var updateScrollPadding = function(){
      document.documentElement.style.scrollPaddingTop = nav.getBoundingClientRect().height + 'px';
    };
    updateScrollPadding();
    new ResizeObserver(updateScrollPadding).observe(nav);
  }

  function syncSection(event){
    var fragment = window.location.hash.slice(1);
    try {
      fragment = decodeURIComponent(fragment);
    } catch (err) {
      if (!(err instanceof URIError)) throw err;
    }
    var active = routes.indexOf(fragment) !== -1 ? fragment : 'top';
    routes.forEach(function(route){
      sections[route].forEach(function(section){
        section.hidden = route !== active;
      });
    });
    if (nav) {
      nav.querySelectorAll('a').forEach(function(link){
        if (link.hash === '#' + active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }

    if (!fragment && event.type === 'DOMContentLoaded') return;

    var target = active === 'top' ? document.body : sections[active][0];
    var smooth = event.type === 'hashchange' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  document.addEventListener('DOMContentLoaded', syncSection);
  window.addEventListener('hashchange', syncSection);
})();

/* Industry logo carousels */
(function(){
  document.querySelectorAll('.industry-track').forEach(function(track){
    var logos = track.querySelector('.industry-logos');
    if (!logos || !logos.children.length) return;

    var repeat = logos.cloneNode(true);
    repeat.setAttribute('aria-hidden', 'true');
    repeat.removeAttribute('tabindex');
    track.appendChild(repeat);
    track.style.setProperty('--logo-count', logos.children.length);
    track.classList.add('is-rolling');
  });
})();

/* Rhetor carousel: small, dependency-free slider */
(function(){
  try {
    console.debug && console.debug('[f-ren] init rhetor carousel');
    var carousel = document.querySelector('.rhetor-carousel');
    if (!carousel) { console.debug && console.debug('[f-ren] no carousel found'); return; }
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.rhetor-slide'));
    if (!slides.length) { console.debug && console.debug('[f-ren] no slides found'); return; }
    console.debug && console.debug('[f-ren] carousel slides found:', slides.length);

  var current = 0;

  // Create controls
  var prevBtn = document.createElement('button'); prevBtn.className = 'rhetor-prev'; prevBtn.setAttribute('aria-label','Previous slide'); prevBtn.textContent = '‹';
  var nextBtn = document.createElement('button'); nextBtn.className = 'rhetor-next'; nextBtn.setAttribute('aria-label','Next slide'); nextBtn.textContent = '›';
  carousel.appendChild(prevBtn); carousel.appendChild(nextBtn);

  // Indicators
  var indicatorWrap = document.createElement('div'); indicatorWrap.className = 'rhetor-indicators';
  var slideLabels = slides.map(function(slide){ return slide.querySelector('img').alt; });
  var indicators = slideLabels.map(function(label, i){
    var b = document.createElement('button'); b.className = 'rhetor-indicator'; b.setAttribute('aria-label','Show slide '+(i+1)+': '+label); b.dataset.index = i; indicatorWrap.appendChild(b);
    return b;
  });
  carousel.appendChild(indicatorWrap);

  var status = document.createElement('div');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  carousel.appendChild(status);

  // Create a temporary loader overlay while carousel images load
  var loader = document.createElement('div'); loader.className = 'rhetor-loader';
  loader.innerHTML = '<div class="spinner" aria-hidden="true"></div>';
  carousel.appendChild(loader);
  // Hide loader when all images have loaded or after 1s fallback
  var imgs = carousel.querySelectorAll('img');
  var remaining = imgs.length;
  function hideLoader(){ if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }
  if (remaining === 0) hideLoader();
  Array.prototype.forEach.call(imgs, function(i){
    if (i.complete) { remaining--; }
    else { i.addEventListener('load', function(){ remaining--; if (remaining<=0) hideLoader(); }); }
  });
  setTimeout(hideLoader, 1000);

  function showSlide(n){
    n = (n + slides.length) % slides.length;
    slides.forEach(function(s, i){ s.classList.toggle('active', i===n); s.setAttribute('aria-hidden', (i===n)?'false':'true'); });
    indicators.forEach(function(b, i){
      b.classList.toggle('active', i===n);
      if (i === n) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    status.textContent = 'Slide '+(n+1)+' of '+slides.length+': '+slideLabels[n];
    current = n;
    console.debug && console.debug('[f-ren] showSlide', n);
  }

  function next(){ showSlide(current+1); }
  function prev(){ showSlide(current-1); }

  // Start
  showSlide(0);
  carousel.classList.add('is-enhanced');

  // Events
  nextBtn.addEventListener('click', function(){ next(); });
  prevBtn.addEventListener('click', function(){ prev(); });
  indicatorWrap.addEventListener('click', function(e){
    var b = e.target; if (!b || !b.classList.contains('rhetor-indicator')) return; showSlide(Number(b.dataset.index));
  });

  // Keyboard support
  carousel.setAttribute('tabindex','0');
  carousel.addEventListener('keydown', function(e){ if (e.key === 'ArrowLeft') { prev(); } else if (e.key === 'ArrowRight') { next(); } });
  console.debug && console.debug('[f-ren] rhetor carousel initialized');
  } catch (err) {
    console.error && console.error('[f-ren] error initializing carousel', err);
  }
})();
