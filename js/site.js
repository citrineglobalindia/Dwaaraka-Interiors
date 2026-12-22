// Sections below the header: reveal on scroll, project galleries, testimonials, contact form.
(window.DW_CMS_READY||Promise.resolve()).then(function(){
  const C=window.DW_CONFIG||{},P=window.DW_PROJECTS||[],T=window.DW_TESTIMONIALS||[];
  const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

  // nav turns solid once the 3D header has scrolled away
  const nav=$('.nav'),hero=$('#hero');
  if(nav&&hero){const onScroll=()=>nav.classList.toggle('solid',scrollY>hero.offsetHeight-innerHeight*.6);
  addEventListener('scroll',onScroll,{passive:true});onScroll()}

  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // smooth, weighted page scrolling (mouse wheel and trackpad); touch devices keep their native momentum
  // smooth scrolling and in-page links are set up in js/smooth.js
  const lenis=window.__lenis||null;

  // reveal on scroll, with children of .stagger groups following one another
  document.querySelectorAll('h2.reveal').forEach(h=>{h.innerHTML='<span class="ln">'+h.innerHTML+'</span>'});
  const stag=g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i%6));
  document.querySelectorAll('.stagger').forEach(stag);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
  // gentle parallax on marked images
  const pars=[...document.querySelectorAll('[data-par]')];
  if(pars.length&&!reduce){const tick=()=>{const vh=innerHeight;for(const p of pars){const r=p.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;
      p.style.transform=`translate3d(0,${((r.top+r.height/2)-vh/2)*-parseFloat(p.dataset.par)}px,0) scale(1.14)`}requestAnimationFrame(tick)};requestAnimationFrame(tick)}

  // projects
  const grid=$('#proj-grid');
  if(grid){P.forEach((p,pi)=>{const b=el('button','proj reveal');b.type='button';
    b.innerHTML=`<img loading="lazy" src="${p.images[0].thumb}" alt="${esc(p.title)}: ${esc(p.images[0].cap)}"><span class="count">${p.images.length} views</span><span class="meta"><span>${esc(p.place)}</span><b>${esc(p.title)}</b></span>`;
    b.addEventListener('click',()=>openLb(pi,0));grid.appendChild(b);io.observe(b)});stag(grid)}

  // lightbox
  const lb=$('#lb'),lbImg=$('#lb-img'),strip=$('#lb-strip');let cp=0,ci=0,lastFocus=null;
  function show(i){const p=P[cp];ci=(i+p.images.length)%p.images.length;const im=p.images[ci];
    lbImg.src=im.src;lbImg.alt=p.title+': '+im.cap;$('#lb-title').textContent=p.title;$('#lb-cap').textContent=im.cap+'  ·  '+(ci+1)+' / '+p.images.length;
    strip.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('on',k===ci);if(k===ci)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})})}
  function openLb(pi,i){cp=pi;lastFocus=document.activeElement;strip.innerHTML='';
    P[pi].images.forEach((im,k)=>{const b=el('button');b.type='button';b.innerHTML=`<img src="${im.thumb}" alt="${esc(im.cap)}">`;b.addEventListener('click',()=>show(k));strip.appendChild(b)});
    lb.classList.add('open');document.documentElement.style.overflow='hidden';if(lenis)lenis.stop();show(i);$('#lb-close').focus()}
  function closeLb(){lb.classList.remove('open');document.documentElement.style.overflow='';if(lenis)lenis.start();if(lastFocus)lastFocus.focus()}
  if(lb){$('#lb-close').addEventListener('click',closeLb);$('#lb-prev').addEventListener('click',()=>show(ci-1));$('#lb-next').addEventListener('click',()=>show(ci+1));
  addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(ci-1);if(e.key==='ArrowRight')show(ci+1)});
  let tx=null;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(ci+(d<0?1:-1));tx=null})}

  // testimonials and Google reviews: shown only when real content is configured
  const ts=$('#testimonials');
  if(ts){
  const RV=window.DW_REVIEWS||[],RM=window.DW_REVIEW_META||{};
  if(RV.length){const q=$('#quotes'),full=!hero,step=full?12:6;let shown=0;
    const star='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z"/></svg>';
    const card=v=>{const long=v.text.length>320,f=el('figure','grev');
      f.innerHTML=`<div class="grev-h">${v.photo?`<img class="av ph" src="${esc(v.photo)}" alt="" loading="lazy">`:`<span class="av">${esc(v.name.charAt(0).toUpperCase())}</span>`}<div><b class="gn">${esc(v.name)}</b><small>${esc(v.info||(v.own?'':'Google review'))}</small></div></div><div class="grow"><span class="st-f st-s" role="img" aria-label="${v.rating} out of 5 stars">${star.repeat(v.rating)}</span><small>${esc(v.when)}</small></div><p${long?' class="clamp"':''}>${esc(v.text)}</p><div class="gfoot">${long?'<button type="button" class="more-b">Read more</button>':'<span></span>'}${v.url?`<a href="${esc(v.url)}" target="_blank" rel="noopener">View on Google ↗</a>`:''}</div>`;
      const mb=f.querySelector('.more-b');if(mb)mb.addEventListener('click',()=>{f.querySelector('p').classList.remove('clamp');mb.remove()});return f};
    const more=el('div','gmore');
    const add=()=>{RV.slice(shown,shown+step).forEach(v=>q.appendChild(card(v)));shown=Math.min(RV.length,shown+step);
      more.innerHTML=full?(shown<RV.length?`<button type="button" class="btn-gold">Show more reviews (${RV.length-shown} more)</button>`:''):`<a class="btn-gold" href="testimonials.html">Read all ${RV.length} reviews →</a>`;
      const bt=more.querySelector('button');if(bt)bt.addEventListener('click',()=>{add();if(lenis)lenis.resize()})};
    add();$('#quotes-wrap').appendChild(more)}
  else $('#quotes-wrap').hidden=true;
  if(window.DW_REVIEW_MODE==='custom'){$('#greview').hidden=true}
  else if(C.googleReviewsUrl){$('#greview-link').href=C.googleReviewsUrl;
    const starSvg='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.900 3.300 1.300-6.600L2.500 9.500l6.600-.8z"/></svg>';
    const stars=n=>{const p=Math.max(0,Math.min(100,n/5*100));return `<span class="st"><span class="st-b">${starSvg.repeat(5)}</span><span class="st-f" style="width:${p}%">${starSvg.repeat(5)}</span></span>`};
    const summary=(r,n,live)=>{if(!r){$('.gscore').hidden=true;return}$('#g-rating').textContent=Number(r).toFixed(1);$('#g-stars').innerHTML=stars(r);$('#g-stars').setAttribute('aria-label',Number(r).toFixed(1)+' out of 5 stars');
      $('#g-count').textContent=n?n+' Google reviews':'';if(!live&&C.googleAsOf)$('#g-note').textContent+=' Rating as of '+(RM.asOf||C.googleAsOf)+'.'};
    summary(RM.rating||C.googleRating,RM.count||C.googleReviewCount,false);
    // once review cards are on the page, the big rating box gives way to one line under them
    const slim=()=>{const g=$('#greview');g.classList.add('slim');g.classList.add('in');const s=$('#testimonials .wrap');s.appendChild(g)};if(RV.length)slim();
    // live reviews through api/reviews.js (needs a Google API key set in Vercel); without it only the rating summary shows
    if(!RV.length)fetch('/api/reviews').then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.reviews)return;
      $('#g-note').textContent='Reviews from homeowners and businesses we have worked with, on our Google listing.';summary(d.rating,d.count,true);
      if(d.url)$('#greview-link').href=d.url;
      const good=d.reviews.filter(v=>v.rating>=4);if(!good.length)return;const box=$('#greviews');
      good.forEach(v=>{const long=v.text.length>300;const f=el('figure','grev');
        f.innerHTML=`<div class="grev-h">${v.photo?`<img src="${esc(v.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="av">${esc(v.author.charAt(0))}</span>`}<div><a href="${esc(v.authorUrl||d.url||C.googleReviewsUrl)}" target="_blank" rel="noopener">${esc(v.author)}</a><small>${esc(v.when)}</small></div></div><span class="stars" role="img" aria-label="${v.rating} out of 5 stars">${stars(v.rating)}</span><p${long?' class="clamp"':''}>${esc(v.text)}</p>${long?'<button type="button" class="more-b">Read more</button>':''}`;
        const mb=f.querySelector('.more-b');if(mb)mb.addEventListener('click',()=>{f.querySelector('p').classList.remove('clamp');mb.remove()});box.appendChild(f)});
      box.hidden=false;$('#gattr').hidden=false;slim()}).catch(()=>{});
  }else $('#greview').hidden=true;
  if(!T.length&&!C.googleReviewsUrl){ts.hidden=true}
  }
  if(!T.length&&!C.googleReviewsUrl)document.querySelectorAll('a[href$="testimonials.html"]').forEach(a=>a.hidden=true);

});
