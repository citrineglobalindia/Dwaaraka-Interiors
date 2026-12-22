// Smooth scrolling on every page (mouse wheel, trackpad and touch) plus reveal-on-scroll for the inner pages.
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,L=null;
  if(window.Lenis&&!reduce){
    L=new Lenis({duration:1.25,easing:function(t){return 1-Math.pow(1-t,4)},smoothWheel:true,wheelMultiplier:.9,
      syncTouch:true,syncTouchLerp:.09,touchInertiaMultiplier:26,touchMultiplier:1});
    window.__lenis=L;(function raf(t){L.raf(t);requestAnimationFrame(raf)})(performance.now());
  }
  // in-page links glide to their target
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href');if(id.length<2)return;
    var t=document.querySelector(id);if(!t)return;e.preventDefault();
    if(L)L.scrollTo(id==='#top'?0:Math.max(0,t.getBoundingClientRect().top+window.scrollY-80),{duration:1.5});else t.scrollIntoView({behavior:reduce?'auto':'smooth'})});
  window.__anchors=true;
  // reveal-on-scroll for pages that do not run site.js (blog, articles, contact)
  if(!document.querySelector('.reveal')&&'IntersectionObserver' in window&&!reduce){
    var els=[].slice.call(document.querySelectorAll('.bh-txt,.bh-img,.bh-feat,.bcats,.bl-head,.lcard,.news,.popular,.tagline,.ahead,.cover,.toc,.abody>h2,.abody>p,.aend,.acta,.pn,.more h2,.pcard,.ct-info,.ct-form,.map-head,.map-frame'));
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.08,rootMargin:'0px 0px -5% 0px'});
    els.forEach(function(el,i){el.classList.add('rv');var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;el.style.transitionDelay=(Math.min(sib,5)*70)+'ms';io.observe(el)});
  }
})();
