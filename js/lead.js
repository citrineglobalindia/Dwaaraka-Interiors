// Lead popup: opens 2 seconds after the page loads, once per browser session. Submitting opens WhatsApp (if a number
// is set in js/config.js) or the visitor's email app with the details filled in.
(window.DW_CMS_READY||Promise.resolve()).then(function(){
  var KEY='dw_lead_seen',base=(document.currentScript&&document.currentScript.src||'').replace(/js\/lead\.js.*$/,'');
  var PO=window.DW_POPUP||{},force=/[?&]popup=1/.test(location.search);
  if(PO.enabled===false&&!force)return;
  try{if(sessionStorage.getItem(KEY)&&!force)return}catch(e){}
  var css='.ld,.ld *{font-variant-numeric:lining-nums!important}.ld{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:18px;background:rgba(10,6,3,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .45s,visibility .45s}'+
  '.ld.open{opacity:1;visibility:visible}.ld-box{position:relative;display:grid;grid-template-columns:42% 58%;width:min(880px,100%);max-height:calc(100vh - 36px);overflow:auto;border-radius:24px;background:linear-gradient(160deg,#f8eede,#e6d3b4);color:#2a1f18;box-shadow:0 40px 100px rgba(0,0,0,.6);transform:translateY(34px) scale(.96);transition:transform .6s cubic-bezier(.16,1,.3,1);font-family:Manrope,system-ui,sans-serif}'+
  '.ld.open .ld-box{transform:none}.ld-img{position:relative;min-height:100%;background:#2a1a10}.ld-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ld-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,14,8,.1),rgba(23,14,8,.78))}'+
  '.ld-img div{position:absolute;left:24px;right:20px;bottom:22px;color:#f6efe4;z-index:1}.ld-img b{display:block;font:italic 500 30px/1.08 "Cormorant Garamond",Georgia,serif}.ld-img span{display:block;margin-top:8px;font-size:14px;opacity:.9;line-height:1.45}'+
  '.ld-f{padding:26px 32px 22px}.ld-f small{color:#a8731c;letter-spacing:.3em;font-size:11.5px;font-weight:700;text-transform:uppercase}.ld-f h2{font:italic 500 clamp(30px,3.4vw,40px)/1.06 "Cormorant Garamond",Georgia,serif;margin:8px 0 8px;color:#2a1f18}.ld-f h2 em{color:#a8731c}'+
  '.ld-f p{margin:0 0 14px;font-size:15px;line-height:1.5;opacity:.85}.ld-f label{display:block;font-size:14px;font-weight:600;margin-bottom:12px}'+
  '.ld-fl{display:flex;align-items:center;gap:10px;margin-top:6px;background:rgba(255,250,242,.8);border:1px solid rgba(90,60,25,.28);border-radius:10px;padding:0 14px}.ld-fl:focus-within{border-color:#c9851a;box-shadow:0 0 0 3px rgba(201,133,26,.2)}'+
  '.ld-fl b{font-weight:500;padding-right:10px;border-right:1px solid rgba(90,60,25,.4)}.ld-fl input,.ld-fl select{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-weight:400;font-size:16px;color:#2a1f18;padding:10px 0;outline:none}'+
  '.ld-grp{font-size:14px;font-weight:600;margin-bottom:14px}.ld-grp i{font-style:normal;font-weight:400;opacity:.65;font-size:12.5px;margin-left:6px}.ld-ms{position:relative}.ld-msb{flex:1;min-width:0;text-align:left;border:0;background:transparent;font:inherit;font-weight:400;font-size:16px;color:#2a1f18;padding:10px 22px 10px 0;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;outline:none}'+
  '.ld-ms::after{content:"";position:absolute;right:16px;top:50%;width:7px;height:7px;border-right:1.6px solid #2a1f18;border-bottom:1.6px solid #2a1f18;transform:translateY(-70%) rotate(45deg);pointer-events:none}'+
  '.ld-msp{position:absolute;left:-1px;right:-1px;bottom:calc(100% + 6px);z-index:5;background:#fbf4e8;border:1px solid rgba(90,60,25,.3);border-radius:12px;box-shadow:0 -14px 40px rgba(40,25,10,.28);padding:6px;display:grid;max-height:250px;overflow:auto}.ld-msp[hidden]{display:none}'+
  '.ld-msp label{display:flex;align-items:center;gap:10px;margin:0;padding:8px 10px;border-radius:8px;font-size:14.5px;font-weight:500;cursor:pointer}.ld-msp label:hover{background:rgba(201,133,26,.14)}.ld-msp input{width:17px;height:17px;accent-color:#a8731c;flex:none}'+
  '.ld-ok{text-align:center;padding:34px 6px}.ld-ok i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:#2e9d62;color:#fff;font-style:normal;font-size:30px}.ld-ok p{margin-bottom:22px}.ld-go:disabled{opacity:.6}'+
  '.ld-go{width:100%;margin-top:6px;border:0;cursor:pointer;font:700 17px Manrope,system-ui,sans-serif;color:#fff;padding:15px;border-radius:999px;background:linear-gradient(180deg,#d9a03a,#a8700f);box-shadow:0 12px 26px rgba(150,95,10,.35)}'+
  '.ld-note{font-size:13px;margin-top:8px;text-align:center}.ld-x{position:absolute;right:12px;top:12px;z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,250,242,.9);box-shadow:0 2px 10px rgba(0,0,0,.25);color:#2a1f18;font-size:20px;cursor:pointer;line-height:1}.ld-x:hover{background:#fff}'+
  '@media(max-width:680px){.ld-box{grid-template-columns:1fr;border-radius:20px}.ld-img{min-height:130px}.ld-img b{font-size:24px}.ld-img span{display:none}.ld-f{padding:22px 20px 20px}}@media(prefers-reduced-motion:reduce){.ld,.ld-box{transition:none}}';
  function E(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var d=document.createElement('div');d.className='ld';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ld-t');
  d.innerHTML='<div class="ld-box"><button class="ld-x" type="button" aria-label="Close">✕</button>'+
    '<div class="ld-img"><img src="'+E(PO.image||base+'assets/projects/p5/02.webp')+'" alt=""><div><b>'+E(PO.imgTitle||'Your home, designed around you')+'</b><span>'+E(PO.imgText||'3D design preview before any work begins, and one team from drawing to handover.')+'</span></div></div>'+
    '<form class="ld-f"><small>'+E(PO.label||'Free Consultation')+'</small><h2 id="ld-t">'+(PO.title||'Planning your <em>interiors?</em>')+'</h2><p>'+E(PO.text||'Leave your details and our design team will call you back.')+'</p>'+
    '<label>Full Name *<span class="ld-fl"><input name="name" required autocomplete="name" placeholder="Enter your name"></span></label>'+
    '<label>Phone Number *<span class="ld-fl"><b>+91</b><input name="phone" required inputmode="tel" autocomplete="tel-national" pattern="[0-9 ]{10,12}" title="10-digit mobile number" placeholder="Enter your number"></span></label>'+
    '<div class="ld-grp"><span id="ld-pt">Project Type * <i>select one or more</i></span><span class="ld-fl ld-ms"><button type="button" class="ld-msb" aria-haspopup="true" aria-expanded="false" aria-labelledby="ld-pt">Select project type</button><span class="ld-msp" hidden><label><input type="checkbox" name="need" value="Complete home interiors"><span>Complete home interiors</span></label><label><input type="checkbox" name="need" value="Modular kitchen"><span>Modular kitchen</span></label><label><input type="checkbox" name="need" value="Wardrobes"><span>Wardrobes</span></label><label><input type="checkbox" name="need" value="Living room and TV unit"><span>Living room and TV unit</span></label><label><input type="checkbox" name="need" value="Bedroom"><span>Bedroom</span></label><label><input type="checkbox" name="need" value="Pooja room"><span>Pooja room</span></label><label><input type="checkbox" name="need" value="Renovation"><span>Renovation</span></label><label><input type="checkbox" name="need" value="Office or commercial"><span>Office or commercial</span></label><label><input type="checkbox" name="need" value="Other"><span>Other</span></label></span></span></div>'+
    '<button class="ld-go" type="submit">'+E(PO.button||'Get a Free Consultation →')+'</button><div class="ld-note" role="status"></div></form></div>';
  var last=null;
  function close(){d.classList.remove('open');document.documentElement.style.overflow='';if(window.__lenis)window.__lenis.start();if(last&&last.focus)last.focus()}
  function open(){if(document.querySelector('.lb.open'))return;document.body.appendChild(d);last=document.activeElement;void d.offsetWidth;d.classList.add('open');
    document.documentElement.style.overflow='hidden';if(window.__lenis)window.__lenis.stop();if(window.DWTrack)DWTrack('popup_open');try{sessionStorage.setItem(KEY,'1')}catch(e){}
    var i=d.querySelector('input');if(i&&matchMedia('(min-width:681px)').matches)i.focus()}
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.ld-x'))close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('open')){if(!msp.hidden){msOpen(false);return}close()}});
  d.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var C=window.DW_CONFIG||{},f=e.target,note=d.querySelector('.ld-note');
    var need=[].slice.call(f.querySelectorAll('input[name=need]:checked')).map(function(c){return c.value});
    if(!need.length){note.textContent='Please select at least one project type.';return}
    var go=f.querySelector('.ld-go'),lead={form:'Lead popup',name:f.name.value,phone:'+91 '+f.phone.value,need:need.join(', ')};
    function fallback(){    var msg='Callback request from the website\nName: '+f.name.value+'\nPhone: +91 '+f.phone.value+'\nProject type: '+need.join(', ');
    if(C.whatsapp){location.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(msg);note.textContent='Opening WhatsApp. Press send there to reach us.'}
    else if(C.email){location.href='mailto:'+C.email+'?subject='+encodeURIComponent('Callback request from '+f.name.value)+'&body='+encodeURIComponent(msg);note.textContent='Opening your email app. Press send there to reach us.'}
    else note.textContent='Please call us on '+(C.phone||'our studio number')+'.'}
    if(!window.DWSaveLead)return fallback();
    go.disabled=true;note.textContent='Sending…';
    DWSaveLead(lead).then(function(ok){go.disabled=false;if(!ok)return fallback();
      f.innerHTML='<div class="ld-ok"><i>✓</i><h2>Thank you, '+E(lead.name)+'</h2><p>We have received your request. Our design team will call you shortly.</p><button type="button" class="ld-go ld-done">Close</button></div>';
      f.querySelector('.ld-done').addEventListener('click',close)})});

  var msb=d.querySelector('.ld-msb'),msp=d.querySelector('.ld-msp');
  function msOpen(o){msp.hidden=!o;msb.setAttribute('aria-expanded',o)}
  msb.addEventListener('click',function(){msOpen(msp.hidden)});
  d.addEventListener('click',function(e){if(!e.target.closest('.ld-ms'))msOpen(false)});
  d.addEventListener('change',function(e){if(e.target.name!=='need')return;var v=[].slice.call(d.querySelectorAll('input[name=need]:checked')).map(function(c){return c.value});
    msb.textContent=v.length?(v.length>2?v.length+' selected':v.join(', ')):'Select project type';msb.title=v.join(', ');d.querySelector('.ld-note').textContent=''});
  setTimeout(open,Math.max(0,(PO.delay==null||PO.delay===''?2:+PO.delay))*1000);
});
