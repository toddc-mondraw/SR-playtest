// 013: yard choreography. Positions are fractions of the scene; y is where the paws touch the ground.
const STOP=Symbol('stop')
export const ground={left:.26,right:.72,far:.56,near:.75}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const depth=y=>.55+(clamp(y,ground.far,.77)-ground.far)*2.5
export function stage(field,art,discArt,canArt){
 field.insertAdjacentHTML('beforeend',`<i class="pin"></i><div class="prop"></div><div class="actor"><div class="bubble" role="status"></div><div class="rig"><i class="shade"></i>${art}</div></div>`)
 const [pin,prop,actor]=field.children,bubble=actor.firstChild,rig=actor.lastChild,dog=rig.lastElementChild
 let pos=[.5,.66],run=0,timer,hush
 const live=id=>id===run&&field.isConnected
 const put=()=>{actor.style.left=pos[0]*100+'%';actor.style.top=pos[1]*100+'%';actor.style.setProperty('--depth',depth(pos[1]))}
 put()
 const finish=a=>a.finished.catch(()=>{})
 // Freeze wherever the dog is right now, so a new call can interrupt a run.
 function halt(){
  const s=getComputedStyle(actor)
  pos=[parseFloat(s.left)/field.clientWidth,parseFloat(s.top)/field.clientHeight]
  for(const el of [actor,rig,dog,prop])el.getAnimations().forEach(a=>a.cancel())
  put();dog.classList.remove('moving','lying');prop.innerHTML='';pin.style.display='none'
 }
 // A line stays up until its performance ends, however slow the dog is.
 function say(text){clearTimeout(hush);bubble.textContent=text;bubble.classList.add('on')}
 async function play(name,script){
  const id=++run;clearTimeout(timer);halt();actor.dataset.motion=name
  const guard=async p=>{await p;if(!live(id))throw STOP}
  const ops={
   wait:ms=>guard(new Promise(r=>setTimeout(r,ms))),
   face:x=>{dog.style.scale=x<0?'-1 1':'1 1'},
   async move(x,y,ms,easing='ease-in-out',step=true){
    const from=pos;pos=[clamp(x,ground.left,ground.right),clamp(y,ground.far,.77)]
    if(step&&Math.abs(pos[0]-from[0])>.02)ops.face(pos[0]-from[0])
    dog.classList.add('moving');put()
    actor.animate([{left:from[0]*100+'%',top:from[1]*100+'%'},{left:pos[0]*100+'%',top:pos[1]*100+'%'}],{duration:ms,easing})
    const a=rig.animate([{transform:`scale(${depth(from[1])})`},{transform:`scale(${depth(pos[1])})`}],{duration:ms,easing})
    await guard(finish(a));dog.classList.remove('moving')
   },
   pose:(frames,ms,easing='ease-in-out')=>guard(finish(dog.animate(frames.map(transform=>({transform})),{duration:ms,easing}))),
   lie:()=>dog.classList.add('lying'),
   pin(x,y){pin.style.cssText=`left:${x*100}%;top:${y*100}%;display:block`},
   toss(x,y,ms=700){
    prop.innerHTML=discArt;prop.style.cssText=`left:${x*100}%;top:${y*100}%`
    return finish(prop.animate([{left:'50%',top:'104%',transform:'translate(-50%,-100%) scale(1.5)'},{offset:.6,top:(y-.2)*100+'%'},{left:x*100+'%',top:y*100+'%',transform:'translate(-50%,-100%) scale(.7)'}],{duration:ms,easing:'ease-out'}))
   },
   carry(){prop.innerHTML='';dog.insertAdjacentHTML('beforeend','<div class="held">'+discArt+'</div>')},
   drop(){rig.querySelector('.held')?.remove()},
   dropAt(){ops.drop();prop.innerHTML=discArt;prop.style.cssText=`left:${clamp(pos[0]+.16,.1,.86)*100}%;top:${pos[1]*100+1}%`},
   bowl(){prop.innerHTML=canArt;prop.style.cssText=`left:${clamp(pos[0]+.2,.1,.86)*100}%;top:${pos[1]*100+1}%`},
   get at(){return pos}
  }
  ops.drop()
  try{await script(ops);if(live(id)){hush=setTimeout(()=>bubble.classList.remove('on'),2200);idle(5000)}}catch(e){if(e!==STOP)throw e}
 }
 // Left alone, the dog wanders, naps, or looks around.
 function idle(ms){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(!field.isConnected)return
   const roll=Math.random()
   if(roll<.6)play('wander',o=>o.move(.26+Math.random()*.48,ground.far+Math.random()*(ground.near-ground.far),2200))
   else if(roll<.8)play('look',async o=>{for(const x of [-1,1,-1]){o.face(x);await o.wait(700)}})
   else play('nap',async o=>{o.lie();await o.wait(5000)})
  },ms)
 }
 idle(3000)
 return {play,say,element:actor}
}

