/* A leaf comes from the pile, and a written thought returns to it. */
(() => {
 const $=id=>document.getElementById(id);
 const stage=$('mailStage'),pile=$('mailReceive'),slot=$('mailSlot'),placed=$('exchangePlaced'),
  panel=$('dailyFortune'),receiver=$('fortuneLeafReceiver'),result=$('fortuneResult'),
  fortuneButton=$('drawFortune'),form=$('guestbookForm'),preview=$('wishPreview'),
  name=$('guestName'),message=$('guestMessage'),count=$('wishCharacterCount'),
  receipt=$('mailReceipt'),receiptText=$('mailReceiptText'),status=$('guestStatus'),notes=$('wishAllNotes');
 if(!stage||!pile||!form)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const center=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const src='/suan-s/assets/';
 function flyer(asset,p,w,h){
  const el=document.createElement('img');el.src=src+asset;el.alt='';el.className='mail-flight';el.setAttribute('aria-hidden','true');
  el.style.cssText='left:'+clamp(p.x-w/2,4,innerWidth-w-4)+'px;top:'+clamp(p.y-h/2,4,innerHeight-h-4)+'px;width:'+w+'px;height:'+h+'px';
  document.body.append(el);return el;
 }
 const pose=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
 let picking=false,returning=false,leafCount=0;
 function pick(origin){
  if(picking)return;picking=true;
  const finish=()=>{picking=false;dispatchEvent(new CustomEvent('journal:fortune-picked'));const r=panel.getBoundingClientRect();if(r.top<8||r.bottom>innerHeight-8)panel.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});};
  if(reduced.matches){finish();return}
  if(!panel.classList.contains('has-fortune'))result.textContent='一片叶子飘起来了……';
  const el=flyer('ginkgo-leaf.webp',origin||center(slot),52,52),a=center(el),b=center(receiver);
  const dx=clamp(b.x,26,innerWidth-26)-a.x,dy=clamp(b.y,26,innerHeight-26)-a.y;
  const anim=el.animate([{transform:pose(0,0,-28,.9),opacity:1},{transform:pose(dx*.22+22,dy*.22-55,90,1.05),offset:.30},{transform:pose(dx*.62-21,dy*.64,220,1.3),offset:.73},{transform:pose(dx,dy,345,1.8),opacity:.08}],{duration:1050,easing:'cubic-bezier(.23,.66,.31,1)',fill:'forwards'});
  anim.onfinish=()=>{el.remove();finish()};anim.oncancel=()=>{el.remove();picking=false;};
 }
 fortuneButton.dataset.mailReady='true';
 window.addEventListener('journal:fortune-request',()=>pick(center(slot)));
 [pile,...stage.querySelectorAll('.exchange-kid')].forEach(el=>el.addEventListener('click',event=>pick(event.detail?{x:event.clientX,y:event.clientY}:center(el))));
 $('mailInbox').addEventListener('click',()=>{notes.open=true;notes.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});notes.querySelector('summary').focus({preventScroll:true});});
 function placeLeaf(isPreview){
  if(returning)return;returning=true;receipt.hidden=true;
  const finish=()=>{
   const leaf=document.createElement('img');leaf.src=src+'ginkgo-leaf.webp';leaf.alt='';leaf.className='exchange-placed-leaf';
   const n=leafCount++%6;leaf.style.left=(44+n*3)+'%';leaf.style.top=(79+(n%3)*2)+'%';leaf.style.setProperty('--turn',(-46+n*16)+'deg');
   if(placed.children.length>=6)placed.firstElementChild.remove();placed.append(leaf);
   receipt.hidden=false;receiptText.textContent=isPreview?'试放成功 · 这片叶子没有公开发布。':'你的叶子已经回到大家中间。';returning=false;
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
    const flight=el.animate([{transform:pose(0,0,-30,.3),opacity:1},{transform:pose(dx*.22+28,dy*.2-78,95,.91),offset:.32},{transform:pose(dx*.65-30,dy*.62-35,200,.8),offset:.7},{transform:pose(dx,dy,345,.44),opacity:.8}],{duration:1250,easing:'cubic-bezier(.24,.67,.30,1)',fill:'forwards'});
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
