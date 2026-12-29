(() => {
  const stage=document.getElementById('wishTreeStage'), layer=document.getElementById('wishTreeTags'), form=document.getElementById('guestbookForm');
  const messages=document.getElementById('guestMessages'), status=document.getElementById('guestStatus');
  const previewButton=document.getElementById('wishPreview'), nameInput=document.getElementById('guestName'), textInput=document.getElementById('guestMessage');
  const reader=document.getElementById('wishNoteReader'), readerText=document.getElementById('wishNoteText'), readerMeta=document.getElementById('wishNoteMeta');
  const clear=document.getElementById('wishClearPreview'), close=document.getElementById('wishNoteClose'), count=document.getElementById('wishCharacterCount');
  if(!stage||!layer||!form||!messages)return;
  /* The coordinates follow actual illustrated branch forks, not arbitrary points. */
  const anchors=[
    [72,66,-5],[20,59,7],[33,38,-6],[55,52,4],[72,38,-4],[88,64,6]
  ];
  let transient=null, flying=false, queuedRefresh=false, activeFlight=null, motionToken=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const excerpt=(s,len)=>Array.from(String(s||'').replace(/\s+/g,' ')).slice(0,len).join('')+(Array.from(String(s||'').replace(/\s+/g,' ')).length>len?'…':'');
  function readNotes(){
    return Array.from(messages.querySelectorAll('.guest-note')).map((a)=>({
      id:a.dataset.guestId||'',name:a.querySelector('footer span')?.textContent||'访客',
      message:a.querySelector('p')?.textContent||'',date:a.querySelector('time')?.textContent||'',mode:'published'
    })).filter(n=>n.message);
  }
  function showNote(note){
    if(note.mode==='invite'){form.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});nameInput.focus({preventScroll:true});return;}
    readerText.textContent=note.message;
    readerMeta.textContent=(note.mode==='preview'?'试挂预览 · 未发布 · ':note.mode==='sent'?'已提交 · 等待同步 · ':'')+note.name+(note.date?' · '+note.date:'');
    reader.hidden=false;clear.hidden=note.mode!=='preview';
  }
  function makeTag(note,position){
    const [x,y,tilt]=anchors[position];
    const tag=document.createElement('button');tag.type='button';tag.className='wish-tag wish-tag-'+note.mode;
    tag.style.setProperty('--x',x+'%');tag.style.setProperty('--y',y+'%');tag.style.setProperty('--tilt',tilt+'deg');
    tag.setAttribute('aria-label',note.mode==='invite'?'写一张木牌':note.mode==='preview'?'查看未发布的试挂木牌':'阅读'+note.name+'的留言');
    const body=document.createElement('span');body.className='wish-tag-content';
    const text=document.createElement('span');text.className='wish-tag-summary';
    text.textContent=note.mode==='invite'?'写一张\n木牌':excerpt(note.message,26);
    const signer=document.createElement('span');signer.className='wish-tag-signer';
    signer.textContent=note.mode==='preview'?'预览 · 未发布':note.mode==='invite'?'↗':excerpt(note.name,10);
    body.append(text,signer);tag.append(body);tag.addEventListener('click',()=>showNote(note));
    return tag;
  }
  function render(){
    if(flying){queuedRefresh=true;return null;}
    let notes=readNotes();
    if(transient?.mode==='sent'&&notes.some(n=>n.name===transient.name&&n.message===transient.message)){
      transient=null;
    }
    if(transient){
      if(transient.mode==='sent')notes=notes.filter(n=>n.name!==transient.name||n.message!==transient.message);
      notes.unshift(transient);
    }
    if(!notes.length)notes=[{name:'',message:'',mode:'invite'}];
    layer.replaceChildren(...notes.slice(0,anchors.length).map(makeTag));
    return layer.firstElementChild;
  }
  function finishFlight(target,token){
    if(token!==motionToken)return;
    if(activeFlight){activeFlight.remove();activeFlight=null;}
    target.style.visibility='';
    target.classList.add('is-landing');
    flying=false;
    if(queuedRefresh){queuedRefresh=false;setTimeout(render,900);}
    if(transient?.mode==='preview'){showNote(transient);}
  }
  function flyFromBoard(note){
    const token=++motionToken;
    if(activeFlight){activeFlight.getAnimations?.().forEach(a=>a.cancel());activeFlight.remove();activeFlight=null;}
    flying=false;queuedRefresh=false;transient=note;
    const target=render();
    if(!target)return;
    flying=true;target.style.visibility='hidden';
    const viewportTarget=target.getBoundingClientRect();
    const requiresScroll=viewportTarget.top<20||viewportTarget.bottom>window.innerHeight-20;
    if(requiresScroll)stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});
    const animate=()=>{
      if(token!==motionToken)return;
      if(reduced.matches||!target.animate){finishFlight(target,token);return;}
      const to=target.getBoundingClientRect(), from=form.getBoundingClientRect();
      const w=to.width||100,h=to.height||125;
      const startX=Math.max(14,Math.min(window.innerWidth-w-12,from.left+from.width*.5-w*.5));
      const startY=requiresScroll?Math.max(20,window.innerHeight-h-30):Math.max(14,Math.min(window.innerHeight-h-16,from.top+from.height*.43-h*.5));
      const clone=target.cloneNode(true);clone.classList.add('wish-tag-flight');clone.style.visibility='visible';
      clone.removeAttribute('aria-label');clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;
      clone.style.width=w+'px';clone.style.height=h+'px';clone.style.left=startX+'px';clone.style.top=startY+'px';
      document.body.append(clone);activeFlight=clone;
      const dx=to.left-startX,dy=to.top-startY;
      const pose=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
      const motion=clone.animate([{transform:pose(0,0,-6,1.25)},{transform:pose(dx*.42,dy*.42-65,13,1.06),offset:.48},{transform:pose(dx,dy,0,1)}],{duration:1050,easing:'cubic-bezier(.2,.63,.24,1)',fill:'forwards'});
      motion.onfinish=()=>finishFlight(target,token);
      motion.oncancel=()=>{if(token===motionToken)finishFlight(target,token);};
    };
    if(requiresScroll&&!reduced.matches)setTimeout(animate,430);else animate();
  }
  function updateCount(){count.textContent=Array.from(textInput.value).length+' / 500';}
  previewButton.addEventListener('click',()=>{
    if(!form.reportValidity())return;
    const name=nameInput.value.trim(),message=textInput.value.trim();
    if(!name||!message){status.textContent='请先写下昵称和想留下的话。';return;}
    status.textContent='这只是试挂预览，不会公开发布。你的文字仍留在木牌上。';
    flyFromBoard({name,message,mode:'preview',date:''});
  });
  clear.addEventListener('click',()=>{
    if(transient?.mode!=='preview')return;
    ++motionToken;flying=false;queuedRefresh=false;
    if(activeFlight){activeFlight.getAnimations?.().forEach(a=>a.cancel());activeFlight.remove();activeFlight=null;}
    transient=null;reader.hidden=true;render();
    status.textContent='已取下试挂木牌，原来的文字仍在这里。';
  });
  close.addEventListener('click',()=>{reader.hidden=true;});
  textInput.addEventListener('input',updateCount);form.addEventListener('reset',()=>setTimeout(updateCount,0));
  window.addEventListener('journal:guest-posted',(e)=>{
    reader.hidden=true;flyFromBoard({name:e.detail.name,message:e.detail.message,date:'',mode:'sent'});
  });
  new MutationObserver(render).observe(messages,{childList:true,subtree:true});
  render();updateCount();
})();

