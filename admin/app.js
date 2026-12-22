// Admin panel application. Data goes through DWStore (js/cms.js): for now that is this browser only (preview mode).
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const S=window.DWStore,A=window.DW_ADMIN||{posts:[],services:[]};
  const api=(path,opt)=>fetch('/api/admin/'+path,Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt));
  const login=$('#login'),app=$('#app'),err=$('#err'),view=$('#view');
  let content={},user='Admin';

  // ---------- sign in ----------
  function showLogin(msg){app.hidden=true;login.hidden=false;err.textContent=msg||''}
  async function showApp(u){user=u;try{content=await S.getContent()||{}}catch(e){content={};setTimeout(()=>toast('The database could not be reached. Content may not load or save.',true),400)}content.text=content.text||{};login.hidden=true;app.hidden=false;$('#who').textContent=u;$('#who-i').textContent=u.charAt(0).toUpperCase();badges();go(location.hash.slice(1)||'dash')}
  api('session').then(r=>r.ok?r.json():Promise.reject(r)).then(d=>showApp(d.user)).catch(r=>showLogin(r&&r.status===404?'The sign-in service is not available on this address.':''));
  $('#show').addEventListener('click',()=>{const p=$('#p');p.type=p.type==='password'?'text':'password';$('#show').textContent=p.type==='password'?'Show':'Hide'});
  $('#lf').addEventListener('submit',e=>{e.preventDefault();const b=$('#go');b.disabled=true;err.textContent='';
    api('login',{method:'POST',body:JSON.stringify({username:$('#u').value,password:$('#p').value})}).then(r=>r.json().then(d=>({s:r.status,d}))).then(({s,d})=>{
      if(s===200){$('#p').value='';showApp(d.user)}else err.textContent=s===401?'That user name or password is not correct.':s===503?'Admin sign-in has not been set up on the server yet.':'Could not sign in. Please try again.'})
      .catch(()=>{err.textContent='Could not reach the server. Check your connection and try again.'}).finally(()=>{b.disabled=false})});
  $('#out').addEventListener('click',()=>{api('session',{method:'DELETE'}).finally(()=>{location.hash='';showLogin('You have signed out.')})});

  // ---------- helpers ----------
  let toastT;function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='toast show'+(bad?' bad':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='toast',2600)}
  const save=(msg)=>S.setContent(content).then(()=>toast(msg||'Saved and published')).catch(e=>{toast(e&&e.status===401?'Your session has ended. Please sign in again.':'Could not save. Please try again.',true);if(e&&e.status===401)showLogin('Your session has ended. Please sign in again.');throw e});
  const imgURL=async ref=>!ref?'':String(ref).startsWith('media:')?S.url(ref):/^(https?:|blob:|data:|\/)/.test(ref)?ref:'../'+ref;
  async function badges(){const l=await S.all('leads').catch(()=>[]);$('#n-leads').textContent=l.filter(x=>x.status==='New').length||l.length;
    const P=content.projects||window.DW_PROJECTS||[],R=content.reviews||window.DW_REVIEWS||[];$('#n-reviews').textContent=R.filter(r=>!r.hidden).length;$('#n-projects').textContent=P.length;$('#n-services').textContent=A.services.length;$('#n-blog').textContent=A.posts.length}
  const docs={};const getDoc=u=>docs[u]||(docs[u]=fetch(u,{cache:'no-store'}).then(r=>r.text()).then(h=>new DOMParser().parseFromString(h,'text/html')).catch(()=>null));
  async function pageDefault(url,key){const d=await getDoc(url);if(!d)return '';let e=d.querySelector(`[data-cms="${key}"]`);if(e)return e.textContent.trim();
    e=d.querySelector(`[data-cms-html="${key}"]`);if(e)return e.innerHTML.trim();e=d.querySelector(`[data-cms-list="${key}"]`);if(e)return [...e.children].map(l=>l.textContent.trim()).join('\n');
    e=d.querySelector(`[data-cms-src="${key}"]`);return e?e.getAttribute('src'):''}
  function resize(file,max){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res({blob:b,w:c.width,h:c.height}):rej(),'image/webp',.84)};im.onerror=rej;im.src=u})}
  // Round photo editor: drag to position, zoom, rotate. Resolves with a 480px square WebP (shown as a circle), or null.
  function cropper(file){return new Promise(res=>{const im=new Image(),u=URL.createObjectURL(file);im.onerror=()=>{URL.revokeObjectURL(u);toast('That image could not be read',true);res(null)};
    im.onload=()=>{const V=300,m=document.createElement('div');m.className='crop';m.innerHTML=`<div class="crop-b" role="dialog" aria-modal="true" aria-label="Adjust photo"><h3>Adjust photo</h3><p>Drag the photo to position it. The circle is what will show on the website.</p>
        <div class="crop-s"><canvas width="${V}" height="${V}"></canvas><i></i></div>
        <div class="crop-c"><span>Zoom</span><button type="button" data-z="-1" aria-label="Zoom out">−</button><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><button type="button" data-z="1" aria-label="Zoom in">+</button></div>
        <div class="crop-c"><button type="button" class="ghost sm" data-rot="-90">↺ Rotate left</button><button type="button" class="ghost sm" data-rot="90">↻ Rotate right</button><button type="button" class="ghost sm" data-fit>Reset</button></div>
        <div class="crop-f"><button type="button" class="ghost" data-no>Cancel</button><button type="button" class="btn" data-ok>Use this photo</button></div></div>`;
      document.body.appendChild(m);const cv=$('canvas',m),g=cv.getContext('2d'),rng=$('input',m);let rot=0,z=1,x=0,y=0;
      const dims=()=>rot%180?[im.height,im.width]:[im.width,im.height],base=()=>{const d=dims();return V/Math.min(d[0],d[1])};
      const clamp=()=>{const d=dims(),s=base()*z,mx=Math.max(0,(d[0]*s-V)/2),my=Math.max(0,(d[1]*s-V)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))};
      const paint=(c,size)=>{const k=size/V,s=base()*z*k;c.save();c.fillStyle='#fff';c.fillRect(0,0,size,size);c.translate(size/2+x*k,size/2+y*k);c.rotate(rot*Math.PI/180);c.scale(s,s);c.imageSmoothingQuality='high';c.drawImage(im,-im.width/2,-im.height/2);c.restore()};
      const draw=()=>{clamp();paint(g,V)};draw();
      let drag=null;cv.addEventListener('pointerdown',e=>{drag={px:e.clientX,py:e.clientY,x,y};cv.setPointerCapture(e.pointerId)});
      cv.addEventListener('pointermove',e=>{if(!drag)return;const r=cv.getBoundingClientRect(),k=V/r.width;x=drag.x+(e.clientX-drag.px)*k;y=drag.y+(e.clientY-drag.py)*k;draw()});
      ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{drag=null}));
      cv.addEventListener('wheel',e=>{e.preventDefault();z=Math.max(1,Math.min(4,z-e.deltaY*.002));rng.value=z;draw()},{passive:false});
      rng.addEventListener('input',()=>{z=+rng.value;draw()});
      const done=v=>{URL.revokeObjectURL(u);m.remove();res(v)};
      m.addEventListener('click',e=>{const t=e.target;if(t.dataset.z){z=Math.max(1,Math.min(4,z+(+t.dataset.z)*.2));rng.value=z;draw()}if(t.dataset.rot){rot=(rot+(+t.dataset.rot)+360)%360;x=y=0;draw()}if('fit' in t.dataset){rot=0;z=1;x=y=0;rng.value=1;draw()}
        if('no' in t.dataset||t===m)done(null);if('ok' in t.dataset){const o=document.createElement('canvas');o.width=o.height=480;paint(o.getContext('2d'),480);o.toBlob(b=>done(b),'image/webp',.88)}})};
    im.src=u})}
  const top=(t,s,btn)=>`<div class="top"><div class="top-l"><button class="menu" id="menu" aria-label="Menu">☰</button><div><h1>${t}</h1><p>${s}</p></div></div><div class="top-r">${btn||''}</div></div>`;
  const PREV='<div class="note ok"><b>Live.</b> Changes you save here are published to the website. Visitors see them within about a minute.</div>';
  const siteBtn=(href,label)=>`<a class="ghost" href="${href}" target="_blank" rel="noopener">${label||'Preview on site'} ↗</a>`;
  const fmtD=t=>new Date(t).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});


  // ---------- charts ----------
  const PAL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17'];
  const nf=n=>Number(n).toLocaleString('en-IN');
  function kpis(items){return `<div class="kpis">${items.map(k=>`<div class="kpi"><span>${k[0]}</span><b>${k[1]}</b>${k[2]!=null?`<i class="${k[2]>0?'up':k[2]<0?'dn':''}">${k[2]>0?'▲':k[2]<0?'▼':'–'} ${k[2]===0?'no change':Math.abs(k[2])+'%'}</i>`:`<i>${k[3]||'&nbsp;'}</i>`}</div>`).join('')}</div>`}
  function lineChart(labels,series){const W=760,H=250,L=38,R=12,T=14,B=30,n=labels.length,mx=Math.max(4,...series.flatMap(s=>s.v)),top=Math.ceil(mx/4)*4;
    const x=i=>L+(n<=1?(W-L-R)/2:i*(W-L-R)/(n-1)),y=v=>T+(H-T-B)*(1-v/top),step=Math.max(1,Math.ceil(n/8));
    const grid=[0,1,2,3,4].map(k=>{const v=top/4*k;return `<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L-8}" y="${y(v)+4}" class="ax" text-anchor="end">${nf(v)}</text>`}).join('');
    const xl=labels.map((l,i)=>(i===n-1||(i%step===0&&n-1-i>=step*.7))?`<text x="${x(i)}" y="${H-8}" class="ax" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${esc(l)}</text>`:'').join('');
    const paths=series.map((s,k)=>{const pts=s.v.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`);return (k===0?`<path d="M${x(0)},${y(0)} L${pts.join(' L')} L${x(n-1)},${y(0)} Z" fill="${s.c}" opacity=".1"/>`:'')+`<path d="M${pts.join(' L')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+(n<=31?s.v.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.c}" stroke="#fff" stroke-width="1.5"/>`).join(''):'')}).join('');
    return `<div class="lc" data-c='${esc(JSON.stringify({labels,series:series.map(s=>({n:s.name,c:s.c,v:s.v})),L,R,W}))}'><div class="lg">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.name)}</span>`).join('')}</div><div class="lc-w"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.map(s=>s.name).join(' and '))} by day">${grid}${xl}${paths}<line class="ch" x1="0" x2="0" y1="${T}" y2="${H-B}" visibility="hidden"/></svg><div class="tip" hidden></div></div></div>`}
  function bindCharts(root){$$('.lc',root).forEach(box=>{const d=JSON.parse(box.dataset.c),svg=$('svg',box),tip=$('.tip',box),ch=$('.ch',box),w=$('.lc-w',box),n=d.labels.length;
      w.addEventListener('mousemove',e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*d.W,i=Math.max(0,Math.min(n-1,Math.round((px-d.L)/((d.W-d.L-d.R)/Math.max(1,n-1))))),cx=d.L+(n<=1?(d.W-d.L-d.R)/2:i*(d.W-d.L-d.R)/(n-1));
        ch.setAttribute('visibility','visible');ch.setAttribute('x1',cx);ch.setAttribute('x2',cx);tip.hidden=false;tip.innerHTML=`<b>${esc(d.labels[i])}</b>`+d.series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)} <em>${nf(s.v[i])}</em></span>`).join('');
        const tx=cx/d.W*r.width;tip.style.left=Math.min(r.width-160,Math.max(0,tx+12))+'px'});
      w.addEventListener('mouseleave',()=>{tip.hidden=true;ch.setAttribute('visibility','hidden')})})}
  function donut(rows,unit){rows=rows.filter(r=>r[1]>0);if(!rows.length)return '<p class="mut pad">No data yet.</p>';let other=false;if(rows.length>5){const rest=rows.slice(4).reduce((a,r)=>a+r[1],0);rows=rows.slice(0,4).concat([['Other',rest]]);other=true}
    const tot=rows.reduce((a,r)=>a+r[1],0),C=60,r0=38,r1=58,col=i=>other&&i===4?'#b9b2a6':PAL[i];let a0=-Math.PI/2;const gap=rows.length>1?.035:0;
    const arcs=rows.map((r,i)=>{const fr=r[1]/tot,a1=a0+fr*2*Math.PI,s=a0+gap/2,e=Math.max(s+.001,a1-gap/2),lg=e-s>Math.PI?1:0,p=(R,a)=>`${(C+R*Math.cos(a)).toFixed(2)},${(C+R*Math.sin(a)).toFixed(2)}`;a0=a1;
      const d=fr>=.999?`M${C},${C-r1} A${r1},${r1} 0 1 1 ${C-.01},${C-r1} L${C-.01},${C-r0} A${r0},${r0} 0 1 0 ${C},${C-r0} Z`:`M${p(r1,s)} A${r1},${r1} 0 ${lg} 1 ${p(r1,e)} L${p(r0,e)} A${r0},${r0} 0 ${lg} 0 ${p(r0,s)} Z`;
      return `<path d="${d}" fill="${col(i)}"><title>${esc(r[0])}: ${nf(r[1])} (${(fr*100).toFixed(0)}%)</title></path>`}).join('');
    return `<div class="dn"><svg viewBox="0 0 120 120" role="img" aria-label="Share by category">${arcs}<text x="60" y="59" text-anchor="middle" class="dn-n">${nf(tot)}</text><text x="60" y="73" text-anchor="middle" class="dn-u">${esc(unit||'total')}</text></svg>
      <ul>${rows.map((r,i)=>`<li><i style="background:${col(i)}"></i><span title="${esc(r[0])}">${esc(r[0])}</span><b>${nf(r[1])}</b><em>${(r[1]/tot*100).toFixed(0)}%</em></li>`).join('')}</ul></div>`}
  const hbars=(rows,tot)=>rows.length?rows.slice(0,8).map(r=>`<div class="bar"><span title="${esc(r[0])}">${esc(r[0])}</span><i><u style="width:${Math.max(3,r[1]/(tot||rows[0][1])*100)}%"></u></i><b>${nf(r[1])}</b></div>`).join(''):'<p class="mut pad">No data yet.</p>';
  function funnel(steps){const mx=Math.max(1,steps[0][1]);return `<div class="fn">${steps.map((s,i)=>`<div class="fn-r"><span>${esc(s[0])}</span><i><u style="width:${Math.max(2,s[1]/mx*100)}%"></u></i><b>${nf(s[1])}</b><em>${i?(steps[i-1][1]?(s[1]/steps[i-1][1]*100).toFixed(0)+'% of the step before':'–'):''}</em></div>`).join('')}</div>`}
  const uniq=a=>new Set(a).size,cnt=(arr,fn)=>{const m={};arr.forEach(x=>{const k=fn(x);if(k)m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const srcOf=e=>e.src?e.src+(e.med?' / '+e.med:''):(e.ref||'Direct');
  function stats(ev,leads,from,to){ev=ev.filter(e=>e.t>=from&&e.t<to);leads=leads.filter(l=>l.t>=from&&l.t<to);const pv=ev.filter(e=>e.type==='pageview'),first={};ev.forEach(e=>{if(!first[e.sid])first[e.sid]=e});const sess=Object.values(first);
    return {ev,leads,pv,sess,visitors:uniq(ev.map(e=>e.vid)),sessions:sess.length,conv:sess.length?leads.length/sess.length*100:0}}
  const delta=(a,b)=>b?Math.round((a-b)/b*100):(a?null:0);
  function daily(st,days){const labels=[],pv=[],vis=[];for(let i=days-1;i>=0;i--){const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-i);const t0=a.getTime(),t1=t0+864e5;labels.push(a.toLocaleDateString('en-IN',{day:'numeric',month:'short'}));
      pv.push(st.pv.filter(e=>e.t>=t0&&e.t<t1).length);vis.push(uniq(st.ev.filter(e=>e.t>=t0&&e.t<t1).map(e=>e.vid)))}return {labels,series:[{name:'Page views',c:PAL[0],v:pv},{name:'Visitors',c:PAL[1],v:vis}]}}

  // ---------- generic form ----------
  // field: {s:'text'|'config'|'hero'|'popup'|'tracking', k:key, label, type:'text'|'area'|'html'|'list'|'image'|'toggle'|'number'|'select'|'url', page:url for default, d:default, help, opts}
  async function form(groups,opts){opts=opts||{};let n=0;const fields=[];
    for(const g of groups)for(const f of g.fields){f.id='f'+(n++);f.def=f.d!==undefined?f.d:(f.page?await pageDefault(f.page,f.k):'');const cur=(content[f.s]||{})[f.k];f.val=cur!==undefined&&cur!==null?cur:f.def;f.over=cur!==undefined&&cur!==null&&cur!==f.def;fields.push(f)}
    const inp=f=>{const v=f.val==null?'':f.val;
      if(f.type==='area'||f.type==='html'||f.type==='list')return `<textarea id="${f.id}" rows="${f.rows||(f.type==='list'?6:3)}" ${f.type==='html'?'spellcheck="false"':''}>${esc(v)}</textarea>`;
      if(f.type==='toggle')return `<label class="sw"><input type="checkbox" id="${f.id}" ${v!==false&&v!=='false'?'checked':''}><span></span><em>${esc(f.on||'On')}</em></label>`;
      if(f.type==='select')return `<select id="${f.id}">${f.opts.map(o=>`<option value="${esc(o[0])}" ${String(v)===String(o[0])?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
      if(f.type==='image')return `<div class="imgf" id="${f.id}" data-ref="${esc(v)}"><div class="imgf-p"></div><div class="imgf-b"><label class="ghost sm">Upload image<input type="file" accept="image/*" hidden></label><button type="button" class="ghost sm" data-rm>Use original</button></div></div>`;
      return `<input id="${f.id}" type="${f.type==='number'?'number':f.type==='url'?'url':'text'}" value="${esc(v)}" ${f.ph?`placeholder="${esc(f.ph)}"`:''} ${f.type==='number'?'min="0" step="0.5"':''}>`};
    const html=groups.map(g=>`<div class="card"><div class="card-h"><h2>${g.title}</h2>${g.side||''}</div><div class="fgrid">${g.intro?`<p class="fintro">${g.intro}</p>`:''}${g.fields.map(f=>`<div class="fld ${f.wide||['area','html','list','image'].includes(f.type)?'wide':''}"><label for="${f.id}">${esc(f.label)}${f.over?'<i class="dot" title="Changed from the original"></i>':''}</label>${inp(f)}${f.help?`<small>${f.help}</small>`:''}</div>`).join('')}</div></div>`).join('')+
      `<div class="savebar"><button class="btn" id="save">${opts.saveLabel||'Save changes'}</button><button class="ghost" id="reset">Reset this page to original</button><span>${opts.hint||''}</span></div>`;
    const bind=()=>{fields.filter(f=>f.type==='image').forEach(async f=>{const box=$('#'+f.id),p=$('.imgf-p',box),show=async()=>{const u=await imgURL(box.dataset.ref||f.def);p.innerHTML=u?`<img src="${esc(u)}" alt="">`:'<span>No image</span>'};show();
        $('input',box).addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const r=await resize(file,f.max||1600);box.dataset.ref=await S.putMedia(r.blob);show();toast('Image added. Press Save changes.')}catch(_){toast('That image could not be read',true)}});
        $('[data-rm]',box).addEventListener('click',()=>{box.dataset.ref='';show()})});
      $('#save').addEventListener('click',async()=>{fields.forEach(f=>{const e=$('#'+f.id);let v=f.type==='toggle'?e.checked:f.type==='image'?e.dataset.ref:e.value;if(f.type==='number')v=v===''?'':+v;if(typeof v==='string')v=v.trim();
          content[f.s]=content[f.s]||{};if(v===f.def||v===''&&f.type!=='toggle'&&!f.keepEmpty)delete content[f.s][f.k];else content[f.s][f.k]=v});await save();if(opts.after)opts.after();go(current)});
      $('#reset').addEventListener('click',async()=>{if(!confirm('Discard the changes on this page and go back to the original content?'))return;fields.forEach(f=>{if(content[f.s])delete content[f.s][f.k]});await save('Reset to original');go(current)})};
    return {html,bind}}

  // ---------- views ----------
  const T=(k,label,type,page,extra)=>Object.assign({s:'text',k,label,type:type||'text',page},extra||{});
  const HOME='../index.html';
  const V={
    async dash(){const [leads,ev]=await Promise.all([S.all('leads').catch(()=>[]),S.all('events').catch(()=>[])]);const now=Date.now(),D=7*864e5,cur=stats(ev,leads,now-D,now+1),prev=stats(ev,leads,now-2*D,now-D),d14=daily(stats(ev,leads,now-14*864e5,now+1),14);
      const html=top('Dashboard',`Welcome back, ${esc(user)}. Last 7 days, compared with the 7 days before.`,siteBtn('../index.html','View website'))+
       kpis([['Visitors',nf(cur.visitors),delta(cur.visitors,prev.visitors)],['Visits',nf(cur.sessions),delta(cur.sessions,prev.sessions)],['Page views',nf(cur.pv.length),delta(cur.pv.length,prev.pv.length)],['Enquiries',nf(cur.leads.length),delta(cur.leads.length,prev.leads.length)],['Conversion',cur.conv.toFixed(1)+'%',null,'enquiries per visit'],['New enquiries',nf(leads.filter(l=>l.status==='New').length),null,'waiting for a call']])+
       `<div class="two w21"><div class="card"><div class="card-h"><h2>Traffic, last 14 days</h2><button class="ghost sm" data-v="analytics">Full analytics</button></div>${lineChart(d14.labels,d14.series)}</div>
        <div class="card"><div class="card-h"><h2>Where visits come from</h2></div>${donut(cnt(cur.sess,srcOf),'visits')}</div></div>
       <div class="two"><div class="card"><div class="card-h"><h2>Latest enquiries</h2><button class="ghost sm" data-v="leads">See all</button></div>${leads.length?`<div class="tw"><table><thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Project</th><th>Status</th></tr></thead><tbody>${leads.slice().reverse().slice(0,6).map(l=>`<tr><td class="nw">${fmtD(l.t)}</td><td><b>${esc(l.name)}</b></td><td class="nw">${esc(l.phone)}</td><td>${esc(l.need)}</td><td><span class="pill s-${esc(l.status)}">${esc(l.status)}</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty sm"><p>No enquiries yet. Submissions from the lead popup and the contact form appear here.</p></div>'}</div>
        <div class="card"><div class="card-h"><h2>Quick actions</h2></div><div class="qa"><button data-v="gallery">Add a project</button><button data-v="home">Edit home page</button><button data-v="home">Choose header: 3D or video</button><button data-v="popup">Change lead popup image</button><button data-v="testimonials">Manage testimonials</button><button data-v="tags">Connect Google / Meta tags</button><button data-v="utm">Create a campaign link</button><button data-v="settings">Update contact details</button></div></div></div>`;
      return {html,bind(){bindCharts(view)}}},

    async leads(){let leads=(await S.all('leads')).reverse();
      const html=top('Enquiries','Submissions from the lead popup and the contact form.',`<button class="ghost" id="csv">Export CSV</button>`)+
       `
       <div class="card"><div class="card-h"><h2>All enquiries</h2><div class="tools"><input type="search" id="lq" placeholder="Search name, phone, project"><select id="ls"><option value="">All statuses</option><option>New</option><option>Contacted</option><option>Site visit</option><option>Quoted</option><option>Won</option><option>Lost</option></select><select id="lf2"><option value="">All sources</option><option>Lead popup</option><option>Contact form</option></select></div></div>
       <div class="tw"><table><thead><tr><th>Date</th><th>Customer</th><th>Project type</th><th>Location / Budget</th><th>Came from</th><th>Status</th><th>Notes</th><th></th></tr></thead><tbody id="lb"></tbody></table></div><div class="empty" id="le" hidden><h3>No enquiries to show</h3><p>Every submission of the lead popup or the contact form appears here with its source and campaign.</p></div></div>`;
      const bind=()=>{const ST=['New','Contacted','Site visit','Quoted','Won','Lost'];const draw=()=>{const q=$('#lq').value.trim().toLowerCase(),s=$('#ls').value,f=$('#lf2').value;const rows=leads.filter(l=>(!s||l.status===s)&&(!f||l.form===f)&&(!q||[l.name,l.phone,l.email,l.need,l.location].join(' ').toLowerCase().includes(q)));
          $('#lb').innerHTML=rows.map(l=>`<tr data-id="${l.id}"><td>${fmtD(l.t)}</td><td><b>${esc(l.name)}</b><br><a class="lnk" href="tel:${esc(String(l.phone).replace(/\s/g,''))}">${esc(l.phone)}</a>${l.email?`<br><span class="mut">${esc(l.email)}</span>`:''}</td><td>${esc(l.need)}${l.message?`<br><span class="mut clip" title="${esc(l.message)}">${esc(l.message)}</span>`:''}</td><td>${esc(l.location||'–')}<br><span class="mut">${esc(l.budget||'')}</span></td>
            <td><span class="pill">${esc(l.form||'')}</span><br><span class="mut">${esc(l.src?(l.src+(l.med?' / '+l.med:'')):(l.ref||'Direct'))}${l.camp?' · '+esc(l.camp):''}<br>${esc(l.page||'')} · ${esc(l.dev||'')}</span></td>
            <td><select class="st s-${esc(l.status)}" data-st>${ST.map(x=>`<option ${x===l.status?'selected':''}>${x}</option>`).join('')}</select></td><td><textarea class="nt" data-nt rows="2" placeholder="Add a note">${esc(l.notes||'')}</textarea></td><td><button class="x" data-del title="Delete">✕</button></td></tr>`).join('');$('#le').hidden=rows.length>0};
        ['#lq','#ls','#lf2'].forEach(i=>$(i).addEventListener('input',draw));draw();
        $('#lb').addEventListener('change',async e=>{const tr=e.target.closest('tr');if(!tr)return;const l=leads.find(x=>x.id==tr.dataset.id);if(e.target.matches('[data-st]')){l.status=e.target.value;e.target.className='st s-'+l.status}if(e.target.matches('[data-nt]'))l.notes=e.target.value;await S.put('leads',l);toast('Updated');badges()});
        $('#lb').addEventListener('click',async e=>{if(!e.target.matches('[data-del]'))return;const tr=e.target.closest('tr');if(!confirm('Delete this enquiry?'))return;await S.del('leads',+tr.dataset.id);leads=leads.filter(x=>x.id!=tr.dataset.id);draw();badges()});
        $('#csv').addEventListener('click',()=>{if(!leads.length)return toast('No enquiries to export',true);const cols=['t','name','phone','email','need','location','budget','message','form','page','src','med','camp','ref','dev','status','notes'];
          const csv=[cols.join(',')].concat(leads.map(l=>cols.map(c=>'"'+String(c==='t'?new Date(l.t).toISOString():l[c]==null?'':l[c]).replace(/"/g,'""')+'"').join(','))).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='dwaaraka-enquiries.csv';a.click()})};
      return {html,bind}},

    async analytics(){const [evAll,leadsAll]=await Promise.all([S.all('events').catch(()=>[]),S.all('leads').catch(()=>[])]);
      const html=top('Analytics','Visits, traffic sources, campaigns and conversions on the website.',`<div class="seg" id="rng"><button data-d="7" class="on">7 days</button><button data-d="30">30 days</button><button data-d="90">90 days</button></div>`)+`<div id="an"></div>`;
      const bind=()=>{const draw=d=>{const now=Date.now(),D=d*864e5,st=stats(evAll,leadsAll,now-D,now+1),pr=stats(evAll,leadsAll,now-2*D,now-D),dl=daily(st,d),act=t=>st.ev.filter(e=>e.type===t).length;
          $('#an').innerHTML=kpis([['Visitors',nf(st.visitors),delta(st.visitors,pr.visitors)],['Visits',nf(st.sessions),delta(st.sessions,pr.sessions)],['Page views',nf(st.pv.length),delta(st.pv.length,pr.pv.length)],['Pages per visit',st.sessions?(st.pv.length/st.sessions).toFixed(1):'0',null,'average'],['Enquiries',nf(st.leads.length),delta(st.leads.length,pr.leads.length)],['Conversion',st.conv.toFixed(1)+'%',null,'enquiries per visit']])+
           `<div class="card"><div class="card-h"><h2>Page views and visitors by day</h2><span class="mut">Arrows above compare with the previous ${d} days</span></div>${lineChart(dl.labels,dl.series)}</div>
            <div class="three"><div class="card"><div class="card-h"><h2>Traffic sources</h2></div>${donut(cnt(st.sess,srcOf),'visits')}</div><div class="card"><div class="card-h"><h2>Devices</h2></div>${donut(cnt(st.sess,e=>e.dev),'visits')}</div><div class="card"><div class="card-h"><h2>Enquiries by source</h2></div>${donut(cnt(st.leads,srcOf),'enquiries')}</div></div>
            <div class="two"><div class="card"><div class="card-h"><h2>Lead popup funnel</h2></div>${funnel([['Visits',st.sessions],['Lead popup shown',uniq(st.ev.filter(e=>e.type==='popup_open').map(e=>e.sid))],['Popup enquiries sent',st.leads.filter(l=>l.form==='Lead popup').length]])}</div>
             <div class="card"><div class="card-h"><h2>Actions on the site</h2></div><div class="bars">${hbars([['Consultation button clicks',act('consult_click')],['Call clicks',act('call_click')],['WhatsApp clicks',act('whatsapp_click')],['Email clicks',act('email_click')],['Social link clicks',act('social_click')],['Scrolled half a page',act('scroll_50')],['Scrolled to the end',act('scroll_90')]].filter(r=>r[1]).sort((a,b)=>b[1]-a[1]),0)}</div></div></div>
            <div class="two"><div class="card"><div class="card-h"><h2>Top pages</h2></div><div class="bars">${hbars(cnt(st.pv,e=>e.path),st.pv.length)}</div></div><div class="card"><div class="card-h"><h2>Campaigns</h2><button class="ghost sm" data-v="utm">Create a link</button></div><div class="bars">${hbars(cnt(st.sess,e=>e.camp),0)}</div></div></div>
            <div class="two"><div class="card"><div class="card-h"><h2>Visitor cities</h2></div><div class="bars">${hbars(cnt(st.sess,e=>e.city),st.sessions)}</div></div><div class="card"><div class="card-h"><h2>About these numbers</h2></div><div class="fgrid"><p class="fintro">Counted by the website itself, starting when the database was connected. A visitor is one browser; a visit is one browsing session. Search-engine robots are left out. For Google Analytics and Meta reports, add your IDs under Marketing tags.</p><div class="fld wide"><button class="ghost danger" id="clr">Delete all visit data</button></div></div></div></div>`;
          bindCharts($('#an'));$('#clr').addEventListener('click',async()=>{if(!confirm('Delete all recorded visit data? This cannot be undone.'))return;await S.clear('events');go('analytics')})};
        $('#rng').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#rng button').forEach(x=>x.classList.toggle('on',x===b));draw(+b.dataset.d)});draw(7)};
      return {html,bind}},

    async tags(){const f=await form([{title:'Google',intro:'Paste the ID only. The site loads the tag on every page and sends enquiry events to it.',fields:[
        {s:'tracking',k:'ga4',label:'Google Analytics 4 measurement ID',ph:'G-XXXXXXXXXX',help:'Sends page views, plus a <b>generate_lead</b> event for every enquiry.'},
        {s:'tracking',k:'gtm',label:'Google Tag Manager container ID',ph:'GTM-XXXXXXX',help:'Use this if your tags are managed in Tag Manager.'},
        {s:'tracking',k:'ads',label:'Google Ads conversion ID',ph:'AW-123456789',help:'Enables Google Ads remarketing and conversion tracking.'}]},
       {title:'Meta and others',fields:[{s:'tracking',k:'pixel',label:'Meta (Facebook / Instagram) Pixel ID',ph:'123456789012345',help:'Sends PageView, plus a <b>Lead</b> event for every enquiry.'},
        {s:'tracking',k:'clarity',label:'Microsoft Clarity project ID',ph:'abcd1234ef',help:'Free heatmaps and session recordings.'}]}],{hint:'IDs with the wrong format are ignored.'});
      return {html:top('Marketing tags','Connect Google Analytics, Tag Manager, Google Ads, Meta Pixel and Clarity.')+PREV+f.html,bind:f.bind}},

    async utm(){content.campaigns=content.campaigns||[];const pages=[['','Home page'],['contact.html','Contact page'],['services.html','Services']].concat(A.services.map(s=>['services/'+s.slug+'.html','Service: '+s.title]),[['projects.html','Projects'],['testimonials.html','Reviews'],['blog/','Blog']]);
      const html=top('Campaign links','Build tagged links for ads, WhatsApp broadcasts, Instagram and email, so every visit and enquiry shows where it came from.')+
      `<div class="card"><div class="card-h"><h2>Create a link</h2></div><div class="fgrid"><div class="fld"><label>Landing page</label><select id="u-p">${pages.map(p=>`<option value="${esc(p[0])}">${esc(p[1])}</option>`).join('')}</select></div>
        <div class="fld"><label>Source</label><input id="u-s" list="u-sl" placeholder="google, facebook, instagram, whatsapp"><datalist id="u-sl"><option>google<option>facebook<option>instagram<option>whatsapp<option>youtube<option>email<option>justdial</datalist><small>Where the visitor comes from.</small></div>
        <div class="fld"><label>Medium</label><input id="u-m" list="u-ml" placeholder="cpc, social, broadcast, email"><datalist id="u-ml"><option>cpc<option>social<option>paid_social<option>broadcast<option>email<option>referral<option>qr</datalist><small>The kind of traffic.</small></div>
        <div class="fld"><label>Campaign name</label><input id="u-c" placeholder="modular-kitchen-jan"><small>Your name for this campaign.</small></div>
        <div class="fld"><label>Ad or content (optional)</label><input id="u-t" placeholder="video-1"></div>
        <div class="fld wide"><label>Your link</label><div class="copy"><input id="u-o" readonly><button class="btn" id="u-copy">Copy</button><button class="ghost" id="u-save">Save to list</button></div></div></div></div>
       <div class="card"><div class="card-h"><h2>Saved links</h2></div><div class="tw"><table><thead><tr><th>Campaign</th><th>Source / medium</th><th>Link</th><th></th></tr></thead><tbody id="u-l"></tbody></table></div><div class="empty sm" id="u-e" hidden><p>No saved links yet.</p></div></div>`;
      const bind=()=>{const base=location.origin+'/',slug=v=>v.trim().toLowerCase().replace(/\s+/g,'-');const make=()=>{const q=new URLSearchParams();[['utm_source','#u-s'],['utm_medium','#u-m'],['utm_campaign','#u-c'],['utm_content','#u-t']].forEach(([k,i])=>{const v=slug($(i).value);if(v)q.set(k,v)});const s=q.toString();$('#u-o').value=base+$('#u-p').value+(s?'?'+s:'')};
        ['#u-p','#u-s','#u-m','#u-c','#u-t'].forEach(i=>$(i).addEventListener('input',make));make();
        const cp=t=>navigator.clipboard.writeText(t).then(()=>toast('Link copied')).catch(()=>toast('Select the link and copy it',true));$('#u-copy').addEventListener('click',()=>cp($('#u-o').value));
        const list=()=>{$('#u-l').innerHTML=content.campaigns.map((c,i)=>`<tr><td><b>${esc(c.camp||'–')}</b></td><td>${esc(c.src)} / ${esc(c.med)}</td><td class="t"><span class="mut brk">${esc(c.url)}</span></td><td class="nw"><button class="ghost sm" data-cp="${i}">Copy</button> <button class="x" data-rm="${i}">✕</button></td></tr>`).join('');$('#u-e').hidden=content.campaigns.length>0};list();
        $('#u-save').addEventListener('click',async()=>{if(!$('#u-s').value.trim())return toast('Add a source first',true);content.campaigns.unshift({camp:slug($('#u-c').value),src:slug($('#u-s').value),med:slug($('#u-m').value),url:$('#u-o').value});await save('Link saved');list()});
        $('#u-l').addEventListener('click',async e=>{if(e.target.dataset.cp)cp(content.campaigns[+e.target.dataset.cp].url);if(e.target.dataset.rm){content.campaigns.splice(+e.target.dataset.rm,1);await save('Removed');list()}})};
      return {html,bind}},

    async home(){const f=await form([
       {title:'Header',intro:'Choose what visitors see at the top of the home page.',fields:[
        {s:'hero',k:'mode',label:'Header style',type:'select',d:'3d',opts:[['3d','3D scroll animation (current)'],['video','Video with parallax effect']],help:'The 3D header moves the camera through the DWAARAKA letters as the visitor scrolls. The video header plays a looping film behind the heading and drifts as the page scrolls.'},
        {s:'hero',k:'video',label:'Video link (MP4) for the video header',type:'url',ph:'https://…/your-video.mp4',help:'Leave empty to use the built-in film of the DWAARAKA room, or paste a link to an MP4 file hosted elsewhere.'},
        {s:'hero',k:'poster',label:'Still image shown while the video loads',type:'image',d:'assets/hero/hero-poster.jpg'},
        T('home.hero.kicker','Small line above the heading','text',HOME),T('home.hero.title','Heading','html',HOME,{rows:2,help:'Wrap a word in &lt;em&gt;…&lt;/em&gt; to show it in gold italics.'}),T('home.hero.cta','Button text (shown on phones)','text',HOME)]},
       {title:'About section',fields:[T('home.about.title','Heading','html',HOME,{rows:2}),T('home.about.text','Paragraph','area',HOME,{rows:4}),
        T('home.about.s1t','Step 1 title','text',HOME),T('home.about.s1d','Step 1 text','text',HOME),T('home.about.s2t','Step 2 title','text',HOME),T('home.about.s2d','Step 2 text','text',HOME),T('home.about.s3t','Step 3 title','text',HOME),T('home.about.s3d','Step 3 text','text',HOME),T('home.about.s4t','Step 4 title','text',HOME),T('home.about.s4d','Step 4 text','text',HOME)]},
       {title:'Services section',side:'<button class="ghost sm" data-v="services">Edit each service</button>',fields:[T('home.services.title','Heading','html',HOME,{rows:2}),T('home.services.text','Line under the heading','area',HOME,{rows:2})]},
       {title:'Projects section',side:'<button class="ghost sm" data-v="gallery">Manage projects</button>',fields:[T('home.projects.title','Heading','html',HOME,{rows:2}),T('home.projects.text','Line under the heading','area',HOME,{rows:2})]},
       {title:'Reviews and blog sections',side:'<button class="ghost sm" data-v="testimonials">Manage testimonials</button>',fields:[T('home.testimonials.title','Reviews heading','html',HOME,{rows:2}),T('home.blog.title','Blog heading','html',HOME,{rows:2})]},
       {title:'Contact band',fields:[T('home.contact.title','Heading','html',HOME,{rows:2}),T('home.contact.text','Line under the heading','area',HOME,{rows:2})]}]);
      return {html:top('Home page','Header style and the text of every section. The About, Services, Projects and Reviews pages use the same text.',siteBtn('../index.html'))+PREV+f.html,bind:f.bind}},

    async popup(){const f=await form([{title:'Behaviour',fields:[{s:'popup',k:'enabled',label:'Lead popup',type:'toggle',d:true,on:'Show the popup to visitors'},{s:'popup',k:'delay',label:'Open after (seconds)',type:'number',d:2,help:'It opens once per visit, on every page except Contact.'}]},
       {title:'Image side',fields:[{s:'popup',k:'image',label:'Popup image',type:'image',d:'assets/projects/p5/02.webp',max:1400},{s:'popup',k:'imgTitle',label:'Line over the image',d:'Your home, designed around you'},{s:'popup',k:'imgText',label:'Small text over the image',type:'area',d:'3D design preview before any work begins, and one team from drawing to handover.',rows:2}]},
       {title:'Form side',fields:[{s:'popup',k:'label',label:'Small label',d:'Free Consultation'},{s:'popup',k:'title',label:'Heading',type:'html',d:'Planning your <em>interiors?</em>',rows:2},{s:'popup',k:'text',label:'Line under the heading',type:'area',d:'Leave your details and our design team will call you back.',rows:2},{s:'popup',k:'button',label:'Button text',d:'Get a Free Consultation →'}]}]);
      return {html:top('Lead popup','The enquiry popup that opens on the website.',siteBtn('../index.html?popup=1','Open popup on site'))+PREV+f.html,bind:f.bind}},

    async contactp(){const CP='../contact.html';const f=await form([{title:'Contact page text',fields:[T('contact.title','Heading','html',CP,{rows:2}),T('contact.text','Paragraph','area',CP,{rows:3}),T('contact.form_title','Form heading','text',CP),T('contact.form_text','Line under the form heading','text',CP)]},
       {title:'Map',fields:[T('contact.map_title','Map heading','html',CP,{rows:2}),T('contact.map','Google Maps embed link','area',CP,{rows:3,help:'In Google Maps choose Share → Embed a map, and paste the link that starts with https://www.google.com/maps/embed'})]}]);
      return {html:top('Contact page','Text and map on the Contact Us page.',siteBtn('../contact.html'))+PREV+`<div class="note plain">Phone, email, address and social links are edited under <button class="lnk" data-v="settings">Settings</button>.</div>`+f.html,bind:f.bind}},

    async settings(){const C=window.DW_CONFIG_DEFAULT,g=k=>({s:'config',k,d:C[k]||''});const f=await form([{title:'Contact details',fields:[Object.assign(g('phone'),{label:'Phone'}),Object.assign(g('email'),{label:'Email'}),Object.assign(g('whatsapp'),{label:'WhatsApp number',ph:'919945412512',help:'Digits only with country code. When set, enquiry forms open WhatsApp.'}),Object.assign(g('address'),{label:'Studio address',type:'area',rows:2}),Object.assign(g('mapsUrl'),{label:'Google Maps link for the address',type:'url'})]},
       {title:'Links',fields:[Object.assign(g('googleReviewsUrl'),{label:'Google reviews link',type:'url'}),Object.assign(g('instagram'),{label:'Instagram',type:'url'}),Object.assign(g('facebook'),{label:'Facebook',type:'url'}),Object.assign(g('youtube'),{label:'YouTube',type:'url'})]}]);
      const html=top('Settings','Contact details and links used across the whole website.')+PREV+f.html+
       `<div class="card"><div class="card-h"><h2>Admin access</h2></div><dl class="set"><dt>Signed in as</dt><dd>${esc(user)}</dd><dt>Session</dt><dd>Signs out automatically after 8 hours</dd><dt>Password</dt><dd>Kept on the server as a one-way hash; ask your web team to change it</dd></dl></div>
        <div class="card"><div class="card-h"><h2>Restore original content</h2></div><div class="fgrid"><p class="fintro">Removes every edit made in this panel (texts, images, header choice, projects, testimonials, tags) and returns the website to its original content. Enquiries and analytics are kept.</p><div class="fld wide"><button class="ghost danger" id="wipe">Restore the original website content</button></div></div></div>`;
      return {html,bind(){f.bind();$('#wipe').addEventListener('click',async()=>{if(!confirm('Remove every edit made in this panel and return the website to its original content? Enquiries and analytics are kept.'))return;content={text:{}};await save('Original content restored');badges();go('settings')})}}},

    async gallery(){let P=JSON.parse(JSON.stringify(content.projects||window.DW_PROJECTS_DEFAULT||[]));let open=-1,dirty=false;
      const html=top('Projects','Add, edit and arrange the projects shown on the Projects page and the home page.',siteBtn('../projects.html'))+PREV+`<div class="savebar topbar"><button class="btn" id="g-add">+ Add new project</button><button class="ghost" id="g-save">Save and publish</button><button class="ghost" id="g-reset">Reset to original</button><span id="g-d"></span></div><div id="g"></div>`;
      const bind=()=>{const mark=()=>{dirty=true;$('#g-d').textContent='Unsaved changes'};
        const draw=async()=>{const parts=[];for(let i=0;i<P.length;i++){const p=P[i];const cover=p.images[0]?await imgURL(p.images[0].thumb||p.images[0].src):'';
            let body='';if(open===i){const th=[];for(let k=0;k<p.images.length;k++)th.push(`<figure data-k="${k}"><img src="${esc(await imgURL(p.images[k].thumb||p.images[k].src))}" alt=""><input value="${esc(p.images[k].cap||'')}" placeholder="Caption" data-cap><div><button class="ghost sm" data-first ${k===0?'disabled':''}>Make cover</button><button class="x" data-xi title="Remove image">✕</button></div></figure>`);
              body=`<div class="g-body"><div class="fgrid"><div class="fld"><label>Project title</label><input data-f="title" value="${esc(p.title)}"></div><div class="fld"><label>Location</label><input data-f="place" value="${esc(p.place||'')}"></div><div class="fld wide"><label>Short description</label><textarea data-f="desc" rows="2">${esc(p.desc||'')}</textarea></div></div>
                <div class="g-imgs">${th.join('')}<label class="g-up"><span>+ Add images</span><small>JPG, PNG or WebP. You can pick several.</small><input type="file" accept="image/*" multiple hidden data-up></label></div></div>`}
            parts.push(`<div class="card g-p ${open===i?'open':''}" data-i="${i}"><div class="g-h"><div class="g-c">${cover?`<img src="${esc(cover)}" alt="">`:''}</div><div class="g-t"><b>${esc(p.title||'Untitled project')}</b><small>${esc(p.place||'')} · ${p.images.length} images</small></div><div class="g-a"><button class="ghost sm" data-up1 ${i===0?'disabled':''}>↑</button><button class="ghost sm" data-dn ${i===P.length-1?'disabled':''}>↓</button><button class="ghost sm" data-ed>${open===i?'Close':'Edit'}</button><button class="x" data-xp title="Delete project">✕</button></div></div>${body}</div>`)}
          $('#g').innerHTML=parts.join('')||'<div class="card"><div class="empty"><h3>No projects</h3><p>Press “Add new project” to create the first one.</p></div></div>'};
        draw();
        $('#g').addEventListener('click',async e=>{const c=e.target.closest('.g-p');if(!c)return;const i=+c.dataset.i,p=P[i];
          if(e.target.matches('[data-ed]')){open=open===i?-1:i;return draw()}
          if(e.target.matches('[data-up1]')){[P[i-1],P[i]]=[P[i],P[i-1]];open=-1;mark();return draw()}if(e.target.matches('[data-dn]')){[P[i+1],P[i]]=[P[i],P[i+1]];open=-1;mark();return draw()}
          if(e.target.matches('[data-xp]')){if(!confirm('Delete the project "'+(p.title||'Untitled')+'" and its images from the gallery?'))return;P.splice(i,1);open=-1;mark();return draw()}
          const fg=e.target.closest('figure');if(fg){const k=+fg.dataset.k;if(e.target.matches('[data-xi]')){p.images.splice(k,1);mark();return draw()}if(e.target.matches('[data-first]')){p.images.unshift(p.images.splice(k,1)[0]);mark();return draw()}}});
        $('#g').addEventListener('input',e=>{const c=e.target.closest('.g-p');if(!c)return;const p=P[+c.dataset.i];if(e.target.dataset.f){p[e.target.dataset.f]=e.target.value;mark()}if(e.target.matches('[data-cap]')){p.images[+e.target.closest('figure').dataset.k].cap=e.target.value;mark()}});
        $('#g').addEventListener('change',async e=>{if(!e.target.matches('[data-up]'))return;const p=P[+e.target.closest('.g-p').dataset.i];toast('Adding images…');for(const file of e.target.files){try{const r=await resize(file,1600),t=await resize(file,640);const src=await S.putMedia(r.blob),th=await S.putMedia(t.blob);p.images.push({src,thumb:th,cap:file.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '),w:r.w,h:r.h})}catch(_){toast('One image could not be read',true)}}mark();draw()});
        $('#g-add').addEventListener('click',()=>{P.unshift({id:'p'+Date.now().toString(36),title:'New project',place:'Bengaluru',desc:'',images:[]});open=0;mark();draw();scrollTo(0,0)});
        $('#g-save').addEventListener('click',async()=>{const bad=P.find(p=>!p.images.length);if(bad)return toast('"'+(bad.title||'Untitled')+'" has no images yet',true);content.projects=P;await save('Projects saved and published');dirty=false;$('#g-d').textContent='';badges()});
        $('#g-reset').addEventListener('click',async()=>{if(!confirm('Go back to the original projects?'))return;delete content.projects;await save('Projects reset');badges();go('gallery')})};
      return {html,bind}},

    async testimonials(){let R=JSON.parse(JSON.stringify(content.reviews||window.DW_REVIEWS_DEFAULT||[])),O=JSON.parse(JSON.stringify(content.customReviews||[]));const M=Object.assign({},window.DW_REVIEW_META_DEFAULT,content.reviewMeta);let mode=content.reviewMode||'google',open=-1,oOpen=-1,tab=mode==='custom'?'own':'google';
      const html=top('Testimonials','Choose which reviews the website shows, and manage them.',siteBtn('../testimonials.html'))+PREV+
       `<div class="card"><div class="card-h"><h2>What to show on the website</h2></div><div class="modes" id="t-mode">
          <label><input type="radio" name="tm" value="google"><span><b>Google reviews</b><small>The reviews from your Google listing, with the Google rating.</small></span></label>
          <label><input type="radio" name="tm" value="custom"><span><b>Your own testimonials</b><small>Testimonials you add here, with client name, location and photo.</small></span></label>
          <label><input type="radio" name="tm" value="both"><span><b>Both</b><small>Your own testimonials first, then the Google reviews.</small></span></label></div></div>
        <div class="savebar topbar"><button class="btn" id="t-save">Save and publish</button><div class="seg" id="t-tab"><button data-t="own">Your testimonials <em id="c-own"></em></button><button data-t="google">Google reviews <em id="c-g"></em></button></div><span id="t-d"></span></div>
        <div id="p-own"><div class="card"><div class="card-h"><h2>Your testimonials</h2><button class="btn sm" id="o-add">+ Add testimonial</button></div><div id="o"></div></div></div>
        <div id="p-google"><div class="card"><div class="card-h"><h2>Google rating</h2></div><div class="fgrid"><div class="fld"><label>Google rating</label><input id="t-r" type="number" min="1" max="5" step="0.1" value="${esc(M.rating||'')}"></div><div class="fld"><label>Number of Google reviews</label><input id="t-c" type="number" min="0" value="${esc(M.count||'')}"></div></div></div>
         <div class="card"><div class="card-h"><h2>Google reviews</h2><div class="tools"><input type="search" id="t-q" placeholder="Search name or text"><select id="t-f"><option value="">All</option><option value="v">Shown on site</option><option value="h">Hidden</option></select><button class="ghost sm" id="t-add">+ Add</button><button class="ghost sm" id="t-reset">Reset to original</button></div></div><div id="t"></div></div></div>`;
      const bind=()=>{const mark=()=>{$('#t-d').textContent='Unsaved changes'};
        const counts=()=>{$('#c-own').textContent=O.filter(r=>!r.hidden).length;$('#c-g').textContent=R.filter(r=>!r.hidden).length};
        const setTab=t=>{tab=t;$('#p-own').hidden=t!=='own';$('#p-google').hidden=t!=='google';$$('#t-tab button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
        $$('#t-mode input').forEach(i=>{i.checked=i.value===mode;i.addEventListener('change',()=>{mode=i.value;mark();setTab(mode==='google'?'google':'own')})});
        $('#t-tab').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)});setTab(tab);counts();
        // ----- own testimonials -----
        const drawO=async()=>{const rows=[];for(let i=0;i<O.length;i++){const r=O[i],ph=r.photo?await imgURL(r.photo):'';
            rows.push(`<div class="t-row ${r.hidden?'off':''}" data-i="${i}"><div class="t-h">${ph?`<img class="av ph" src="${esc(ph)}" alt="">`:`<span class="av">${esc((r.name||'?').charAt(0).toUpperCase())}</span>`}<div class="t-m"><b>${esc(r.name||'New testimonial')}</b><small><span class="stars">${'★'.repeat(r.rating||5)}</span>${r.location?' · '+esc(r.location):''}</small><p class="clip">${esc(r.text||'')}</p></div>
              <div class="t-a"><label class="sw"><input type="checkbox" data-vis ${r.hidden?'':'checked'}><span></span><em>${r.hidden?'Hidden':'Shown'}</em></label><button class="ghost sm" data-up ${i===0?'disabled':''}>↑</button><button class="ghost sm" data-dn ${i===O.length-1?'disabled':''}>↓</button><button class="ghost sm" data-ed>${oOpen===i?'Close':'Edit'}</button><button class="x" data-x>✕</button></div></div>
              ${oOpen===i?`<div class="fgrid t-e"><div class="fld wide"><label>Client photo</label><div class="phf"><div class="phf-p">${ph?`<img src="${esc(ph)}" alt="">`:'<span>No photo</span>'}</div><div class="imgf-b"><label class="ghost sm">${ph?'Change photo':'Upload photo'}<input type="file" accept="image/*" hidden data-ph></label>${ph?'<button type="button" class="ghost sm" data-phx>Remove photo</button>':''}</div><small>After choosing a photo you can move, zoom and rotate it inside the circle.</small></div></div>
                 <div class="fld"><label>Client name</label><input data-f="name" value="${esc(r.name||'')}" placeholder="Name"></div><div class="fld"><label>Location</label><input data-f="location" value="${esc(r.location||'')}" placeholder="3BHK, Banashankari, Bengaluru"></div>
                 <div class="fld"><label>Rating</label><select data-f="rating">${[5,4,3,2,1].map(n=>`<option ${n===(r.rating||5)?'selected':''}>${n}</option>`).join('')}</select></div><div class="fld wide"><label>What the client said</label><textarea data-f="text" rows="5" placeholder="The client's words">${esc(r.text||'')}</textarea></div></div>`:''}</div>`)}
          $('#o').innerHTML=rows.join('')||'<div class="empty sm"><h3>No testimonials yet</h3><p>Press “Add testimonial” to add a client’s name, location, photo and words.</p></div>';counts()};
        drawO();
        $('#o-add').addEventListener('click',()=>{O.unshift({name:'',location:'',rating:5,text:'',photo:''});oOpen=0;mark();drawO()});
        $('#o').addEventListener('click',e=>{const row=e.target.closest('.t-row');if(!row)return;const i=+row.dataset.i;
          if(e.target.matches('[data-ed]')){oOpen=oOpen===i?-1:i;return drawO()}if(e.target.matches('[data-up]')){[O[i-1],O[i]]=[O[i],O[i-1]];oOpen=-1;mark();return drawO()}if(e.target.matches('[data-dn]')){[O[i+1],O[i]]=[O[i],O[i+1]];oOpen=-1;mark();return drawO()}
          if(e.target.matches('[data-phx]')){O[i].photo='';mark();return drawO()}
          if(e.target.matches('[data-x]')){if(!confirm('Delete the testimonial from "'+(O[i].name||'this client')+'"?'))return;O.splice(i,1);oOpen=-1;mark();drawO()}});
        $('#o').addEventListener('input',e=>{const row=e.target.closest('.t-row');if(!row||!e.target.dataset.f)return;const r=O[+row.dataset.i];r[e.target.dataset.f]=e.target.dataset.f==='rating'?+e.target.value:e.target.value;mark()});
        $('#o').addEventListener('change',async e=>{const row=e.target.closest('.t-row');if(!row)return;const r=O[+row.dataset.i];
          if(e.target.matches('[data-vis]')){r.hidden=!e.target.checked;mark();return drawO()}
          if(e.target.matches('[data-ph]')&&e.target.files[0]){const blob=await cropper(e.target.files[0]);if(!blob)return;toast('Saving photo…');try{r.photo=await S.putMedia(blob);mark();drawO();toast('Photo added. Press Save and publish.')}catch(_){toast('The photo could not be saved',true)}}});
        // ----- Google reviews -----
        const draw=()=>{const q=$('#t-q').value.trim().toLowerCase(),f=$('#t-f').value;$('#t').innerHTML=R.map((r,i)=>({r,i})).filter(({r})=>(!q||(r.name+' '+r.text).toLowerCase().includes(q))&&(!f||(f==='h')===!!r.hidden)).map(({r,i})=>`<div class="t-row ${r.hidden?'off':''}" data-i="${i}"><div class="t-h"><span class="av">${esc((r.name||'?').charAt(0).toUpperCase())}</span><div class="t-m"><b>${esc(r.name||'New review')}</b><small><span class="stars">${'★'.repeat(r.rating||5)}</span> · ${esc(r.when||'')}${r.info?' · '+esc(r.info):''}</small><p class="clip">${esc(r.text||'')}</p></div>
            <div class="t-a"><label class="sw"><input type="checkbox" data-vis ${r.hidden?'':'checked'}><span></span><em>${r.hidden?'Hidden':'Shown'}</em></label><button class="ghost sm" data-up ${i===0?'disabled':''}>↑</button><button class="ghost sm" data-dn ${i===R.length-1?'disabled':''}>↓</button><button class="ghost sm" data-ed>${open===i?'Close':'Edit'}</button><button class="x" data-x>✕</button></div></div>
            ${open===i?`<div class="fgrid t-e"><div class="fld"><label>Customer name</label><input data-f="name" value="${esc(r.name||'')}"></div><div class="fld"><label>Rating</label><select data-f="rating">${[5,4,3,2,1].map(n=>`<option ${n===(r.rating||5)?'selected':''}>${n}</option>`).join('')}</select></div><div class="fld"><label>Date shown</label><input data-f="when" value="${esc(r.when||'')}" placeholder="Dec 2026"></div><div class="fld"><label>Customer detail (optional)</label><input data-f="info" value="${esc(r.info||'')}"></div><div class="fld wide"><label>Review text</label><textarea data-f="text" rows="5">${esc(r.text||'')}</textarea></div><div class="fld wide"><label>Link to the review on Google (optional)</label><input data-f="url" value="${esc(r.url||'')}"></div></div>`:''}</div>`).join('')||'<div class="empty sm"><p>No reviews match.</p></div>';counts()};
        draw();['#t-q','#t-f'].forEach(i=>$(i).addEventListener('input',draw));['#t-r','#t-c'].forEach(i=>$(i).addEventListener('input',mark));
        $('#t').addEventListener('click',e=>{const row=e.target.closest('.t-row');if(!row)return;const i=+row.dataset.i;
          if(e.target.matches('[data-ed]')){open=open===i?-1:i;return draw()}if(e.target.matches('[data-up]')){[R[i-1],R[i]]=[R[i],R[i-1]];open=-1;mark();return draw()}if(e.target.matches('[data-dn]')){[R[i+1],R[i]]=[R[i],R[i+1]];open=-1;mark();return draw()}
          if(e.target.matches('[data-x]')){if(!confirm('Delete the review from "'+(R[i].name||'')+'"?'))return;R.splice(i,1);open=-1;mark();draw()}});
        $('#t').addEventListener('change',e=>{const row=e.target.closest('.t-row');if(!row)return;const r=R[+row.dataset.i];if(e.target.matches('[data-vis]')){r.hidden=!e.target.checked;mark();draw()}});
        $('#t').addEventListener('input',e=>{const row=e.target.closest('.t-row');if(!row||!e.target.dataset.f)return;const r=R[+row.dataset.i];r[e.target.dataset.f]=e.target.dataset.f==='rating'?+e.target.value:e.target.value;mark()});
        $('#t-add').addEventListener('click',()=>{R.unshift({name:'',info:'',rating:5,when:new Date().toLocaleDateString('en-IN',{month:'short',year:'numeric'}),text:'',url:''});open=0;$('#t-q').value='';$('#t-f').value='';mark();draw()});
        $('#t-reset').addEventListener('click',async()=>{if(!confirm('Go back to the original Google reviews? Your own testimonials are kept.'))return;delete content.reviews;delete content.reviewMeta;await save('Google reviews reset');badges();go('testimonials')});
        $('#t-save').addEventListener('click',async()=>{const bad=R.find(r=>!r.hidden&&(!String(r.name).trim()||!String(r.text).trim()))||O.find(r=>!r.hidden&&(!String(r.name).trim()||!String(r.text).trim()));if(bad)return toast('Every shown testimonial needs a name and text',true);
          if(mode==='custom'&&!O.filter(r=>!r.hidden).length)return toast('Add at least one of your own testimonials, or choose Google reviews',true);
          content.reviews=R;content.customReviews=O;content.reviewMode=mode;content.reviewMeta={rating:+$('#t-r').value||M.rating,count:+$('#t-c').value||M.count};await save('Testimonials saved and published');$('#t-d').textContent='';badges()})};
      return {html,bind}},

    async services(arg){const cur=A.services.find(s=>s.slug===arg)||A.services[0],pg='../services/'+cur.slug+'.html',k=x=>'svc.'+cur.slug+'.'+x;
      const f=await form([{title:cur.title,side:siteBtn(pg,'Open page'),fields:[T(k('title'),'Service name','text',pg),T(k('tag'),'One-line summary (banner and cards)','area',pg,{rows:2}),T(k('intro'),'Overview paragraph','area',pg,{rows:5}),T(k('inc'),'What is included (one point per line)','list',pg,{rows:7})]}]);
      const html=top('Services',`${A.services.length} services, each with its own page.`,siteBtn('../services.html'))+PREV+`<div class="split"><div class="card pick"><div class="card-h"><h2>Choose a service</h2></div>${A.services.map(s=>`<button class="pk ${s.slug===cur.slug?'on':''}" data-v="services:${s.slug}"><img loading="lazy" src="../assets/projects/${esc(s.img)}" alt=""><span>${esc((content.text||{})['svc.'+s.slug+'.title']||s.title)}</span>${Object.keys(content.text||{}).some(x=>x.startsWith('svc.'+s.slug+'.'))?'<i class="dot"></i>':''}</button>`).join('')}</div><div>${f.html}</div></div>`;
      return {html,bind:f.bind}},

    async blog(arg){const cur=A.posts.find(s=>s.slug===arg)||A.posts[0],pg='../blog/'+cur.slug+'.html',k=x=>'blog.'+cur.slug+'.'+x;
      const f=await form([{title:cur.title,side:siteBtn(pg,'Open article'),fields:[T(k('title'),'Title','text',pg),T(k('desc'),'Summary under the title','area',pg,{rows:2}),T(k('body'),'Article text','html',pg,{rows:22,help:'Use &lt;h2&gt;…&lt;/h2&gt; for section headings and &lt;p&gt;…&lt;/p&gt; for paragraphs.'})]}]);
      const html=top('Blog',`${A.posts.length} published articles.`,siteBtn('../blog/index.html'))+PREV+`<div class="note plain">Titles and text can be edited here. Adding a new article, changing its picture or its category is done by your web team for now.</div><div class="split"><div class="card pick"><div class="card-h"><h2>Choose an article</h2></div>${A.posts.map(s=>`<button class="pk ${s.slug===cur.slug?'on':''}" data-v="blog:${s.slug}"><img loading="lazy" src="../${esc(s.img)}" alt=""><span>${esc((content.text||{})['blog.'+s.slug+'.title']||s.title)}<small>${esc(s.cat)}</small></span></button>`).join('')}</div><div>${f.html}</div></div>`;
      return {html,bind:f.bind}}
  };

  let current='dash';
  async function go(v){const [name,arg]=String(v).split(':');const fn=V[name]||V.dash;current=V[name]?v:'dash';
    $$('.side .nb[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===name));app.classList.remove('open');history.replaceState(null,'','#'+current);
    view.innerHTML='<div class="loading">Loading…</div>';const r=await fn(arg);view.innerHTML=r.html;scrollTo(0,0);if(r.bind)r.bind()}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){e.preventDefault();go(b.dataset.v);return}if(e.target.closest('#menu')){app.classList.toggle('open');return}if(app.classList.contains('open')&&!e.target.closest('.side'))app.classList.remove('open')});
})();
