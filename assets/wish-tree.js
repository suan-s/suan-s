(() => {
  const stage=document.getElementById('wishTreeStage'), layer=document.getElementById('wishTreeTags'), form=document.getElementById('guestbookForm');
  const messages=document.getElementById('guestMessages'), status=document.getElementById('guestStatus');
  const previewButton=document.getElementById('wishPreview'), nameInput=document.getElementById('guestName'), textInput=document.getElementById('guestMessage');
  const reader=document.getElementById('wishNoteReader'), readerText=document.getElementById('wishNoteText'), readerMeta=document.getElementById('wishNoteMeta');
  const clear=document.getElementById('wishClearPreview'), close=document.getElementById('wishNoteClose'), count=document.getElementById('wishCharacterCount');
  if(!stage||!layer||!form||!messages)return;
  /* The coordinates follow actual illustrated branch forks, not arbitrary points. */
  const anchors=[
    [69,58,-3,7.8],[22,60,7,7.8],[26,37,-6,7.4],[39,19,4,6.9],
    [75,21,-5,7.1],[10,26,-8,6.7],[35,57,4,7.4],[83,64.5,5,7.7],
    [78,41,-4,7.4],[55,28,-4,6.9]
  ];
  // These are decorative wishes, NOT submitted visitor messages.
  const blessings=['平安','自在','喜乐','愿你勇敢','慢慢来','好好生活','常有微光','岁岁安然','万事从容','拾叶'];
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
    const [x,y,tilt,width]=anchors[position];
    const decorative=note.mode==='decoration';
    const tag=document.createElement(decorative?'span':'button');if(!decorative)tag.type='button';tag.className='wish-tag wish-tag-'+note.mode;
    tag.style.setProperty('--x',x+'%');tag.style.setProperty('--y',y+'%');tag.style.setProperty('--tilt',tilt+'deg');tag.style.setProperty('--tag-width',width+'%');
    tag.style.setProperty('--sway-delay',(-position*.61)+'s');tag.style.setProperty('--sway-duration',(4.5+(position%4)*.53)+'s');
    if(decorative)tag.setAttribute('aria-hidden','true');else tag.setAttribute('aria-label',note.mode==='invite'?'写一张纸笺':note.mode==='preview'?'查看未发布的试挂纸笺':'阅读'+note.name+'的留言');
    const body=document.createElement('span');body.className='wish-tag-content';
    const text=document.createElement('span');text.className='wish-tag-summary';
    text.textContent=note.mode==='invite'?'写纸笺':excerpt(note.message,10);
    const signer=document.createElement('span');signer.className='wish-tag-signer';
    signer.textContent=note.mode==='preview'?'未发布':note.mode==='invite'?'↗':decorative?'':excerpt(note.name,5);
    body.append(text,signer);tag.append(body);if(!decorative)tag.addEventListener('click',()=>showNote(note));
    tag.addEventListener('animationend',event=>{if(event.animationName==='wish-tag-swing')tag.classList.remove('is-landing');});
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
    const visible=notes.slice(0,anchors.length);
    if(visible.length<anchors.length&&!visible.some(n=>n.mode==='invite'))visible.push({name:'',message:'',mode:'invite'});
    while(visible.length<anchors.length){const i=visible.length;visible.push({name:'',message:blessings[i],mode:'decoration'});}
    layer.replaceChildren(...visible.map(makeTag));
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
    status.textContent='这只是试挂预览，不会公开发布。你的文字仍留在纸笺上。';
    flyFromBoard({name,message,mode:'preview',date:''});
  });
  clear.addEventListener('click',()=>{
    if(transient?.mode!=='preview')return;
    ++motionToken;flying=false;queuedRefresh=false;
    if(activeFlight){activeFlight.getAnimations?.().forEach(a=>a.cancel());activeFlight.remove();activeFlight=null;}
    transient=null;reader.hidden=true;render();
    status.textContent='已取下试挂纸笺，原来的文字仍在这里。';
  });
  close.addEventListener('click',()=>{reader.hidden=true;});
  textInput.addEventListener('input',updateCount);form.addEventListener('reset',()=>setTimeout(updateCount,0));
  window.addEventListener('journal:guest-posted',(e)=>{
    reader.hidden=true;flyFromBoard({name:e.detail.name,message:e.detail.message,date:'',mode:'sent'});
  });
  new MutationObserver(render).observe(messages,{childList:true,subtree:true});
  render();updateCount();
})();