/* A real-looking leaf, picked from the same tree that holds the guest notes. */
(() => {
 const stage=document.getElementById("wishTreeStage"), layer=stage?.querySelector(".wish-tree-fortune-leaves");
 const panel=document.getElementById("dailyFortune"), receiver=document.getElementById("fortuneLeafReceiver");
 const button=document.getElementById("drawFortune"), result=document.getElementById("fortuneResult");
 if(!layer||!panel||!receiver||!button||!result)return;
 const leaves=Array.from(layer.querySelectorAll(".wish-fortune-leaf"));
 if(!leaves.length)return;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 let taking=false;
 function sync(){
   if(!panel.classList.contains("has-fortune"))return;
   layer.classList.add("has-drawn");
   leaves.forEach(leaf=>{leaf.disabled=true;leaf.setAttribute("aria-label","今日的银杏叶已经摘取");});
 }
 function choose(leaf){
   if(taking||button.disabled||panel.classList.contains("has-fortune"))return;
   taking=true;button.disabled=true;leaves.forEach(b=>{b.disabled=true;});
   const from=leaf.getBoundingClientRect();const to=receiver.getBoundingClientRect();
   leaf.classList.add("is-plucked");
   result.textContent="一片金色的叶子，正飘向你……";
   let flyingLeaf=null,finished=false;
   const finish=()=>{
     if(finished)return;finished=true;
     flyingLeaf?.remove();
     window.dispatchEvent(new CustomEvent("journal:fortune-picked"));
     sync();taking=false;
     const rect=panel.getBoundingClientRect();
     if(rect.top<20||rect.bottom>window.innerHeight-16){
       panel.scrollIntoView({behavior:reduced.matches?"instant":"smooth",block:"nearest"});
     }
   };
   if(reduced.matches){finish();return;}
   const img=leaf.querySelector("img");flyingLeaf=document.createElement("img");
   flyingLeaf.src=img.src;flyingLeaf.alt="";flyingLeaf.className="wish-fortune-flying-leaf";flyingLeaf.setAttribute("aria-hidden","true");
   const size=Math.max(42,Math.min(62,from.width));flyingLeaf.style.width=size+"px";flyingLeaf.style.height=size+"px";
   const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
   const x1=clamp(from.left+from.width/2-size/2,0,window.innerWidth-size);
   const y1=clamp(from.top+from.height/2-size/2,8,window.innerHeight-size-8);
   const x2=clamp(to.left+to.width/2-size/2,0,window.innerWidth-size);
   const y2=clamp(to.top+to.height/2-size/2,8,window.innerHeight-size-8);
   flyingLeaf.style.left=x1+"px";flyingLeaf.style.top=y1+"px";document.body.append(flyingLeaf);
   if(!flyingLeaf.animate){finish();return;}
   const dx=x2-x1,dy=y2-y1;
   const pose=(x,y,r,s)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg) scale("+s+")";
   try{
     const a=flyingLeaf.animate([
      {transform:pose(0,0,-15,1)},
      {transform:pose(dx*.2-32,dy*.17-18,34,1.08),offset:.23},
      {transform:pose(dx*.5+32,dy*.55,112,.95),offset:.57},
      {transform:pose(dx*.83-16,dy*.84,185,.86),offset:.8},
      {transform:pose(dx,dy,350,.82)}
     ],{duration:1300,easing:"cubic-bezier(.24,.7,.4,1)",fill:"forwards"});
     a.onfinish=finish;a.oncancel=finish;
   }catch{finish();}
 }
 leaves.forEach(leaf=>leaf.addEventListener("click",()=>choose(leaf)));
 button.dataset.treeReady="true";
 window.addEventListener("journal:fortune-request",()=>choose(leaves[Math.floor(Math.random()*leaves.length)]));
 window.addEventListener("journal:fortune-revealed",sync);
 sync();
})();

