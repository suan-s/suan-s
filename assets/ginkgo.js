(() => {
  const stage=document.getElementById('leafPlayground'), layer=document.getElementById('leafLayer');
  if(!stage||!layer)return;
  const scene=stage.querySelector('.ginkgo-scene');
  const children=[...scene.querySelectorAll('.ginkgo-child')];
  const button=document.getElementById('throwLeaves');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const anchors=[[.21,.17],[.55,.35],[.83,.22]];
  const random=(min,max)=>min+Math.random()*(max-min);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const quiet=document.body.classList.contains('picturebook-edition');
  const leaves=[];
  let visible=true, lastThrow=0, autoTimer=null;
  function trim(){
    while(leaves.length>45){
      const index=leaves.findIndex(x=>x.classList.contains('is-resting'));
      const old=leaves.splice(index<0?0:index,1)[0];
      old.getAnimations?.().forEach(a=>a.cancel()); old.remove();
    }
  }
  function leaf(start,end,instant=false){
    const el=document.createElement('span');
    el.className='fly-leaf';
    const size=random(17,33)*(stage.clientWidth<600?.8:1);
    const r=random(-80,80), spin=random(-240,240);
    el.style.setProperty('--leaf-size',size+'px');
    el.style.filter='hue-rotate('+random(-10,9)+'deg) saturate('+random(.75,1.12)+')';
    layer.append(el); leaves.push(el);
    const pose=(x,y,a,s=1)=>'translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+a.toFixed(1)+'deg) scale('+s+')';
    const final=pose(end.x,end.y,r+spin,.85);
    el.style.transform=final;
    if(instant||motion.matches||!el.animate){el.classList.add('is-resting');trim();return;}
    const yUp=Math.min(start.y,end.y)-random(26,90);
    const dx=end.x-start.x;
    const animation=el.animate([
      {transform:pose(start.x,start.y,r,.7),opacity:.82,offset:0},
      {transform:pose(start.x+dx*.28,yUp,r+spin*.28,1.07),opacity:1,offset:.28},
      {transform:pose(start.x+dx*.62,(yUp+end.y)*.47+10,r+spin*.56,.96),opacity:.97,offset:.57},
      {transform:pose(end.x-12,end.y-19,r+spin*.89,.89),opacity:.93,offset:.87},
      {transform:final,opacity:.9,offset:1}
    ],{duration:random(2000,3100),easing:'linear',fill:'none',delay:random(0,180)});
    animation.onfinish=()=>el.classList.add('is-resting');
    trim();
  }
  function landing(w,h,offset=0){
    const leftOrRight=Math.random()<.5;
    const x=random(12,w-32);
    const y=random(h*.76,h-22);
    return {x:clamp(x+offset,4,w-28),y:clamp(y,4,h-18)};
  }
  function burst(index,amount=7,manual=false){
    if(!visible&&!manual)return;
    const box=stage.getBoundingClientRect(), art=scene.getBoundingClientRect();
    if(box.width<60||box.height<60)return;
    const [ax,ay]=anchors[index];
    const x=art.left-box.left+art.width*ax, y=art.top-box.top+art.height*ay;
    const kid=children[index];
    if(manual)window.dispatchEvent(new CustomEvent('journal:leaf-released',{detail:{x:box.left+x,y:box.top+y}}));
    if(!motion.matches){
      kid.classList.remove('is-throwing');
      void kid.offsetWidth;
      kid.classList.add('is-throwing');
    }
    for(let i=0;i<amount;i++){
      const distance=box.width*random(.16,.50)*(Math.random()<.5?-1:1);
      const end=landing(box.width,box.height);
      if(Math.random()<.75)end.x=clamp(x+distance,8,box.width-32);
      leaf({x:x+random(-11,11),y:y+random(-8,8)},end);
    }
  }
  function all(manual=false){children.forEach((_,i)=>burst(i,quiet?(manual?3:1):(manual?7:4),manual));}
  function seed(){
    layer.replaceChildren();leaves.length=0;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(w<60||h<60)return;
    for(let i=0;i<(quiet?5:10);i++){
      const end=landing(w,h);
      leaf(end,end,true);
    }
  }
  children.forEach((kid,i)=>{
    kid.addEventListener('click',()=>{lastThrow=Date.now();burst(i,quiet?4:9,true);});
    kid.addEventListener('animationend',()=>kid.classList.remove('is-throwing'));
  });
  button?.addEventListener('click',()=>{lastThrow=Date.now();all(true);});
  function stopAuto(){clearInterval(autoTimer);autoTimer=null;}
  function startAuto(){
    stopAuto();
    if(motion.matches)return;
    autoTimer=setInterval(()=>{
      if(visible&&!document.hidden&&Date.now()-lastThrow>6500)burst(Math.floor(random(0,3)),quiet?1:4);
    },quiet?12000:5600);
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;},{threshold:.15});
    observer.observe(stage);
  }
  motion.addEventListener?.('change',()=>{
    if(motion.matches){leaves.forEach(el=>{el.getAnimations?.().forEach(a=>a.cancel());el.classList.add('is-resting');});stopAuto();}
    else startAuto();
  });
  let resize;
  window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(seed,200);},{passive:true});
  window.addEventListener('journal:page-changed',e=>{if(e.detail.page==='home')requestAnimationFrame(()=>{if(!leaves.length)seed();});});
  seed();
  if(!motion.matches){
    setTimeout(()=>{if(!quiet&&visible&&!document.hidden&&Date.now()-lastThrow>5000)all();},450);
    startAuto();
  }
})();
