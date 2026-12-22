// Lead popup: opens 2 seconds after the page loads, once per browser session. Submitting opens WhatsApp (if a number
// is set in js/config.js) or the visitor's email app with the details filled in.
(function(){
  var KEY='dw_lead_seen',base=(document.currentScript&&document.currentScript.src||'').replace(/js\/lead\.js.*$/,'');
  try{if(sessionStorage.getItem(KEY))return}catch(e){}
  var css='.ld{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:18px;background:rgba(10,6,3,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .45s,visibility .45s}'+
  '.ld.open{opacity:1;visibility:visible}.ld-box{position:relative;display:grid;grid-template-columns:42% 58%;width:min(880px,100%);max-height:calc(100vh - 36px);overflow:auto;border-radius:24px;background:linear-gradient(160deg,#f8eede,#e6d3b4);color:#2a1f18;box-shadow:0 40px 100px rgba(0,0,0,.6);transform:translateY(34px) scale(.96);transition:transform .6s cubic-bezier(.16,1,.3,1);font-family:Manrope,system-ui,sans-serif}'+
  '.ld.open .ld-box{transform:none}.ld-img{position:relative;min-height:100%;background:#2a1a10}.ld-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ld-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,14,8,.1),rgba(23,14,8,.78))}'+
  '.ld-img div{position:absolute;left:24px;right:20px;bottom:22px;color:#f6efe4;z-index:1}.ld-img b{display:block;font:italic 500 30px/1.08 "Cormorant Garamond",Georgia,serif}.ld-img span{display:block;margin-top:8px;font-size:14px;opacity:.9;line-height:1.45}'+
  '.ld-f{padding:34px 34px 28px}.ld-f small{color:#a8731c;letter-spacing:.3em;font-size:11.5px;font-weight:700;text-transform:uppercase}.ld-f h2{font:italic 500 clamp(30px,3.4vw,40px)/1.06 "Cormorant Garamond",Georgia,serif;margin:8px 0 8px;color:#2a1f18}.ld-f h2 em{color:#a8731c}'+
  '.ld-f p{margin:0 0 18px;font-size:15px;line-height:1.5;opacity:.85}.ld-f label{display:block;font-size:14px;font-weight:600;margin-bottom:12px}'+
  '.ld-fl{display:flex;align-items:center;gap:10px;margin-top:6px;background:rgba(255,250,242,.8);border:1px solid rgba(90,60,25,.28);border-radius:10px;padding:0 14px}.ld-fl:focus-within{border-color:#c9851a;box-shadow:0 0 0 3px rgba(201,133,26,.2)}'+
  '.ld-fl b{font-weight:500;padding-right:10px;border-right:1px solid rgba(90,60,25,.4)}.ld-fl input,.ld-fl select{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-weight:400;font-size:16px;color:#2a1f18;padding:12px 0;outline:none}'+
  '.ld-go{width:100%;margin-top:6px;border:0;cursor:pointer;font:700 17px Manrope,system-ui,sans-serif;color:#fff;padding:15px;border-radius:999px;background:linear-gradient(180deg,#d9a03a,#a8700f);box-shadow:0 12px 26px rgba(150,95,10,.35)}'+
  '.ld-note{font-size:13px;min-height:1.2em;margin-top:10px;text-align:center}.ld-x{position:absolute;right:12px;top:12px;z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,250,242,.9);box-shadow:0 2px 10px rgba(0,0,0,.25);color:#2a1f18;font-size:20px;cursor:pointer;line-height:1}.ld-x:hover{background:#fff}'+
  '@media(max-width:680px){.ld-box{grid-template-columns:1fr;border-radius:20px}.ld-img{min-height:130px}.ld-img b{font-size:24px}.ld-img span{display:none}.ld-f{padding:22px 20px 20px}}@media(prefers-reduced-motion:reduce){.ld,.ld-box{transition:none}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var d=document.createElement('div');d.className='ld';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ld-t');
  d.innerHTML='<div class="ld-box"><button class="ld-x" type="button" aria-label="Close">✕</button>'+
    '<div class="ld-img"><img src="'+base+'assets/projects/p5/02.webp" alt=""><div><b>Your home, designed around you</b><span>3D design preview before any work begins, and one team from drawing to handover.</span></div></div>'+
    '<form class="ld-f"><small>Free Consultation</small><h2 id="ld-t">Planning your <em>interiors?</em></h2><p>Leave your details and our design team will call you back.</p>'+
    '<label>Full Name *<span class="ld-fl"><input name="name" required autocomplete="name" placeholder="Enter your name"></span></label>'+
    '<label>Phone Number *<span class="ld-fl"><b>+91</b><input name="phone" required inputmode="tel" autocomplete="tel-national" pattern="[0-9 ]{10,12}" title="10-digit mobile number" placeholder="Enter your number"></span></label>'+
    '<label>Project Type *<span class="ld-fl"><select name="need" required><option value="">Select project type</option><option>Complete home interiors</option><option>Modular kitchen</option><option>Wardrobes</option><option>Living room and TV unit</option><option>Bedroom</option><option>Pooja room</option><option>Renovation</option><option>Office or commercial</option><option>Other</option></select></span></label>'+
    '<button class="ld-go" type="submit">Get a Free Consultation →</button><div class="ld-note" role="status"></div></form></div>';
  var last=null;
  function close(){d.classList.remove('open');document.documentElement.style.overflow='';if(window.__lenis)window.__lenis.start();if(last&&last.focus)last.focus()}
  function open(){if(document.querySelector('.lb.open'))return;document.body.appendChild(d);last=document.activeElement;void d.offsetWidth;d.classList.add('open');
    document.documentElement.style.overflow='hidden';if(window.__lenis)window.__lenis.stop();try{sessionStorage.setItem(KEY,'1')}catch(e){}
    var i=d.querySelector('input');if(i&&matchMedia('(min-width:681px)').matches)i.focus()}
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.ld-x'))close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('open'))close()});
  d.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var C=window.DW_CONFIG||{},f=e.target,note=d.querySelector('.ld-note');
    var msg='Callback request from the website\nName: '+f.name.value+'\nPhone: +91 '+f.phone.value+'\nProject type: '+f.need.value;
    if(C.whatsapp){location.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(msg);note.textContent='Opening WhatsApp. Press send there to reach us.'}
    else if(C.email){location.href='mailto:'+C.email+'?subject='+encodeURIComponent('Callback request from '+f.name.value)+'&body='+encodeURIComponent(msg);note.textContent='Opening your email app. Press send there to reach us.'}
    else note.textContent='Please call us on '+(C.phone||'our studio number')+'.'});
  setTimeout(open,2000);
})();