/* A few individual crayon leaves fall naturally whenever the tree is in view. */
(() => {
 const stage=document.getElementById("wishTreeStage");
 const layer=document.getElementById("wishDriftingLeaves");
 if(!stage||!layer||!Element.prototype.animate)return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 const particles=new Set();
 let inView=false,ticker=null,resizeTimer;
 const random=(a,b)=>a+Math.random()*(b-a);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function clearLeaf(el){
   el.getAnimations?.().forEach(a=>a.cancel());el.remove();particles.delete(el);
 }
 function fall(delay=0){
   if(!inView||reduce.matches||document.hidden||particles.size>=12)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   if(w<100||h<80)return;
   const size=random(21,43)*(w<450?.73:1),x=random(.09,.91)*w,y=random(.12,.42)*h;
   const endX=clamp(x+random(-.21,.21)*w,5,w-size-5),endY=h-random(15,45)-size*.4;
   const dx=endX-x,dy=endY-y,spin=random(180,420)*(Math.random()<.5?-1:1);
   const r=random(-75,75),sway=random(13,33)*(Math.random()<.5?-1:1);
   const el=document.createElement("img");el.className="wish-drifting-leaf";el.alt="";el.src="/suan-s/assets/wish-leaf-v2.webp";el.style.width=size+"px";el.style.height=size+"px";el.style.left=x+"px";el.style.top=y+"px";el.style.opacity="0";
   el.style.filter="hue-rotate("+random(-13,12)+"deg) saturate("+random(.78,1.14)+") drop-shadow(0 1px 1px #a7772f30)";
   layer.append(el);particles.add(el);
   const pose=(x,y,r,s)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg) scale("+s+")";
   const finalPose=pose(dx,dy,r+spin,.82);
   const animation=el.animate([
    {transform:pose(0,0,r,.88),opacity:0},
    {transform:pose(dx*.14+sway,dy*.12,r+spin*.12,1),opacity:.93,offset:.14},
    {transform:pose(dx*.34-sway,dy*.33,r+spin*.32,1.02),opacity:1,offset:.35},
    {transform:pose(dx*.58+sway,dy*.59,r+spin*.58,.94),opacity:.96,offset:.60},
    {transform:pose(dx*.82-sway*.6,dy*.84,r+spin*.84,.87),opacity:.90,offset:.85},
    {transform:finalPose,opacity:.86}
   ],{duration:random(5000,7800),delay,easing:"linear",fill:"forwards"});
   animation.onfinish=()=>{
     if(!particles.has(el))return;
     el.style.transform=finalPose;el.style.opacity=".86";
     const fade=el.animate([{opacity:.86},{opacity:.75,offset:.7},{opacity:0}],{duration:random(2200,4500),fill:"forwards"});
     fade.onfinish=()=>clearLeaf(el);
   };
 }
 function stop(){clearInterval(ticker);ticker=null;Array.from(particles).forEach(clearLeaf);}
 function start(){
   if(ticker||!inView||reduce.matches||document.hidden)return;
   fall();fall(800);fall(1800);
   ticker=setInterval(()=>fall(),1900);
 }
 function update(){if(inView&&!reduce.matches&&!document.hidden)start();else stop();}
 if("IntersectionObserver" in window){
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;update();},{threshold:.12}).observe(stage);
 }else{inView=true;update();}
 document.addEventListener("visibilitychange",update);
 reduce.addEventListener?.("change",update);
 window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{stop();update();},200)},{passive:true});
})();
