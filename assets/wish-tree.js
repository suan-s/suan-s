(() => {
  const stage=document.getElementById('wishTreeStage'), layer=document.getElementById('wishTreeTags'), form=document.getElementById('guestbookForm');
  const messages=document.getElementById('guestMessages'), status=document.getElementById('guestStatus');
  const previewButton=document.getElementById('wishPreview'), nameInput=document.getElementById('guestName'), textInput=document.getElementById('guestMessage');
  const reader=document.getElementById('wishNoteReader'), readerText=document.getElementById('wishNoteText'), readerMeta=document.getElementById('wishNoteMeta');
  const clear=document.getElementById('wishClearPreview'), close=document.getElementById('wishNoteClose'), count=document.getElementById('wishCharacterCount');
  if(!stage||!layer||!form||!messages)return;
  /* The coordinates follow actual illustrated branch forks, not arbitrary points. */
  const anchors=[
    [77,64,-5],[20,57,7],[33,34,-6],[57,46,4],[74,24,-4],[89,57,6]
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
