/* The autumn postbox uses the same leaf and public guestbook data as the journal. */
(() => {
 const byId=id=>document.getElementById(id);
 const stage=byId('mailStage'),child=byId('mailReceive'),mailbox=byId('mailInbox');
 const palm=byId('mailPalm'),slot=byId('mailSlot'),panel=byId('dailyFortune'),leafReceiver=byId('fortuneLeafReceiver');
 const fortuneButton=byId('drawFortune'),fortuneResult=byId('fortuneResult'),form=byId('guestbookForm');
 const nameInput=byId('guestName'),textInput=byId('guestMessage'),count=byId('wishCharacterCount'),preview=byId('wishPreview');
 const guestStatus=byId('guestStatus'),receipt=byId('mailReceipt'),receiptText=byId('mailReceiptText'),inbox=byId('wishAllNotes');
 if(!stage||!child||!mailbox||!palm||!slot||!panel||!leafReceiver||!fortuneButton||!form)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const center=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
 const restart=(el,c)=>{if(reduced.matches)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
 function floatImage(src,x,y,width,height){
  const el=document.createElement('img');el.src='/suan-s/assets/'+src;el.alt='';el.setAttribute('aria-hidden','true');
  el.className='mail-flight';el.style.left=x+'px';el.style.top=y+'px';el.style.width=width+'px';el.style.height=height+'px';document.body.append(el);return el;
 }
 let leafToken=0,leafFlight=null;
 function receiveLeaf(){
  const token=++leafToken;
  if(leafFlight){leafFlight.getAnimations?.().forEach(a=>a.cancel());leafFlight.remove();leafFlight=null;}
  const finish=()=>{
   if(token!==leafToken)return;
   if(leafFlight){leafFlight.remove();leafFlight=null;}
   window.dispatchEvent(new CustomEvent('journal:fortune-picked'));
   const r=panel.getBoundingClientRect();
   if(r.top<12||r.bottom>window.innerHeight-12)panel.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
  };
  if(reduced.matches){finish();return;}
  restart(stage,'is-receiving');
  if(!panel.classList.contains('has-fortune'))fortuneResult.textContent='一片叶子飘来了……';
  const p=center(palm),q=center(leafReceiver),size=48;
  const x=clamp(p.x-size/2,4,window.innerWidth-size-4),y=clamp(p.y-size/2,4,window.innerHeight-size-4);
  const dx=clamp(q.x-size/2,4,window.innerWidth-size-4)-x,dy=clamp(q.y-size/2,4,window.innerHeight-size-4)-y;
  const el=floatImage('ginkgo-leaf.webp',x,y,size,size);leafFlight=el;
  if(!el.animate){finish();return;}
  const pose=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
  const a=el.animate([{transform:pose(0,0,-12,.85),opacity:1},{transform:pose(dx*.26+38,dy*.24-34,91,1.1),offset:.3},{transform:pose(dx*.67-27,dy*.65,224,1.25),offset:.72},{transform:pose(dx,dy,322,1.8),opacity:.15}],{duration:1120,easing:'cubic-bezier(.22,.7,.32,1)',fill:'forwards'});
  a.onfinish=finish;a.oncancel=()=>{if(token===leafToken)finish()};
 }
 fortuneButton.dataset.mailReady='true';
 child.addEventListener('click',receiveLeaf);
 window.addEventListener('journal:fortune-request',receiveLeaf);
 mailbox.addEventListener('click',()=>{
  inbox.open=true;
  inbox.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  inbox.querySelector('summary')?.focus({preventScroll:true});
 });
 let letterToken=0,letterFlight=null;
 function sendLetter(isPreview){
  const token=++letterToken;
  if(letterFlight){letterFlight.getAnimations?.().forEach(a=>a.cancel());letterFlight.remove();letterFlight=null;}
  receipt.hidden=true;
  const finish=()=>{
   if(token!==letterToken)return;
   if(letterFlight){letterFlight.remove();letterFlight=null;}
   stage.style.setProperty('--slot-x',getComputedStyle(slot).left);stage.style.setProperty('--slot-y',getComputedStyle(slot).top);
   restart(stage,'is-delivered');receipt.hidden=false;
   receiptText.textContent=isPreview?'试投成功 · 这封信没有公开发布。':'叮！你的来信已收到。';
  };
  const isOffscreen=()=>{const r=slot.getBoundingClientRect();return r.top<25||r.top>window.innerHeight-80};
  const original=center(form),requiresScroll=isOffscreen();
  const animate=()=>{
   if(token!==letterToken)return;
   if(reduced.matches){finish();return;}
   const w=114,h=80,target=center(slot);
   const x=clamp(original.x-w/2,10,window.innerWidth-w-10),y=requiresScroll?Math.max(12,window.innerHeight-h-26):clamp(original.y-h/2,8,window.innerHeight-h-8);
   const tx=clamp(target.x-w/2,8,window.innerWidth-w-8),ty=clamp(target.y-h/2,8,window.innerHeight-h-8);
   const dx=tx-x,dy=ty-y;
   // First the letter folds, then the sealed envelope travels into the slot.
   const folded=floatImage('crayon-letter-paper.webp',x+12,y-14,w-24,h+28);letterFlight=folded;
   if(!folded.animate){finish();return;}
   const fold=folded.animate([{transform:'rotate(-4deg) scale(1)',opacity:1},{transform:'rotate(2deg) scale(.96,.52)',offset:.55},{transform:'rotate(0deg) scale(1,.16)',opacity:.8}],{duration:310,easing:'ease-in-out',fill:'forwards'});
   fold.oncancel=()=>{if(token===letterToken)finish()};
   fold.onfinish=()=>{
    if(token!==letterToken)return;
    folded.remove();
    const el=floatImage('crayon-envelope.webp',x,y,w,h);letterFlight=el;
    const motion=el.animate([
    {transform:'scale(1.5,.12) rotate(-2deg)',opacity:1},
    {transform:'scale(1.06,1) rotate(-5deg)',offset:.22},
    {transform:'translate3d('+dx*.35+'px,'+(dy*.35-65)+'px,0) rotate(9deg) scale(.92)',offset:.53},
    {transform:'translate3d('+dx+'px,'+(dy-14)+'px,0) rotate(-5deg) scale(.64)',offset:.83},
    {transform:'translate3d('+dx+'px,'+dy+'px,0) scale(.58,.025)',opacity:0}
   ],{duration:1300,easing:'cubic-bezier(.25,.66,.3,1)',fill:'forwards'});
   motion.onfinish=finish;motion.oncancel=()=>{if(token===letterToken)finish()};
   };
  };
  if(requiresScroll){stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});if(!reduced.matches){setTimeout(animate,430);return}}
  animate();
 }
 function updateCount(){count.textContent=Array.from(textInput.value).length+' / 500'}
 textInput.addEventListener('input',updateCount);form.addEventListener('reset',()=>setTimeout(updateCount,0));
 preview.addEventListener('click',()=>{
  if(!form.reportValidity())return;
  if(!nameInput.value.trim()||!textInput.value.trim()){guestStatus.textContent='请先写下名字和想寄来的话。';return;}
  guestStatus.textContent='这只是试投，不会公开发布。你的文字仍留在信纸上。';sendLetter(true);
 });
 window.addEventListener('journal:guest-posted',()=>sendLetter(false));
 updateCount();
})();
