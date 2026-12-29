/* The pages remain in the document for saved form text and existing animations.
   Only the current sheet is visible/focusable; navigation is browser-history aware. */
(()=>{
 const names=['home','collection','guestbook','contact'];
 const pages=names.map(id=>document.getElementById(id));
 const root=document.documentElement,nav=document.getElementById('mainNav');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const route=()=>names.includes(location.hash.slice(1))?location.hash.slice(1):'home';
 let current=null,leaf=null,seq=0;
 try{history.scrollRestoration='manual'}catch{}
 const node=id=>document.getElementById(id);
 const bound=(n,min,max)=>Math.max(min,Math.min(n,max));
 function clearLeaf(){
  if(leaf){leaf.getAnimations?.().forEach(a=>a.cancel());leaf.remove();leaf=null;}
 }
 function glide(origin,destination,direction){
  if(reduced.matches||!origin||!destination)return;
  const token=++seq;clearLeaf();
  const d=destination.getBoundingClientRect(),size=47;
  const x=bound(origin.x-size/2,3,innerWidth-size-3),y=bound(origin.y-size/2,3,innerHeight-size-3);
  const x2=bound(d.left+d.width/2-size/2,3,innerWidth-size-3),y2=bound(d.top+18-size/2,3,innerHeight-size-3);
  const dx=x2-x,dy=y2-y;
  leaf=document.createElement('img');const el=leaf;
  el.src='/suan-s/assets/ginkgo-leaf.webp';el.alt='';el.className='book-turning-leaf';el.setAttribute('aria-hidden','true');el.style.left=x+'px';el.style.top=y+'px';document.body.append(el);
  if(!el.animate){clearLeaf();return}
  const pose=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
  const a=el.animate([{transform:pose(0,0,-28,.9),opacity:1},{transform:pose(dx*.35+direction*25,dy*.3-45,28,1.05),offset:.41},{transform:pose(dx*.75-direction*12,dy*.72,-14,.95),offset:.78},{transform:pose(dx,dy,24,.45),opacity:0}],{duration:760,easing:'cubic-bezier(.22,.67,.31,1)',fill:'forwards'});
  const end=()=>{el.remove();if(token===seq)leaf=null};a.onfinish=end;a.oncancel=end;
 }
 function resetScroll(){
  // Do not allow the global smooth-scroll behavior to expose an adjacent sheet.
  window.scrollTo({top:0,left:0,behavior:'instant'});
 }
 function show(id,opts={}){
  if(!names.includes(id))id='home';
  if(id===current)return;
  const old=current;const dir=old&&names.indexOf(id)<names.indexOf(old)?-1:1;
  const target=node(id);
  clearLeaf();current=id;
  root.dataset.bookPage=id;
  pages.forEach(p=>{p.hidden=p!==target;p.classList.remove('book-enter-forward','book-enter-back')});
  nav.querySelectorAll('a').forEach(a=>{
   if(a.hash==='#'+id)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  });
  resetScroll();
  const h=target.querySelector('h1,h2');
  if(opts.animate&&!reduced.matches){
   target.classList.add(dir>0?'book-enter-forward':'book-enter-back');
   target.addEventListener('animationend',()=>target.classList.remove('book-enter-forward','book-enter-back'),{once:true});
   const destination=h?.querySelector('img')||h||target;
   glide(opts.origin,destination,dir);
  }
  if(opts.focus&&h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}
  window.dispatchEvent(new CustomEvent('journal:page-changed',{detail:{page:id,previous:old}}));
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!names.includes(a.hash.slice(1)))return;
  e.preventDefault();const id=a.hash.slice(1);if(id===current){resetScroll();return;}
  const r=(a.querySelector('img')||a).getBoundingClientRect();
  const origin={x:r.left+r.width/2,y:r.top+r.height/2};
  history.pushState({bookPage:id},'',a.hash);
  show(id,{animate:true,focus:true,origin});
 });
 const restore=()=>show(route(),{animate:true,focus:true});
 window.addEventListener('popstate',restore);
 window.addEventListener('hashchange',restore);
 show(route());
 window.addEventListener('pageshow',()=>{if(route()!==current)show(route());else resetScroll()});
 // Briefly nudge the next-page leaf after the visitor plays with the children.
 let lastNudge=0;
 window.addEventListener('journal:leaf-released',()=>{
  if(current!=='home'||reduced.matches||Date.now()-lastNudge<1700)return;
  lastNudge=Date.now();const link=node('home').querySelector('.book-next');
  link.classList.remove('leaf-invitation');void link.offsetWidth;link.classList.add('leaf-invitation');
 });
})();
