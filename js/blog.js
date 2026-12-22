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
  // listing: topic filter + search
  const grid=$('#pgrid'),q=$('#q');
  if(grid&&q){let cat='';const cards=[...grid.children],none=$('#none');
    const run=()=>{const s=q.value.trim().toLowerCase();let n=0;cards.forEach(c=>{const ok=(!cat||c.dataset.cat===cat)&&(!s||c.dataset.text.includes(s));c.hidden=!ok;if(ok)n++});none.hidden=n>0};
    $$('.chip').forEach(ch=>ch.addEventListener('click',()=>{$$('.chip').forEach(x=>x.classList.remove('on'));ch.classList.add('on');cat=ch.dataset.cat;run()}));q.addEventListener('input',run)}
})();
