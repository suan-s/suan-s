/* The same leaf guides readers from the children to the tree, with no scroll hijacking. */
(() => {
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 const photo=document.getElementById("journeyPhoto"), place=document.getElementById("photoPlace");
 const author=document.getElementById("journeyAuthor"), hand=document.getElementById("writingHand");
 const restart=(el,name)=>{
  if(!el||reduce.matches)return;
  el.classList.remove(name);void el.offsetWidth;el.classList.add(name);
 };
 const playPhoto=()=>restart(photo,"is-placing");
 const playWriting=()=>restart(author,"is-writing");
 place?.addEventListener("click",playPhoto);
 hand?.addEventListener("click",playWriting);
 if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   if(entry.target===photo)playPhoto();if(entry.target===author)playWriting();
   observer.unobserve(entry.target);
  }),{threshold:.28});
  if(photo)observer.observe(photo);if(author)observer.observe(author);
 }
 let flight=null,serial=0;
 function follow(event,link){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
  const hash=link.hash,target=hash&&document.getElementById(hash.slice(1));
  if(!target)return;
  if(reduce.matches)return; // native accessible anchor jump under reduced motion
  event.preventDefault();
  const token=++serial;
  if(flight){flight.getAnimations?.().forEach(a=>a.cancel());flight.remove();flight=null;}
  const origin=link.querySelector("img")?.getBoundingClientRect()||link.getBoundingClientRect();
  const destination=target.querySelector(".journey-chapter img")||target.querySelector("h1 img")||target.querySelector("h2")||target;
  const dest=destination.getBoundingClientRect(),section=target.getBoundingClientRect();
  const size=48,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const x1=clamp(origin.left+origin.width/2-size/2,8,window.innerWidth-size-8);
  const y1=clamp(origin.top+origin.height/2-size/2,8,window.innerHeight-size-8);
  const x2=clamp(dest.left+Math.min(dest.width/2,22)-size/2,8,window.innerWidth-size-8);
  const y2=clamp(82+(dest.top-section.top)+Math.min(dest.height/2,22)-size/2,24,window.innerHeight-size-25);
  try{if(location.hash!==hash)history.pushState(null,"",hash);}catch{}
  target.scrollIntoView({behavior:"smooth",block:"start"});
  const img=document.createElement("img");img.src="/suan-s/assets/ginkgo-leaf.webp";img.alt="";img.className="journey-flying-leaf";img.setAttribute("aria-hidden","true");
  img.style.left=x1+"px";img.style.top=y1+"px";document.body.append(img);flight=img;
  function done(){
   if(token!==serial)return;
   img.remove();flight=null;
   restart(target,"journey-arrival");
   const heading=target.querySelector("h1,h2");
   if(heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true});}
  }
  if(!img.animate){done();return;}
  const dx=x2-x1,dy=y2-y1;
  const pose=(x,y,r,s)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg) scale("+s+")";
  const a=img.animate([
   {transform:pose(0,0,-26,.78),opacity:.95},
   {transform:pose(dx*.29+30,dy*.2-38,72,1),offset:.32},
   {transform:pose(dx*.68-21,dy*.66,206,.9),offset:.72},
   {transform:pose(dx,dy,343,.5),opacity:.1}
  ],{duration:920,easing:"cubic-bezier(.22,.7,.3,1)",fill:"forwards"});
  a.onfinish=done;a.oncancel=()=>{if(token===serial){img.remove();flight=null;}};
 }
 document.querySelectorAll("[data-leaf-journey]").forEach(link=>link.addEventListener("click",event=>follow(event,link)));
 // When a child throws leaves, one leaf flutters toward the first chapter link.
 let lastInvitation=0;
 window.addEventListener("journal:leaf-released",event=>{
  if(reduce.matches||Date.now()-lastInvitation<1200)return;
  const link=document.querySelector("#home .journey-next"),mark=link?.querySelector("img");
  if(!link||!mark)return;
  const r=mark.getBoundingClientRect();
  if(r.top<0||r.bottom>window.innerHeight+10)return;
  lastInvitation=Date.now();
  const size=37,x=event.detail.x-size/2,y=event.detail.y-size/2;
  const dx=r.left+r.width/2-size/2-x,dy=r.top+r.height/2-size/2-y;
  const img=document.createElement("img");img.src="/suan-s/assets/ginkgo-leaf.webp";img.alt="";img.className="journey-flying-leaf";img.setAttribute("aria-hidden","true");img.style.width=size+"px";img.style.height=size+"px";
  img.style.left=x+"px";img.style.top=y+"px";document.body.append(img);
  if(!img.animate){img.remove();return;}
  const pose=(x,y,r)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg)";
  const a=img.animate([{transform:pose(0,0,-10),opacity:.95},{transform:pose(dx*.35+35,dy*.24-40,114),offset:.35},{transform:pose(dx*.68-24,dy*.69,200),offset:.72},{transform:pose(dx,dy,340),opacity:.15}],{duration:1250,easing:"cubic-bezier(.25,.68,.35,1)",fill:"forwards"});
  a.onfinish=()=>{img.remove();restart(link,"leaf-invitation");};a.oncancel=()=>img.remove();
 });
})();
