// Content layer for the website and the admin panel.
//  - DWStore keeps admin edits, uploaded images, enquiries and visit events. For now it stores them in THIS browser
//    (IndexedDB), so edits made in /admin/ can be previewed on the site from the same browser. When a database is
//    connected, only the functions inside DWStore change; everything else stays as it is.
//  - On every page this file applies saved edits (texts, images, contact details, header mode, popup settings),
//    loads marketing tags, and records visits and button clicks for the Analytics page.
(function(){
  var DB='dw_cms',dbp=null;
  function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){var r;try{r=indexedDB.open(DB,1)}catch(e){return rej(e)}
      r.onupgradeneeded=function(){var d=r.result;['kv','media'].forEach(function(s){if(!d.objectStoreNames.contains(s))d.createObjectStore(s)});
        ['leads','events'].forEach(function(s){if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id',autoIncrement:true})})};
      r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return dbp}
  function tx(store,mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(store,mode),o=t.objectStore(store),q=fn(o);
      t.oncomplete=function(){res(q&&q.result)};t.onerror=function(){rej(t.error)}})})}
  var urls={};
  var Store={
    getContent:function(){return tx('kv','readonly',function(o){return o.get('content')}).then(function(v){return v||{}}).catch(function(){return {}})},
    setContent:function(c){return tx('kv','readwrite',function(o){return o.put(c,'content')})},
    putMedia:function(blob){var id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);return tx('media','readwrite',function(o){return o.put(blob,id)}).then(function(){return 'idb:'+id})},
    mediaURL:function(ref){if(!ref||String(ref).indexOf('idb:')!==0)return Promise.resolve(ref||'');var id=ref.slice(4);if(urls[id])return Promise.resolve(urls[id]);
      return tx('media','readonly',function(o){return o.get(id)}).then(function(b){return b?(urls[id]=URL.createObjectURL(b)):''}).catch(function(){return ''})},
    add:function(store,rec){return tx(store,'readwrite',function(o){return o.add(rec)})},
    put:function(store,rec){return tx(store,'readwrite',function(o){return o.put(rec)})},
    del:function(store,id){return tx(store,'readwrite',function(o){return o.delete(id)})},
    all:function(store){return tx(store,'readonly',function(o){return o.getAll()}).then(function(v){return v||[]}).catch(function(){return []})},
    clear:function(store){return tx(store,'readwrite',function(o){return o.clear()})},
    preview:true   // true while data lives in this browser only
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
    Store.add('events',ev).catch(function(){});
    try{if(window.gtag&&type!=='pageview')gtag('event',type,{event_label:label||''});if(window.fbq&&type==='lead')fbq('track','Lead')}catch(e){}}
  window.DWTrack=track;
  window.DWSaveLead=function(lead){lead=Object.assign({t:Date.now(),status:'New',notes:'',page:location.pathname.replace(/index\.html$/,''),src:ctx.src||'',med:ctx.med||'',camp:ctx.camp||'',ref:ctx.ref||'',dev:ctx.dev},lead);
    track('lead',lead.form||'');try{if(window.gtag)gtag('event','generate_lead',{form:lead.form||''})}catch(e){}return Store.add('leads',lead).catch(function(){})};

  // ---- apply saved content ----
  function walk(v){if(typeof v==='string')return v.indexOf('idb:')===0?Store.mediaURL(v):Promise.resolve(v);
    if(Array.isArray(v))return Promise.all(v.map(walk));
    if(v&&typeof v==='object'){var ks=Object.keys(v);return Promise.all(ks.map(function(k){return walk(v[k])})).then(function(a){var o={};ks.forEach(function(k,i){o[k]=a[i]});return o})}
    return Promise.resolve(v)}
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
  window.DW_CMS_READY=Promise.all([Store.getContent().then(walk),dom]).then(function(a){var c=a[0]||{};window.DW_CONTENT=c;
    try{
      if(c.config)window.DW_CONFIG=Object.assign({},window.DW_CONFIG||{},c.config);
      if(Array.isArray(c.projects))window.DW_PROJECTS=c.projects;
      if(Array.isArray(c.reviews))window.DW_REVIEWS=c.reviews.filter(function(r){return !r.hidden});
      if(c.reviewMeta)window.DW_REVIEW_META=Object.assign({},window.DW_REVIEW_META||{},c.reviewMeta);
      window.DW_POPUP=c.popup||{};
      if(!isAdmin){applyDom(c);videoHero(c.hero||{});tags(c.tracking);listen()}
    }catch(e){if(window.console)console.error('cms',e)}
    return c}).catch(function(){return {}});
})();
