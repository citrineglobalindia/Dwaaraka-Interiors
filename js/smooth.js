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
  // Touch: a fast flick jumps to the next (or previous) section; a normal drag scrolls as usual.
  if(L&&('ontouchstart' in window)){
    var pts=[],sx=0,sy=0,t0=0,blocked=false;
    var secs=function(){return [].slice.call(document.querySelectorAll('section,footer')).filter(function(s){return !s.hidden&&s.offsetHeight>160&&!(s.parentElement&&s.parentElement.closest('section'))})
      .map(function(s){return s.getBoundingClientRect().top+window.scrollY})};
    addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;t0=e.timeStamp;pts=[{y:sy,t:t0}];
      blocked=e.touches.length>1||!!(e.target.closest&&e.target.closest('.ld,.lb,.ms-panel,.bcat-row,.lb-strip,textarea,select,iframe'))},{passive:true});
    addEventListener('touchmove',function(e){var t=e.touches[0];pts.push({y:t.clientY,t:e.timeStamp});if(pts.length>8)pts.shift()},{passive:true});
    addEventListener('touchend',function(e){if(blocked||pts.length<2)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
      if(Math.abs(dy)<70||Math.abs(dx)>Math.abs(dy)*.7)return;
      var a=pts[0],b=pts[pts.length-1],v=(b.y-a.y)/Math.max(1,b.t-a.t);   // px per ms over the last few moves
      var total=e.timeStamp-t0;if(Math.abs(v)<.8||total>500||(v>0)!==(dy>0))return;   // short and fast = a flick
      var y=window.scrollY,list=secs(),target=null,i;
      if(dy<0){for(i=0;i<list.length;i++)if(list[i]-80>y+40){target=list[i];break}}
      else{for(i=list.length-1;i>=0;i--)if(list[i]-80<y-40){target=list[i];break}}
      if(target===null)return;
      var to=Math.max(0,Math.min(L.limit,target<=4?0:target-72));
      setTimeout(function(){L.scrollTo(to,{duration:1.15,easing:function(k){return 1-Math.pow(1-k,4)},force:true})},0)},{passive:true});
  }
  // reveal-on-scroll for pages that do not run site.js (blog, articles, contact)
  if(!document.querySelector('.reveal')&&'IntersectionObserver' in window&&!reduce){
    var els=[].slice.call(document.querySelectorAll('.bh-txt,.bh-img,.bh-feat,.bcats,.bl-head,.lcard,.news,.popular,.tagline,.ahead,.cover,.toc,.abody>h2,.abody>p,.aend,.acta,.pn,.more h2,.pcard,.ct-info,.ct-form,.map-head,.map-frame'));
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.08,rootMargin:'0px 0px -5% 0px'});
    els.forEach(function(el,i){el.classList.add('rv');var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;el.style.transitionDelay=(Math.min(sib,5)*70)+'ms';io.observe(el)});
  }
})();