// k runs from 0 (stranger) to 1 (devoted). ms is the travel time from the bond based reaction.
export const scripts={
 ignored:async o=>{o.face(-1);await o.wait(500);o.face(1);await o.wait(900);o.face(-1);await o.wait(500)},
 call:[
  // Aggressive: flat out, straight at you.
  async(o,[x,y],k,ms)=>{await o.move(x,y+.03,ms*.55,'cubic-bezier(.5,0,.9,.6)');await o.pose(['none','translateY(4%) scale(1.06,.94)','none'],240)},
  // Clingy: runs in, overshoots into your space and wriggles.
  async(o,[x,y],k,ms)=>{await o.move(x,Math.max(y,.7+.05*k),ms*.75,'ease-in');for(let i=0;i<1+2*k;i++)await o.pose(['none','translateX(5%) rotate(3deg)','translateX(-5%) rotate(-3deg)','none'],420)},
  // Steady: walks, stops to think, walks the rest. The pause shrinks with trust.
  async(o,[x,y],k,ms)=>{const [a,b]=o.at;await o.move((a+x)/2,(b+y)/2,ms*1.1,'linear');await o.wait(900-700*k);await o.move(x,y,ms*1.1,'linear')},
  // Shy: peeks from where it stands, creeps closer, stops short until it trusts you.
  async(o,[x,y],k,ms)=>{const [a]=o.at;o.face(x-a);await o.pose(['none','translateX(10%) rotate(4deg)','translateX(10%) rotate(4deg)','none'],1100-500*k);await o.move(x+(a<x?-1:1)*.1*(1-k),y-.13*(1-k),ms*1.25)},
  // Lively: sprints past the mark, brakes hard, comes back.
  async(o,[x,y],k,ms)=>{const [a]=o.at,side=a<x?1:-1;await o.move(x+side*.16,y,ms*.5,'cubic-bezier(.3,0,.5,1)');await o.pose(['none',`translateX(4%) rotate(-${8+4*k}deg)`,'none'],340);await o.move(x,y,420,'ease-out')}],
 disc:[
  async(o,k)=>{const t=o.toss(.7,.61);o.face(1);await o.move(.7,.61,620,'ease-in');await t;o.carry();await o.pose(['none','translateY(-8%)','none'],220);await o.move(.46,.72,650);await o.pose(['none','translateX(-5%) rotate(-3deg)','translateX(4%) rotate(3deg)','none'],420)},
  async(o,k)=>{const t=o.toss(.68,.63);o.face(1);await o.wait(250);await o.move(.68,.63,800);await t;o.carry();await o.move(.5,.75,800);o.dropAt();await o.pose(['none','translateY(-4%)','none'],300)},
  async(o,k)=>{const t=o.toss(.7,.61);o.face(1);await t;await o.wait(700-500*k);await o.move(.7,.61,1500,'linear');o.carry();await o.move(.5,.70,1700,'linear');o.dropAt()},
  async(o,k)=>{const [x,y]=o.at;await o.toss(Math.min(.8,x+.2),Math.min(.75,y+.02),600);await o.move(x-.12-.1*(1-k),y-.05,260,'ease-out',false);await o.wait(1100-700*k);await o.move(x+.04,y+.02,1500-500*k);await o.pose(['none','translateX(4%) rotate(5deg)','none'],700);if(k>.5){o.carry();await o.wait(900)}},
  async(o,k)=>{const t=o.toss(.68,.60,900);o.face(1);await o.move(.62,.63,620,'ease-in');await t;o.carry();await o.pose(['none',`translateY(-${34+16*k}%) rotate(-12deg)`,'translateY(-20%) rotate(6deg)','none'],620,'ease-out');await o.move(.48,.71,700)}],
 liked:async o=>{await o.move(.5,.74,500);for(let i=0;i<3;i++)await o.pose(['none','translateX(3%) rotate(4deg)','none'],420)},
 neutral:async o=>{await o.move(.5,.72,600);await o.pose(['none','translateY(-3%)','none'],500)},
 disliked:async o=>{await o.move(.5,.72,600);await o.pose(['none','translateX(-6%) rotate(-5deg)','none'],260);await o.move(o.at[0]-.14,.66,420,'ease-out',false)},
 food:async o=>{await o.move(.44,.72,700);o.bowl();o.face(1);for(let i=0;i<3;i++)await o.pose(['none','translate(6%,3%) rotate(9deg)','none'],560)},
 run:async o=>{for(const [x,y] of [[.72,.60],[.26,.59],[.7,.70],[.5,.70]])await o.move(x,y,850,'ease-in-out')},
 // Lying close or far depends on temperament and bond. Breathing is a CSS loop on .lying.
 rest:async(o,near)=>{await o.move(near?.5:.72,near?.75:.58,near?900:1300);await o.wait(300);o.lie();await o.wait(7000)},
 tug:async o=>{o.carry();await o.move(.5,.7,450);for(;;)await o.pose(['none','translateX(-4%) rotate(-4deg)','translateX(3%) rotate(2deg)','none'],380)},
 won:async o=>{o.dropAt();await o.pose(['none','translateX(6%) rotate(4deg)','none'],420)},
 lost:async o=>{o.carry();await o.move(.3,.64,600);await o.pose(['none','translateY(-10%)','none'],380)},
 drills:[
  async o=>{await o.pose(['none','rotate(-10deg) translateY(4%)','rotate(-10deg) translateY(4%)','none'],1800)},
  async o=>{await o.wait(2200)},
  async o=>{await o.move(.5,.75,800)},
  async o=>{o.pin(.72,.63);await o.move(.72,.63,1000)}],
 failed:async o=>{await o.move(.72,.59,800);await o.pose(['none','translateY(-10%)','none'],400)}
}
