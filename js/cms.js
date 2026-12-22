// Content layer for the website and the admin panel.
//  - DWStore reads and writes admin edits, uploaded images, enquiries and visit events in the database, through
//    /api/public (website) and /api/admin/data (signed-in admin).
//  - On every page this file applies saved edits (texts, images, contact details, header mode, popup settings),
//    loads marketing tags, and records visits and button clicks for the Analytics page.
(function(){
  var ADMIN_API='/api/admin/data',PUB='/api/public?a=',LS='dw_content_v1';
  function adm(action,payload){return fetch(ADMIN_API,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:action,payload:payload||{}})})
    .then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d&&d.error||'failed');e.status=r.status;throw e}return d.data})})}
  function post(a,obj){var body=JSON.stringify(obj);try{if(a==='track'&&navigator.sendBeacon&&navigator.sendBeacon(PUB+a,new Blob([body],{type:'application/json'})))return Promise.resolve(true)}catch(e){}
    return fetch(PUB+a,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}).then(function(r){return r.ok})}
  function b64(blob){return new Promise(function(res,rej){var f=new FileReader();f.onload=function(){res(String(f.result).split(',')[1])};f.onerror=rej;f.readAsDataURL(blob)})}
  var Store={
    // website: the published content (cached in the browser so pages open without waiting)
    cached:function(){try{return JSON.parse(localStorage.getItem(LS)||'null')}catch(e){return null}},
    fetchPublic:function(){return fetch(PUB+'content').then(function(r){return r.ok?r.json():Promise.reject()}).then(function(c){try{localStorage.setItem(LS,JSON.stringify(c||{}))}catch(e){}return c||{}})},
    // admin
    getContent:function(){return adm('content_get')},
    setContent:function(c){return adm('content_set',{data:c}).then(function(){try{localStorage.setItem(LS,JSON.stringify(c))}catch(e){}})},
    putMedia:function(blob){return b64(blob).then(function(d){return adm('media_put',{mime:blob.type||'image/webp',b64:d})}).then(function(r){return 'media:'+r.id})},
    mediaURL:function(ref){return Promise.resolve(Store.url(ref))},
    url:function(ref){return ref&&String(ref).indexOf('media:')===0?PUB+'img&id='+ref.slice(6):(ref||'')},
    all:function(store){return adm(store==='leads'?'leads_list':'events_list',store==='events'?{days:400}:{})},
    put:function(store,rec){return adm('lead_update',{id:rec.id,status:rec.status,notes:rec.notes,data:rec.data})},
    addLead:function(rec){return adm('lead_add',rec)},
    del:function(store,id){return adm('lead_delete',{id:id})},
    clear:function(store){return adm('events_clear')},
    add:function(store,rec){return post(store==='leads'?'lead':'track',rec)},
    preview:false
  };
  window.DWStore=Store;

  // ---- visit context (campaign tags, device, visitor and session ids) ----
  var isAdmin=/\/admin(\/|$)/.test(location.pathname),ctx={};
  try{var q=new URLSearchParams(location.search),saved=JSON.parse(sessionStorage.getItem('dw_utm')||'null');
    if(q.get('utm_source')||q.get('gclid')||q.get('fbclid')||!saved){var ref='';try{ref=document.referrer&&new URL(document.referrer).host!==location.host?new URL(document.referrer).host:''}catch(e){}
      var s=q.get('utm_source')||(q.get('gclid')?'google':q.get('fbclid')?'facebook':'');
      if(s||!saved)saved={src:s,med:q.get('utm_medium')||(q.get('gclid')||q.get('fbclid')?'cpc':''),camp:q.get('utm_campaign')||'',content:q.get('utm_content')||'',ref:ref,landing:location.pathname};
      sessionStorage.setItem('dw_utm',JSON.stringify(saved))}
    ctx=saved||{};
    ctx.vid=localStorage.getItem('dw_vid')||('v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));localStorage.setItem('dw_vid',ctx.vid);
    ctx.sid=sessionStorage.getItem('dw_sid')||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));sessionStorage.setItem('dw_sid',ctx.sid);
  }catch(e){}
  ctx.dev=innerWidth<700?'Mobile':innerWidth<1100?'Tablet':'Desktop';
  function track(type,label){if(isAdmin)return;var ev={t:Date.now(),type:type,label:label||'',path:location.pathname.replace(/index\.html$/,''),src:ctx.src||'',med:ctx.med||'',camp:ctx.camp||'',ref:ctx.ref||'',dev:ctx.dev,vid:ctx.vid,sid:ctx.sid};
    try{if(!navigator.webdriver||window.DW_TEST)Store.add('events',ev).catch(function(){})}catch(e){}
    try{if(window.gtag&&type!=='pageview')gtag('event',type,{event_label:label||''});if(window.fbq&&type==='lead')fbq('track','Lead')}catch(e){}}
  window.DWTrack=track;
  window.DWSaveLead=function(lead){lead=Object.assign({t:Date.now(),status:'New',notes:'',page:location.pathname.replace(/index\.html$/,''),src:ctx.src||'',med:ctx.med||'',camp:ctx.camp||'',ref:ctx.ref||'',dev:ctx.dev},lead);
    return Store.add('leads',lead).then(function(ok){if(ok){track('lead',lead.form||'');try{if(window.gtag)gtag('event','generate_lead',{form:lead.form||''})}catch(e){}}return !!ok}).catch(function(){return false})};

  // ---- apply saved content ----
  function walk(v){if(typeof v==='string')return Store.url(v);if(Array.isArray(v))return v.map(walk);if(v&&typeof v==='object'){var o={};Object.keys(v).forEach(function(k){o[k]=walk(v[k])});return o}return v}
  function has(v){return v!==undefined&&v!==null&&v!==''}
  function tags(t){if(!t||isAdmin)return;var add=function(src){var s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s)},run=function(code){var s=document.createElement('script');s.text=code;document.head.appendChild(s)};
    var ok=function(v,re){return has(v)&&re.test(String(v).trim())};
    if(ok(t.gtm,/^GTM-[A-Z0-9]+$/i))run("(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','"+t.gtm.trim()+"');");
    var g=ok(t.ga4,/^G-[A-Z0-9]+$/i)?t.ga4.trim():'',a=ok(t.ads,/^AW-[0-9]+$/i)?t.ads.trim():'';
    if(g||a){add('https://www.googletagmanager.com/gtag/js?id='+(g||a));run("window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());"+(g?"gtag('config','"+g+"');":"")+(a?"gtag('config','"+a+"');":""))}
    if(ok(t.pixel,/^[0-9]{6,20}$/))run("!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','"+t.pixel.trim()+"');fbq('track','PageView');");
    if(ok(t.clarity,/^[a-z0-9]{6,16}$/i))run("(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script','"+t.clarity.trim()+"');")}
  function videoHero(h){var hero=document.getElementById('hero');if(!hero||h.mode!=='video')return;var stage=hero.querySelector('.stage');if(!stage)return;
    window.DW_HERO_VIDEO=true;hero.classList.add('vhero');
    var pre=location.pathname.indexOf('/services/')>-1||location.pathname.indexOf('/blog/')>-1?'../':'';
    var v=document.createElement('video');v.className='vh-v';v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';
    v.poster=h.poster||pre+'assets/hero/hero-poster.jpg';v.src=has(h.video)?h.video:pre+'assets/hero/hero-loop.mp4';
    var sh=document.createElement('div');sh.className='vh-shade';stage.insertBefore(sh,stage.firstChild);stage.insertBefore(v,stage.firstChild);
    var hint=document.getElementById('hint');if(hint)hint.textContent='SCROLL ↓';
    var p=v.play();if(p&&p.catch)p.catch(function(){});
    var head=document.getElementById('head'),svc=document.getElementById('svc'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function par(){var y=Math.max(0,window.scrollY),H=hero.offsetHeight||1,k=Math.min(1,y/H);
      if(!reduce){v.style.transform='translate3d(0,'+(y*.38)+'px,0) scale('+(1.08+k*.1)+')';if(head)head.style.transform='translate3d(0,'+(y*.22)+'px,0)'}
      if(head)head.style.opacity=Math.max(0,1-k*1.5);if(svc)svc.style.opacity=Math.max(0,1-k*2.2);requestAnimationFrame(par)}
    requestAnimationFrame(par)}
  function applyDom(c){var t=c.text||{};
    document.querySelectorAll('[data-cms]').forEach(function(e){var v=t[e.getAttribute('data-cms')];if(has(v))e.textContent=v});
    document.querySelectorAll('[data-cms-html]').forEach(function(e){var v=t[e.getAttribute('data-cms-html')];if(has(v))e.innerHTML=v});
    document.querySelectorAll('[data-cms-src]').forEach(function(e){var v=t[e.getAttribute('data-cms-src')];if(has(v))e.src=v});
    document.querySelectorAll('[data-cms-list]').forEach(function(e){var v=t[e.getAttribute('data-cms-list')];if(has(v)){e.innerHTML='';String(v).split('\n').forEach(function(l){if(l.trim()){var li=document.createElement('li');li.textContent=l.trim();e.appendChild(li)}})}});
    var cf=window.DW_CONFIG||{};document.querySelectorAll('[data-social]').forEach(function(a){var v=cf[a.getAttribute('data-social')];if(has(v))a.href=v;else if(c.config)a.hidden=true})}
  function listen(){if(isAdmin)return;track('pageview',document.title);
    document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a,button');if(!a)return;var h=a.getAttribute('href')||'';
      if(h.indexOf('tel:')===0)track('call_click');else if(h.indexOf('mailto:')===0)track('email_click');else if(h.indexOf('wa.me')>-1)track('whatsapp_click');
      else if(a.matches('[data-social]'))track('social_click',a.getAttribute('data-social'));
      else if(/contact\.html/.test(h)&&a.matches('.cta,.ct-btn,.btn-gold'))track('consult_click',(a.textContent||'').trim().slice(0,40))},true);
    var marks={50:false,90:false};addEventListener('scroll',function(){var d=document.documentElement,p=(scrollY+innerHeight)/Math.max(1,d.scrollHeight)*100;[50,90].forEach(function(m){if(!marks[m]&&p>=m){marks[m]=true;track('scroll_'+m)}})},{passive:true})}

  var dom=new Promise(function(r){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',r);else r()});
  // Published content: ask the server (answers come from the CDN, so this is normally quick). If it is slow, start
  // with the copy cached in this browser, and give up waiting after a moment so the page never hangs.
  function load(){if(isAdmin)return Promise.resolve({});var c=Store.cached(),f=Store.fetchPublic().catch(function(){return null});
    var wait=function(ms){return new Promise(function(r){setTimeout(function(){r(null)},ms)})};
    return Promise.race([f,wait(c?700:1800)]).then(function(n){
      if(!n&&c)f.then(function(late){   // the server answered late: if what it has differs from the cached copy shown, reload once
        try{if(late&&JSON.stringify(late)!==JSON.stringify(c)&&!sessionStorage.getItem('dw_rl')){sessionStorage.setItem('dw_rl','1');location.reload()}}catch(e){}});
      else{try{sessionStorage.removeItem('dw_rl')}catch(e){}}
      return n||c||{}})}
  window.DW_CMS_READY=Promise.all([load(),dom]).then(function(a){var c=walk(a[0]||{});window.DW_CONTENT=c;
    try{
      if(c.config)window.DW_CONFIG=Object.assign({},window.DW_CONFIG||{},c.config);
      if(Array.isArray(c.projects))window.DW_PROJECTS=c.projects.filter(function(p){return !p.hidden});
      var mode=c.reviewMode||'google',gr=(Array.isArray(c.reviews)?c.reviews:(window.DW_REVIEWS||[])).filter(function(r){return !r.hidden});
      var own=(c.customReviews||[]).filter(function(r){return !r.hidden&&r.name&&r.text}).map(function(r){return {name:r.name,info:r.location||'',rating:r.rating||5,when:'',text:r.text,photo:r.photo||'',url:'',own:true}});
      window.DW_REVIEW_MODE=mode;window.DW_REVIEWS=mode==='custom'?own:mode==='both'?own.concat(gr):gr;
      if(c.reviewMeta)window.DW_REVIEW_META=Object.assign({},window.DW_REVIEW_META||{},c.reviewMeta);
      window.DW_POPUP=c.popup||{};
      if(!isAdmin){applyDom(c);videoHero(c.hero||{});tags(c.tracking);listen()}
    }catch(e){if(window.console)console.error('cms',e)}
    return c}).catch(function(){return {}});
})();
