/* A leaf comes from the pile, and a written thought returns to it. */
(() => {
 const $=id=>document.getElementById(id);
 const stage=$('mailStage'),pile=$('mailReceive'),slot=$('mailSlot'),placed=$('exchangePlaced'),
  writeArea=$('writeArea'),writeLeaf=$('writeLeaf'),writeLeafText=$('writeLeafText'),closeWrite=$('closeWrite'),
  dialog=$('leafReadingDialog'),closeFortune=$('closeFortune'),
  panel=$('dailyFortune'),receiver=$('fortuneLeafReceiver'),result=$('fortuneResult'),
  fortuneButton=$('drawFortune'),form=$('guestbookForm'),preview=$('wishPreview'),
  name=$('guestName'),message=$('guestMessage'),count=$('wishCharacterCount'),
  receipt=$('mailReceipt'),receiptText=$('mailReceiptText'),status=$('guestStatus'),notes=$('wishAllNotes');
 if(!stage||!pile||!form)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const center=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const src='/suan-s/assets/';
 function flyer(asset,p,w,h,parent=document.body){
  const el=document.createElement('img');el.src=src+asset;el.alt='';el.className='mail-flight';el.setAttribute('aria-hidden','true');
  el.style.cssText='left:'+clamp(p.x-w/2,4,innerWidth-w-4)+'px;top:'+clamp(p.y-h/2,4,innerHeight-h-4)+'px;width:'+w+'px;height:'+h+'px';
  parent.append(el);return el;
 }
 const pose=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
 let picking=false,returning=false,leafCount=0,pickAnimation=null,pickFlight=null,pickFrom=null;
 function openLeaf(){
  panel.hidden=false;panel.classList.add('is-picking');
  if(!dialog.open){
   if(typeof dialog.showModal==='function')dialog.showModal();
   else dialog.setAttribute('open','');
  }
 }
 function closeLeaf(){
  if(dialog.open&&typeof dialog.close==='function')dialog.close();
  else {dialog.removeAttribute('open');cleanupLeaf();}
 }
 function cleanupLeaf(){
  if(pickAnimation){pickAnimation.cancel();pickAnimation=null;}
  if(pickFlight){pickFlight.remove();pickFlight=null;}
  picking=false;panel.hidden=true;panel.classList.remove('is-picking','leaf-opened');
  if(pickFrom&&document.documentElement.dataset.bookPage==='guestbook')pickFrom.focus({preventScroll:true});
 }
 dialog.addEventListener('close',cleanupLeaf);
 closeFortune.addEventListener('click',closeLeaf);
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeLeaf();}});
 window.addEventListener('journal:page-changed',e=>{if(e.detail.page!=='guestbook'&&dialog.open)closeLeaf();});
 function pick(origin){
  if(picking||dialog.open)return;
  picking=true;pickFrom=document.activeElement;openLeaf();
  const finish=()=>{
   picking=false;pickAnimation=null;pickFlight=null;
   if(!dialog.open)return;
   panel.classList.remove('is-picking');panel.classList.add('leaf-opened');
   dispatchEvent(new CustomEvent('journal:fortune-picked'));
  };
  if(reduced.matches){finish();return}
  // The selected leaf comes towards the reader and becomes the same large,
  // hand-drawn leaf on which the words appear, rather than jumping the page.
  const endRect=receiver.getBoundingClientRect(),w=55,h=w*485/507;
  const el=flyer('crayon-fortune-leaf.webp',origin||center(slot),w,h,dialog);
  pickFlight=el;el.style.zIndex='1400';
  const a=center(el),b=center(receiver),dx=b.x-a.x,dy=b.y-a.y;
  const zoom=endRect.width/w;
  if(!el.animate){el.remove();finish();return;}
  const anim=el.animate([
   {transform:pose(0,0,-22,.78),opacity:.92},
   {transform:pose(dx*.26+13,dy*.24-28,27,1.05),offset:.30},
   {transform:pose(dx*.73-14,dy*.69,-12,zoom*.55),offset:.73},
   {transform:pose(dx,dy,0,zoom),opacity:1}
  ],{duration:1060,easing:'cubic-bezier(.22,.66,.31,1)',fill:'forwards'});
  pickAnimation=anim;
  anim.onfinish=()=>{el.remove();finish()};
  anim.oncancel=()=>{el.remove();picking=false;pickAnimation=null;pickFlight=null;};
 }
 fortuneButton.dataset.mailReady='true';
 window.addEventListener('journal:fortune-request',()=>pick(center(slot)));
 [pile,...stage.querySelectorAll('.exchange-kid')].forEach(el=>el.addEventListener('click',event=>pick(event.detail?{x:event.clientX,y:event.clientY}:center(el))));
 $('pickLeafText').addEventListener('click',()=>pick(center(slot)));
 function toggleWrite(open){
  writeArea.hidden=!open;[writeLeaf,writeLeafText].forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if(open){writeArea.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});name.focus({preventScroll:true});}
  else writeLeafText.focus({preventScroll:true});
 }
 [writeLeaf,writeLeafText].forEach(b=>b.addEventListener('click',()=>toggleWrite(true)));
 closeWrite.addEventListener('click',()=>toggleWrite(false));
 function placeLeaf(isPreview){
  if(returning)return;returning=true;receipt.hidden=true;
  const finish=()=>{
   const leaf=document.createElement('img');leaf.src=src+'ginkgo-leaf.webp';leaf.alt='';leaf.className='exchange-placed-leaf';
   const n=leafCount++%6;leaf.style.left=(44+n*3)+'%';leaf.style.top=(84+(n%3)*2)+'%';leaf.style.setProperty('--turn',(-46+n*16)+'deg');
   if(placed.children.length>=6)placed.firstElementChild.remove();placed.append(leaf);
   receipt.hidden=false;receiptText.textContent=isPreview?'试放成功 · 这片叶子没有公开发布。':'你的叶子已经回到大家中间。';returning=false;if(!isPreview)toggleWrite(false);
  };
  if(reduced.matches){finish();return;}
  const original=center(form);
  const targetRect=slot.getBoundingClientRect();const needsScroll=targetRect.top<60||targetRect.top>innerHeight-70;
  function animate(){
   const target=center(slot),origin={x:clamp(original.x,60,innerWidth-60),y:needsScroll?innerHeight-80:clamp(original.y,60,innerHeight-60)};
   const paper=flyer('crayon-letter-paper.webp',origin,100,110);
   const fold=paper.animate([{transform:'rotate(-4deg) scale(1)',opacity:1},{transform:'rotate(9deg) scale(.75,.6)',offset:.6},{transform:'rotate(-15deg) scale(.18,.1)',opacity:0}],{duration:380,easing:'ease-in-out',fill:'forwards'});
   fold.onfinish=()=>{
    paper.remove();
    const el=flyer('ginkgo-leaf.webp',origin,74,74),a=center(el),dx=target.x-a.x,dy=target.y-a.y;
    const flight=el.animate([{transform:pose(0,0,-30,.3),opacity:1},{transform:pose(dx*.22+12,dy*.2-40,35,.91),offset:.32},{transform:pose(dx*.65-17,dy*.62-15,-25,.8),offset:.7},{transform:pose(dx,dy,15,.44),opacity:.8}],{duration:1600,easing:'cubic-bezier(.24,.67,.30,1)',fill:'forwards'});
    flight.onfinish=()=>{el.remove();finish()};flight.oncancel=()=>{el.remove();finish()};
   };fold.oncancel=()=>{paper.remove();finish()};
  }
  if(needsScroll){stage.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(animate,500);}else animate();
 }
 function updateCount(){count.textContent=Array.from(message.value).length+' / 500';}
 message.addEventListener('input',updateCount);form.addEventListener('reset',()=>setTimeout(updateCount,0));
 preview.addEventListener('click',()=>{if(!form.reportValidity())return;if(!name.value.trim()||!message.value.trim()){status.textContent='请写下名字和想留给陌生人的话。';return;}status.textContent='这只是试放，不会发布。文字仍留在纸上。';placeLeaf(true);});
 window.addEventListener('journal:guest-posted',()=>placeLeaf(false));updateCount();
})();
