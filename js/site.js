// Sections below the header: reveal on scroll, project galleries, testimonials, contact form.
(function(){
  const C=window.DW_CONFIG||{},P=window.DW_PROJECTS||[],T=window.DW_TESTIMONIALS||[];
  const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

  // nav turns solid once the 3D header has scrolled away
  const nav=$('.nav'),hero=$('#hero');
  const onScroll=()=>nav.classList.toggle('solid',scrollY>hero.offsetHeight-innerHeight*.6);
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // smooth, weighted page scrolling (mouse wheel and trackpad); touch devices keep their native momentum
  let lenis=null;
  if(window.Lenis&&!reduce){lenis=new Lenis({duration:1.25,easing:t=>1-Math.pow(1-t,4),smoothWheel:true,wheelMultiplier:.9});window.__lenis=lenis;
    const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const t=document.querySelector(id);if(!t)return;
    e.preventDefault();if(lenis)lenis.scrollTo(t,{offset:id==='#top'?0:-64,duration:1.6});else t.scrollIntoView({behavior:reduce?'auto':'smooth'})}));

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
  P.forEach((p,pi)=>{const b=el('button','proj reveal');b.type='button';
    b.innerHTML=`<img loading="lazy" src="${p.images[0].thumb}" alt="${esc(p.title)}: ${esc(p.images[0].cap)}"><span class="count">${p.images.length} views</span><span class="meta"><span>${esc(p.place)}</span><b>${esc(p.title)}</b></span>`;
    b.addEventListener('click',()=>openLb(pi,0));grid.appendChild(b);io.observe(b)});stag(grid);

  // lightbox
  const lb=$('#lb'),lbImg=$('#lb-img'),strip=$('#lb-strip');let cp=0,ci=0,lastFocus=null;
  function show(i){const p=P[cp];ci=(i+p.images.length)%p.images.length;const im=p.images[ci];
    lbImg.src=im.src;lbImg.alt=p.title+': '+im.cap;$('#lb-title').textContent=p.title;$('#lb-cap').textContent=im.cap+'  ·  '+(ci+1)+' / '+p.images.length;
    strip.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('on',k===ci);if(k===ci)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})})}
  function openLb(pi,i){cp=pi;lastFocus=document.activeElement;strip.innerHTML='';
    P[pi].images.forEach((im,k)=>{const b=el('button');b.type='button';b.innerHTML=`<img src="${im.thumb}" alt="${esc(im.cap)}">`;b.addEventListener('click',()=>show(k));strip.appendChild(b)});
    lb.classList.add('open');document.documentElement.style.overflow='hidden';if(lenis)lenis.stop();show(i);$('#lb-close').focus()}
  function closeLb(){lb.classList.remove('open');document.documentElement.style.overflow='';if(lenis)lenis.start();if(lastFocus)lastFocus.focus()}
  $('#lb-close').addEventListener('click',closeLb);$('#lb-prev').addEventListener('click',()=>show(ci-1));$('#lb-next').addEventListener('click',()=>show(ci+1));
  addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(ci-1);if(e.key==='ArrowRight')show(ci+1)});
  let tx=null;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(ci+(d<0?1:-1));tx=null});

  // testimonials and Google reviews: shown only when real content is configured
  const ts=$('#testimonials');
  if(T.length){const q=$('#quotes');T.forEach(t=>{const st='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.500l6.600-.8z"/></svg>'.repeat(Math.round(t.rating||5));q.appendChild(el('figure','grev',`<div class="grev-h"><span class="av">${esc(t.name.charAt(0))}</span><div><a>${esc(t.name)}</a><small>${esc(t.detail||'Google review')}</small></div></div><span class="st-f st-s" role="img" aria-label="${Math.round(t.rating||5)} out of 5 stars">${st}</span><p>${esc(t.quote)}</p>`))})}
  else $('#quotes-wrap').hidden=true;
  if(C.googleReviewsUrl){$('#greview-link').href=C.googleReviewsUrl;
    const starSvg='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.900 3.300 1.300-6.600L2.500 9.500l6.600-.8z"/></svg>';
    const stars=n=>{const p=Math.max(0,Math.min(100,n/5*100));return `<span class="st"><span class="st-b">${starSvg.repeat(5)}</span><span class="st-f" style="width:${p}%">${starSvg.repeat(5)}</span></span>`};
    const summary=(r,n,live)=>{if(!r){$('.gscore').hidden=true;return}$('#g-rating').textContent=Number(r).toFixed(1);$('#g-stars').innerHTML=stars(r);$('#g-stars').setAttribute('aria-label',Number(r).toFixed(1)+' out of 5 stars');
      $('#g-count').textContent=n?n+' Google reviews':'';if(!live&&C.googleAsOf)$('#g-note').textContent+=' Rating as of '+C.googleAsOf+'.'};
    summary(C.googleRating,C.googleReviewCount,false);
    // once review cards are on the page, the big rating box gives way to one line under them
    const slim=()=>{const g=$('#greview');g.classList.add('slim');g.classList.add('in');const s=$('#testimonials .wrap');s.appendChild(g)};if(T.length)slim();
    // live reviews through api/reviews.js (needs a Google API key set in Vercel); without it only the rating summary shows
    fetch('/api/reviews').then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.reviews)return;
      $('#g-note').textContent='Reviews from homeowners and businesses we have worked with, on our Google listing.';summary(d.rating,d.count,true);
      if(d.url)$('#greview-link').href=d.url;
      const good=d.reviews.filter(v=>v.rating>=4);if(!good.length)return;const box=$('#greviews');
      good.forEach(v=>{const long=v.text.length>300;const f=el('figure','grev');
        f.innerHTML=`<div class="grev-h">${v.photo?`<img src="${esc(v.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="av">${esc(v.author.charAt(0))}</span>`}<div><a href="${esc(v.authorUrl||d.url||C.googleReviewsUrl)}" target="_blank" rel="noopener">${esc(v.author)}</a><small>${esc(v.when)}</small></div></div><span class="stars" role="img" aria-label="${v.rating} out of 5 stars">${stars(v.rating)}</span><p${long?' class="clamp"':''}>${esc(v.text)}</p>${long?'<button type="button" class="more-b">Read more</button>':''}`;
        const mb=f.querySelector('.more-b');if(mb)mb.addEventListener('click',()=>{f.querySelector('p').classList.remove('clamp');mb.remove()});box.appendChild(f)});
      box.hidden=false;$('#gattr').hidden=false;slim()}).catch(()=>{});
  }else $('#greview').hidden=true;
  if(!T.length&&!C.googleReviewsUrl){ts.hidden=true;document.querySelectorAll('a[href="#testimonials"]').forEach(a=>a.hidden=true)}

  // contact details
  const set=(id,val,href)=>{const d=$(id);if(!val){d.closest('dl>div').hidden=true;return}d.innerHTML=href?`<a href="${href}">${esc(val)}</a>`:esc(val)};
  set('#c-phone',C.phone,C.phone?'tel:'+C.phone.replace(/\s/g,''):'');set('#c-email',C.email,C.email?'mailto:'+C.email:'');
  set('#c-addr',C.address,C.mapsUrl||'');
  // enquiry form: opens WhatsApp (or email) with the details filled in. Nothing is sent from this page by itself.
  const f=$('#enquiry'),note=$('#form-note');
  f.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f).entries());
    const msg=`Enquiry from the website\nName: ${d.name}\nPhone: +91 ${d.phone}\nEmail: ${d.email||'-'}\nProject type: ${d.need}\nLocation: ${d.location||'-'}\nBudget: ${d.budget||'-'}\n\n${d.message||''}`;
    if(C.whatsapp){location.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(msg);note.textContent='Opening WhatsApp with your enquiry. Press send there to reach us.'}
    else if(C.email){location.href='mailto:'+C.email+'?subject='+encodeURIComponent('Interior enquiry from '+d.name)+'&body='+encodeURIComponent(msg);note.textContent='Opening your email app with the enquiry. Press send there to reach us.'}
    else note.textContent='The enquiry form is not connected yet. Add a WhatsApp number or email in js/config.js.'});
})();
