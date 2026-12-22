// Blog pages: reading progress, contents highlight, sharing, and the filter and search on the listing.
(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  // reading progress
  const prog=$('#prog'),art=$('#article');
  if(prog){const upd=()=>{let p;if(art){const r=art.getBoundingClientRect();p=(innerHeight*.5-r.top)/r.height}else p=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
      prog.style.transform='scaleX('+Math.min(1,Math.max(0,p))+')'};addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()}
  // contents: highlight the section being read
  const links=$$('.toc a');
  if(links.length&&'IntersectionObserver' in window){const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.remove('on'));const a=map.get(e.target.id);if(a)a.classList.add('on')}}),{rootMargin:'-20% 0px -65% 0px'});
    $$('.abody h2[id]').forEach(h=>io.observe(h))}
  // sharing
  if(art){const url=location.href.split('#')[0],title=art.dataset.title,desc=art.dataset.desc,U=encodeURIComponent(url),T=encodeURIComponent(title);
    const cover=$('.cover img'),pin=encodeURIComponent(cover?cover.dataset.pin||cover.src:'');
    const to={wa:'https://wa.me/?text='+encodeURIComponent(title+' '+url),fb:'https://www.facebook.com/sharer/sharer.php?u='+U,x:'https://twitter.com/intent/tweet?text='+T+'&url='+U,
      in:'https://www.linkedin.com/sharing/share-offsite/?url='+U,pin:'https://pinterest.com/pin/create/button/?url='+U+'&media='+pin+'&description='+T,
      mail:'mailto:?subject='+T+'&body='+encodeURIComponent(desc+'\n\n'+url)};
    const note=(b,m)=>{const n=b.parentElement.querySelector('.share-note');if(n){n.textContent=m;setTimeout(()=>{n.textContent=''},2600)}};
    const copy=async b=>{try{await navigator.clipboard.writeText(url);note(b,'Link copied')}catch(e){const t=document.createElement('textarea');t.value=url;document.body.appendChild(t);t.select();
        let ok=false;try{ok=document.execCommand('copy')}catch(_){ }t.remove();note(b,ok?'Link copied':'Copy the link from the address bar')}};
    if(!navigator.share)$$('.sh-more').forEach(b=>b.hidden=true);
    $$('[data-share]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.share;
      if(k==='link')return copy(b);
      if(k==='native')return navigator.share({title:title,text:desc,url:url}).catch(()=>{});
      if(k==='mail'){location.href=to.mail;return}
      window.open(to[k],'_blank','noopener,width=720,height=640')}))}
  // blog home: category filter, view all, newsletter
  const grid=$('#pgrid'),mosaic=$('#mosaic');
  if(grid&&mosaic){const cards=[...grid.children],none=$('#none'),title=$('#l-title'),vall=$('#vall');let cat=null;
    const show=c=>{cat=c;$$('.bcat').forEach(b=>b.classList.toggle('on',b.dataset.cat===c));
      if(c===null){mosaic.hidden=false;grid.hidden=true;none.hidden=true;title.textContent='Latest Articles';vall.textContent='View All Articles →';return}
      let n=0;cards.forEach(k=>{const ok=!c||k.dataset.cat===c;k.hidden=!ok;if(ok)n++});mosaic.hidden=true;grid.hidden=false;none.hidden=n>0;
      title.textContent=c?c:'All Articles';vall.textContent='← Latest Articles'};
    $$('.bcat').forEach(b=>b.addEventListener('click',()=>{show(cat===b.dataset.cat?null:b.dataset.cat);$('#latest').scrollIntoView({behavior:'smooth',block:'start'})}));
    vall.addEventListener('click',()=>show(cat===null?'':null))}
  // newsletter: opens the visitor's email app with a subscribe request (no mailing-list service is connected)
  const news=$('#news');
  if(news)news.addEventListener('submit',e=>{e.preventDefault();const C=window.DW_CONFIG||{},note=$('#n-note'),em=$('#n-email').value.trim();
    if(!C.email){note.textContent='Subscriptions are not connected yet.';return}
    location.href='mailto:'+C.email+'?subject='+encodeURIComponent('Subscribe me to the Dwaaraka blog')+'&body='+encodeURIComponent('Please add '+em+' to your blog updates.');
    note.textContent='Opening your email app. Press send there to subscribe.'});
})();
