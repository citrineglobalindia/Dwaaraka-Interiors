// Contact page: studio details and the enquiry form.
(window.DW_CMS_READY||Promise.resolve()).then(function(){
  const C=window.DW_CONFIG||{},$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const set=(id,val,href)=>{const d=$(id);if(!d)return;if(!val){d.closest('dl>div').hidden=true;return}d.innerHTML=href?`<a href="${href}"${/^https?:/.test(href)?' target="_blank" rel="noopener"':''}>${esc(val)}</a>`:esc(val)};
  set('#c-phone',C.phone,C.phone?'tel:'+C.phone.replace(/\s/g,''):'');set('#c-email',C.email,C.email?'mailto:'+C.email:'');set('#c-addr',C.address,C.mapsUrl||'');
  const ma=$('#map-addr');if(ma)ma.textContent=C.address||'';
  const bp=$('#band-phone'),be=$('#band-email');
  if(bp&&C.phone){bp.textContent='Call '+C.phone;bp.href='tel:'+C.phone.replace(/\s/g,'');bp.hidden=false}
  if(be&&C.email){be.textContent=C.email;be.href='mailto:'+C.email;be.hidden=false}
  // enquiry form: opens WhatsApp (or email) with the details filled in. Nothing is sent from this page by itself.
  const f=$('#enquiry'),note=$('#form-note');if(!f)return;
  // project type: choose one or more
  const msb=$('#ms-btn'),msp=$('#ms-panel'),msv=$('#f-need');
  if(msb){const boxes=[...msp.querySelectorAll('input')],openP=o=>{msp.hidden=!o;msb.setAttribute('aria-expanded',o)};
    const sync=()=>{const v=boxes.filter(b=>b.checked).map(b=>b.value);msv.value=v.join(', ');msb.textContent=v.length?(v.length>2?v.length+' selected':v.join(', ')):'Select project type';msb.title=v.join(', ');if(v.length&&note.textContent.indexOf('project type')>-1)note.textContent=''};
    msb.addEventListener('click',()=>openP(msp.hidden));boxes.forEach(b=>b.addEventListener('change',sync));
    document.addEventListener('click',e=>{if(!e.target.closest('.fld.ms'))openP(false)});addEventListener('keydown',e=>{if(e.key==='Escape')openP(false)})}
  f.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f).entries());
    if(!d.need){note.textContent='Please select at least one project type.';return}
    const btn=f.querySelector('.ct-btn'),lead={form:'Contact form',name:d.name,phone:'+91 '+d.phone,email:d.email,need:d.need,location:d.location,budget:d.budget,message:d.message};
    const fallback=()=>{const msg=`Enquiry from the website\nName: ${d.name}\nPhone: +91 ${d.phone}\nEmail: ${d.email||'-'}\nProject type: ${d.need}\nLocation: ${d.location||'-'}\nBudget: ${d.budget||'-'}\n\n${d.message||''}`;
      if(C.whatsapp){location.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(msg);note.textContent='Opening WhatsApp with your enquiry. Press send there to reach us.'}
      else if(C.email){location.href='mailto:'+C.email+'?subject='+encodeURIComponent('Interior enquiry from '+d.name)+'&body='+encodeURIComponent(msg);note.textContent='Opening your email app with the enquiry. Press send there to reach us.'}
    else note.textContent='Please call us on '+(C.phone||'our studio number')+'.'};
    if(!window.DWSaveLead)return fallback();
    btn.disabled=true;note.textContent='Sending…';
    DWSaveLead(lead).then(ok=>{btn.disabled=false;if(!ok)return fallback();f.reset();const mb=$('#ms-btn');if(mb){mb.textContent='Select project type';$('#f-need').value='';document.querySelectorAll('#ms-panel input').forEach(x=>x.checked=false)}
      note.innerHTML='<b>Thank you, '+esc(lead.name)+'.</b> We have received your enquiry and will call you shortly.'})});

});