/* Touch any arbitrary point of the painted tree; every touch releases a leaf. */
(() => {
 const stage=document.getElementById("wishTreeStage"),pickArea=document.getElementById("wishPickArea");
 const panel=document.getElementById("dailyFortune"),receiver=document.getElementById("fortuneLeafReceiver");
 const button=document.getElementById("drawFortune"),result=document.getElementById("fortuneResult");
 if(!stage||!pickArea||!panel||!receiver||!button||!result)return;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 const flights=new Set();
 const random=(a,b)=>a+Math.random()*(b-a);
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 let newest=0;
 function pick(x,y){
   const serial=++newest;
   if(!panel.classList.contains("has-fortune"))result.textContent="一片叶子正在飘向你……";
   const to=receiver.getBoundingClientRect();
   let leaf=null,done=false;
   const finish=()=>{
     if(done)return;done=true;
     if(leaf){flights.delete(leaf);leaf.remove();}
     if(serial!==newest)return;
     window.dispatchEvent(new CustomEvent("journal:fortune-picked"));
     const rect=panel.getBoundingClientRect();
     if(rect.top<16||rect.bottom>window.innerHeight-14)panel.scrollIntoView({behavior:reduced.matches?"instant":"smooth",block:"nearest"});
   };
   if(reduced.matches){finish();return;}
   leaf=document.createElement("img");leaf.src="/suan-s/assets/ginkgo-leaf.webp";leaf.alt="";leaf.className="wish-fortune-flying-leaf";leaf.setAttribute("aria-hidden","true");
   const size=54;leaf.style.width=size+"px";leaf.style.height=size+"px";
   const fromX=clamp(x-size/2,0,window.innerWidth-size),fromY=clamp(y-size/2,8,window.innerHeight-size-8);
   const endX=clamp(to.left+to.width/2-size/2,0,window.innerWidth-size),endY=clamp(to.top+to.height*.34-size/2,8,window.innerHeight-size-8);
   leaf.style.left=fromX+"px";leaf.style.top=fromY+"px";document.body.append(leaf);flights.add(leaf);
   while(flights.size>5){const old=flights.values().next().value;flights.delete(old);old.getAnimations?.().forEach(a=>a.cancel());old.remove();}
   if(!leaf.animate){finish();return;}
   const dx=endX-fromX,dy=endY-fromY,turn=Math.random()<.5?-1:1;
   const spin=random(190,320)*turn,sway=random(24,52)*turn;
   const pose=(x,y,r,s)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg) scale("+s+")";
   try{
    const a=leaf.animate([
     {transform:pose(0,0,turn*12,.8),opacity:.96},
     {transform:pose(dx*.19+sway,dy*.17-15,spin*.19,1),offset:.23},
     {transform:pose(dx*.49-sway,dy*.48,spin*.49,1.2),offset:.53},
     {transform:pose(dx*.79+sway*.5,dy*.79,spin*.8,1.5),offset:.8},
     {transform:pose(dx,dy,spin,2.1),opacity:.25}
    ],{duration:1350,easing:"cubic-bezier(.23,.65,.35,1)",fill:"forwards"});
    a.onfinish=finish;a.oncancel=finish;
   }catch{finish();}
 }
 function randomPoint(){
  const r=stage.getBoundingClientRect();return [r.left+r.width*random(.19,.81),r.top+r.height*random(.13,.42)];
 }
 pickArea.addEventListener("click",event=>{
  const point=(event.clientX||event.clientY)?[event.clientX,event.clientY]:randomPoint();pick(...point);
 });
 button.dataset.treeReady="true";
 window.addEventListener("journal:fortune-request",()=>pick(...randomPoint()));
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
   const el=document.createElement("img");el.className="wish-drifting-leaf";el.alt="";el.src="/suan-s/assets/ginkgo-leaf.webp";el.style.width=size+"px";el.style.height=size+"px";el.style.left=x+"px";el.style.top=y+"px";el.style.opacity="0";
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
