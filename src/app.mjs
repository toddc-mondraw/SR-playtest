import {cities,casinoRoll} from './cities.mjs'
import {displayAfterSwipe,visibleRank,trainerStats,mood,reaction,courseBoard,types,skills,tracks,pick,dog,calendar,fresh,active,total,power,racer,roster,freeze,cfg,purchase,goods,payment,limit,migrate,recruit,upgrade,board,settle,claim,spin,race} from './rules.mjs'
import {hound,face,body} from './art.mjs'
import {voice,notes,touch,likes,tier,spots,tug,tugHit,holds} from './bond.mjs'
import {stage,scripts} from './yard.mjs'
const $=s=>document.querySelector(s),key='sr-garage-v5'
const c=migrate(JSON.parse(localStorage.getItem(key))||fresh())
const main=$('main'),tabs=['HOME','YARD','TEAM','TRAIN','SHOP','RACE','','','CASINO'],periods=['日賽','週賽','月賽']
const fmt=n=>n.toLocaleString('en-US'),escapeName=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const name=d=>d.nickname?escapeName(d.nickname):types[d.type]+' #'+String(d.id).padStart(2,'0')
let visit
const current=()=>c.dogs.find(d=>d.id===(([1,3].includes(page)&&visit)||c.id))
const save=()=>localStorage.setItem(key,JSON.stringify(c))
let page=0,period=2,track=0,bet=1,target=-1,boost=false,busy=false,stop=false,fast=false,lastSpin,timer
const icons=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M12 21C-8 9 7 -2 12 7C17 -2 32 9 12 21Z','M5 21V14L3 9L6 3L10 7L16 8L21 12L19 15H14L13 21Z','M3 8V16M6 5V19M18 5V19M21 8V16M6 12H18','M4 8H20L21 21H3ZM8 10V6Q12 -1 16 6V10']
icons[5]='M4 22V3Q8 0 13 4T21 4V14Q17 17 13 14T4 13'
icons[8]='M3 3H21V21H3ZM8 8h.1M16 16h.1M12 12h.1M16 8h.1M8 16h.1'
let city=cities.find(x=>x.id===c.city)||cities[0],entrant=racer(c).id
const venue=()=>city.venues[track]
const runner=()=>active(c).find(x=>x.id===entrant)||current()
const cityPicker=()=>'<select aria-label="城市" id="city">'+cities.map(x=>'<option value="'+x.id+'" '+(x===city?'selected':'')+'>'+x.name+'</option>').join('')+'</select>'
const icon=i=>`<svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>`
const btn=(label,act,cls='',disabled=false)=>`<button data-a="${act}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const title=(a,b)=>`<h2>${a}<small>${b}</small></h2>`
const row=(a,b)=>`<div class="row">${a}${b}</div>`
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function note(msg){
 clearTimeout(timer);$('output').textContent=msg
 timer=setTimeout(()=>$('output').textContent='',2600)
}
function header(){
 const identity=page===4?btn(portrait(c.trainer.avatar)+'<b>'+riderName()+'</b>','trainer','shopTrainer'):page===0?'':'<b>STEEL <em>RACERS</em></b>'
 $('header').innerHTML=identity+btn('◈ '+fmt(c.g)+' G','tab4','gold')+btn('◆ '+fmt(c.n)+' N','tab4','mint')
}
function gauge(d,labels=skills){
 return '<div class="gauges">'+labels.map((v,i)=>{
 const pct=d.stats[i]/cfg.cap
 return `<div><svg viewBox="0 0 64 40"><path d="M5 34A27 27 0 0 1 59 34" pathLength="100" stroke="#405153" stroke-width="7" fill="none"/>
 <path d="M5 34A27 27 0 0 1 59 34" pathLength="100" stroke="#ffb358" stroke-dasharray="${100*pct} 100" stroke-width="7" fill="none"/>
 <path d="M5 34A27 27 0 0 1 59 34" stroke="#151e20" stroke-width="8" fill="none" stroke-dasharray="1 4.3"/>
 <path transform="rotate(${180*pct} 32 34)" fill="#fff3d7" d="M7 34L34 31V37Z"/><circle cx="32" cy="34" r="4" fill="#e6efec"/></svg><b>${fmt(d.stats[i])}</b>${v}</div>`
 }).join('')+'</div>'+(labels===skills?'<small>五維能力　刻度 100% ＝ 9,999 點</small>':'')
}
function profile(d){
 return `<div class="profile"><b>${name(d)}</b>　${skills[d.type]}型 · M${d.stage}　<span>♥ ${d.bond}</span></div>`
}
function leaders(full=false){
 const rows=board(c,period),me=rows.findIndex(r=>r.me)
 const line=(r,i)=>`<div class="leader ${r.me?'you':''}"><strong>${i+1}</strong>${face(r.dog)}<div>${r.me?trainerName():r.name}<small>${name(r.dog)} · ${r.dog.stars}★ · ${skills[r.dog.type]}</small></div><b>${fmt(r.pt)} PT</b></div>`
 return title(periods[period]+'領先榜','● 本機模擬')+'<section>'+rows.slice(0,full?100:5).map(line).join('')+(full||me<5||me>=100?'':line(rows[me],me))+(full?'':btn('查看完整榜單 →','rank','wide'))+'</section>'
}
const trainerName=()=>escapeName(c.trainer.name)
const portrait=i=>`<i class="portrait" style="--x:${(i%4)*100/3}%;--y:${i<4?19:81}%"></i>`
const stamp=(t,monthly=false)=>new Date(t).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'long',...monthly?{}:{day:'numeric'}})
const season=()=>stamp(c.ends[2]-28800001,true)+'賽季'
const rankText=rows=>visibleRank(rows)?'#'+visibleRank(rows):'—'
let distance=-1
function ranking(){
 const rows=board(c,2)
 const tabs='<div class="actions">'+btn('訓狗師月榜','monthly',distance<0?'on':'')+btn('賽道狗榜','courses',distance>=0?'on':'')+'</div>'
 const heading=row(btn('‹ 返回','back'),'<b>'+season()+'</b>')+'<div class="season placard">MEMPHIS　/　排行榜</div>'+tabs
 if(distance<0)return heading+row('我的排名　'+rankText(rows),'<b class="gold">'+fmt(rows.find(r=>r.me).pt)+' PT</b>')+leaders(true)
 const v=city.venues[distance],dogs=courseBoard(c,v.id)
 return heading+'<div class="actions">'+city.venues.map((v,i)=>btn(v.meters+' m','course'+i,i===distance?'on':'')).join('')+'</div>'+
 title(v.name,'本月 · 本機賽道紀錄')+'<section>'+(dogs.map((p,j)=>`<div class="leader"><strong>${j+1}</strong>${face(p)}<div>${name(p)}<small>${trainerName()}</small></div><b>${fmt(p.course[v.id])} PT</b></div>`).join('')||'<p>這條賽道還沒有成績。</p>')+'</section>'+btn('前往比賽','coursego','primary wide')
}
function trainer(){
 const {avatar,joined}=c.trainer,rows=board(c,2),s=trainerStats(c)
 const best=k=>c.dogs.reduce((a,b)=>a[k]>=b[k]?a:b)
 return row(btn('‹ 主頁','tab0'),'<b>訓狗師檔案</b>')+
 '<div class="trainer">'+portrait(avatar)+'<form id="trainerName"><input aria-label="訓狗師名字" required value="'+trainerName()+'"><button>改名</button></form></div>'+
 '<div class="faces">'+Array.from({length:8},(_,i)=>'<button data-a="avatar'+i+'" aria-label="頭像 '+(i+1)+'" aria-pressed="'+(avatar===i)+'">'+portrait(i)+'</button>').join('')+'</div>'+
 title('賽季成績',season())+'<section class="metrics">'+
 [['團隊積分',fmt(rows.find(r=>r.me).pt)],['目前排名',rankText(rows)],['總場次',s.runs],['勝率 · 前三',s.topRate.toFixed(1)+'%'],['冠軍比例',s.winRate.toFixed(1)+'%'],['冠軍次數',s.wins],['前三次數',s.podiums],['最高星等',name(best('stars'))+' · '+best('stars').stars+'★'],['最佳夥伴',name(best('bond'))+' ♥'+best('bond').bond]].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('')+
 '</section><small>加入日期　'+(joined?stamp(joined):'舊存檔無日期')+'</small>'+
 (!joined?'<small>舊版僅計可查證的前三名紀錄，歷史比例可能偏低。</small>':'')+
 title('歷月結算','排名 ／ 前三次數')+(c.seasons.map(h=>row(stamp(h.end-28800001,true),(h.rank<=100?'#'+h.rank:'—')+'　／　'+(h.top??0)+' 次')).join('')||'<small>尚無月結紀錄</small>')+
 title('我的賽犬','冠軍犬另標示')+'<div class="members">'+c.dogs.map(p=>btn(face(p)+stars(p)+'<strong>'+name(p)+'</strong><small>'+(p.wins?'冠軍':'')+(p.ice?' 冰凍':'')+'</small>','detail'+p.id,'member')).join('')+'</div>'
}
const toolsPath=[
 'M3 5L9 12L3 19M9 5L15 12L9 19M15 5L21 12L15 19',
 'M4 21V14L2 9L5 3L9 7L14 8L18 11L16 14H12L11 21ZM20 15V21M17 18H23',
 'M10 3H14L15 6L18 5L20 8L18 11V13L20 16L18 19L15 18L14 21H10L9 18L6 19L4 16L6 13V11L4 8L6 5L9 6ZM12 9L15 12L12 15L9 12Z']
// 011: the home page is English only. Other pages keep their copy until their own batch.
const EN={
 skills:['Speed','Stamina','Agility','Burst','Smart'],
 moods:{'♡ 想你了':'Misses you','☁ 觀望中':'Watching','♥ 興高采烈':'Thrilled','♥ 開心':'Happy','♡ 放鬆':'Relaxed'},
 replies:['Paws the ground, ready to go!','Rests its chin on your hand.','Looks away, but the tail keeps wagging.','Takes a careful sniff and relaxes.','Tilts its head and circles you.']}
// The default trainer name is stored in Chinese. Translate it for display only, never in the save.
const riderName=()=>c.trainer.name==='訓狗師'?'Rider':trainerName()
const seasonEN=()=>new Date(c.ends[2]-28800001).toLocaleDateString('en-US',{timeZone:'Asia/Taipei',month:'short',year:'numeric'}).toUpperCase()
// Analog dials: 240 degree sweep, zero at lower left, full scale is the stat cap.
// 014: photographed dials. Centres and the 0..max sweep are measured on gauge-faces.webp.
const dials=[235,690,1144.5,1599.5,2054.5],sweepAngle=124
// Only the red shaft is cut from gauge-needle.webp; the hub printed on each face covers its root.
const shaft='<clipPath id="shaft"><path d="M797 218H803L819 500L835 970H761L779 500Z"/></clipPath>'
function meters(d){
 return '<div class="meters">'+EN.skills.map((label,i)=>{
  const angle=sweepAngle*(2*Math.min(1,d.stats[i]/cfg.cap)-1),x=dials[i]
  return `<div class="${i===d.type?'top':''}"><svg viewBox="${x-220} 326 440 440" aria-hidden="true">${i?'':shaft}<clipPath id="dial${i}"><circle cx="${x}" cy="546" r="219"/></clipPath><image clip-path="url(#dial${i})" width="2288" height="1088" href="design/assets/gauge-faces.webp"/>${i===d.type?`<circle class="accent" cx="${x}" cy="546" r="226"/>`:''}<g class="needle" transform="rotate(${angle.toFixed(1)} ${x} 546)"><image clip-path="url(#shaft)" transform="translate(${x} 546) scale(.28 .155) translate(-800 -1190)" width="1600" height="1600" href="design/assets/gauge-needle.webp"/></g></svg><b>${fmt(d.stats[i])}</b><small>${label}</small></div>`
 }).join('')+'</div>'
}
function home(d){
 const rows=board(c,2),first=rows[0],me=rows.find(r=>r.me),claimed=c.claim===c.ends[0]
 const tool=(i,l,a)=>btn('<svg viewBox="0 0 24 24"><path d="'+toolsPath[i]+'"/></svg>'+l,a,'tool')
 const complete=!d.left||d.stats.every(n=>n>=limit(d))
 return `<div class="mast">
 ${btn('<span class="frame">'+portrait(c.trainer.avatar)+'</span><b>'+riderName()+'</b>','trainer','identity')}
 ${btn('<b>'+seasonEN()+'</b><em>SEASON</em><span>RANK <strong>'+rankText(rows)+'</strong> '+fmt(me.pt)+' PT</span>','ladder','season')}</div>
 <div class="hero pit">
 <button data-a="touch" aria-label="Pet your dog or swipe to swap" class="displayDog">${body(d)}</button>
 <div class="rails">${tool(0,'SWAP','swap')}</div>
 <div class="rails right">${tool(1,'RECRUIT','recruit')}${tool(2,'MODS','detail'+d.id)}</div></div>
 ${btn('<svg viewBox="0 0 24 24"><path d="M12 1L23 12L12 23L1 12ZM12 8V16M8 12H16"/></svg>INTERACT','tab1','interact')}
 <div class="plate"><b>${d.nickname?name(d):name(d).replace(/#.*/,'<em>$&</em>')}</b> ${stars(d)}<small>CLASS: ${EN.skills[d.type]}</small></div>
 <div class="info"><div class="condition">${btn('<small>MOOD</small><b>'+EN.moods[mood(d,c.ends[0])]+' <span>BOND '+d.bond+'</span></b>','tab1','bond')}<div><small>TRAINING</small><b>${complete?'Complete':fmt(d.left)+' left'}</b></div>${btn('<small>DAILY</small><b>'+(claimed?'Claimed':'Claim')+'</b>','claim','daily',claimed)}</div>
 ${meters(d)}</div>
 ${btn('<em>//</em> MONTHLY LEADER <b>'+(first.me?riderName():first.name)+'</b><span>'+fmt(first.pt)+' PT</span><i>›</i>','ladder','leading')}
 ${btn('TRAIN<svg viewBox="0 0 48 24"><path d="M2 2H9L17 12L9 22H2L10 12ZM17 2H24L32 12L24 22H17L25 12ZM32 2H39L47 12L39 22H32L40 12Z"/></svg>','tab3','train')}`
}
function swap(){
 receipt('Swap Dog','<div class="members">'+active(c).map(d=>btn(face(d)+stars(d)+'<strong>'+name(d)+'</strong>','display'+d.id,'member '+(c.id===d.id?'marked':''))).join('')+'</div>','CLOSE')
}
function showDog(id,dir=1){
 if(id===c.id)return
 choose(id);render()
 $('.displayDog').animate([{transform:'perspective(460px) translateX('+dir*55+'%) rotateY('+dir*56+'deg) scale(.64)',opacity:.3},{transform:'none',opacity:1}],{duration:440,easing:'ease-out'})
}
let drag,ignoreTap=false
main.addEventListener('pointerdown',e=>{
 const dog=e.target.closest('.displayDog')
 if(!dog)return
 drag={x:e.clientX,y:e.clientY,dog};ignoreTap=false
 dog.setPointerCapture(e.pointerId)
})
main.addEventListener('pointermove',e=>{
 if(!drag)return
 const x=Math.max(-120,Math.min(120,e.clientX-drag.x))
 drag.dog.style.transform='perspective(500px) translateX('+x*.6+'px) rotateY('+x*.35+'deg) scale('+(1-Math.abs(x)/550)+')'
})
main.addEventListener('pointercancel',()=>{if(drag)drag.dog.style.transform='';drag=null})
main.addEventListener('pointerup',e=>{
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.dog.style.transform='';drag=null
 if(Math.abs(dx)<35||Math.abs(dx)<Math.abs(dy))return
 ignoreTap=true
 const dir=dx<0?1:-1
 if(active(c).length===1)return note('You only have one active dog')
 showDog(displayAfterSwipe(c,dir),dir)
})
const replies=['牠興奮地刨了兩下地。','牠把下巴靠上你的手。','牠轉過頭，尾巴卻搖個不停。','牠試探地嗅了嗅，放鬆下來。','牠歪著頭，繞著你打轉。']
// 013: full-screen yard. The scene keeps running while the HUD and tray refresh around it.
let tray='',scene,sweep
const toolIcons={
 call:'M3 10V14H7L13 19V5L7 10ZM16 8Q19 12 16 16M19 5Q24 12 19 19',
 pet:'M7 12V5H9V11M9 10V3H11.5V11M11.5 10V4H14V11M14 11V6H16V15L13 21H8L4 14L5.5 12.5L7 14',
 food:'M5 6H19V19H5ZM5 9H19M5 16H19M8 6V4H16V6',
 disc:'M2 12L7 8H17L22 12L17 16H7ZM8 12H16',
 rest:'M4 5H12L4 14H12M14 11H20L14 19H20',
 tug:'M2 12H22M7 7L2 12L7 17M17 7L22 12L17 17M12 8V16',
 drills:'M4 20V4H18L14 9L18 14H4'}
const choices=(items)=>'<div class="picks">'+items.map(([label,act])=>btn(label,act,'cut')).join('')+'</div>'
function trayView(d){
 if(tray==='pet')return '<p>PET WHERE?</p>'+choices(spots.map((v,i)=>[v.toUpperCase(),'spot'+i]))
 if(tray==='drills')return '<p>DRILLS</p>'+choices(d.commands.map((n,i)=>[['SIT','WAIT','COME','SPOT'][i]+'<small>'+n+'%</small>','cmd'+i]))
 if(tray==='tug')return `<p>TUG! STOP IT IN THE GREEN</p><div class="meter"><i style="left:${tug.zone[0]}%;width:${tug.zone[1]-tug.zone[0]}%"></i><u></u></div>`+btn('PULL','pull','cut primary')
 if(d.event!==c.ends[0])return '<p>“'+voice[d.trait].ask+'”</p>'+choices([['RUN TOGETHER','yes'],['TAKE IT EASY','calm']])
 return ''
}
const vitals=d=>`<b>${name(d)}</b>${stars(d)}<div class="bondbar" role="img" aria-label="Bond ${d.bond} of 100"><i style="width:${d.bond}%"></i></div><small>BOND ${d.bond}</small>`
function toolbar(d){
 const tool=(key,label,count)=>btn(`<svg viewBox="0 0 24 24"><path d="${toolIcons[key]}"/></svg>${label}${count===undefined?'':'<em>'+count+'</em>'}`,key,tray===key?'on':'')
 return tool('call','CALL')+tool('pet','PET')+tool('food','FEED',c.food)+tool('disc','FRISBEE',c.disc)+tool('tug','TUG')+tool('rest','REST')+tool('drills','DRILLS')
}
function yard(d){
 return `<div class="yardstage"><button class="field" data-a="ground" aria-label="Tap the yard to call your dog"></button>
 <div class="vitals">${vitals(d)}</div><div class="found" role="status"></div>
 <div class="tray">${trayView(d)}</div><div class="toolbar">${toolbar(d)}</div></div>`
}
function refreshYard(d){
 save();header()
 $('.vitals').innerHTML=vitals(d);$('.toolbar').innerHTML=toolbar(d)
 $('.tray').innerHTML=trayView(d);startSweep()
}
function openTray(key,d){
 if(tray==='tug')scene.play('idle',async()=>{})
 tray=tray===key?'':key;refreshYard(d)
}
function startTug(d){
 tray='tug';refreshYard(d)
 scene.play('tug',scripts.tug);scene.say(voice[d.trait].hold)
}
function startSweep(){
 const marker=$('.meter u')
 sweep=marker?.animate([{left:'0%'},{left:'100%'}],{duration:tug.sweep,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})
}
function announce(items){
 const box=$('.found')
 box.innerHTML=items.map(n=>'<div><small>'+(n.secret?'PREFERENCE FOUND':'NEW BOND NOTE')+'</small>'+n.text+'</div>').join('')
 box.getAnimations().forEach(a=>a.cancel())
 if(items.length)box.animate([{opacity:0,transform:'translateX(-12px)'},{offset:.06,opacity:1,transform:'none'},{offset:.9,opacity:1},{opacity:0}],{duration:4600,fill:'both'})
}
const restNear=[50,0,50,80,20]
function interact(a,i,d,point){
 const say=voice[d.trait],level=tier(d),k=d.bond/100,response=reaction(d),log=d.log
 const known=new Set(notes(d).filter(n=>n.open).map(n=>n.id)),old=d.bond
 let gain=1,line,motion=a,script,next=''
 if(a==='call'){
  if(response.kind==='distracted'){motion='ignored';line=say.ignored;script=scripts.ignored}
  else{log.calls++;line=say.call[level];script=o=>{if(point)o.pin(...point);return scripts.call[d.trait](o,point??[.5,.72],k,response.ms)}}
 }else if(a==='disc'||a==='food'){
  if(!c[a])return note(a==='disc'?'No frisbees left':'No food left')
  c[a]--;gain=a==='food'?20:10
  if(likes(d).item===a)log.item=true
  if(a==='food'){log.foods++;line=say.food;script=scripts.food}
  else{
   log.discs++;line=say.disc[level]
   // A dog that clamps down on the disc turns the fetch into a tug.
   const held=holds(d)
   script=async o=>{await scripts.disc[d.trait](o,k);if(held){await o.wait(500);startTug(d)}else o.dropAt()}
  }
 }else if(a==='spot'){
  const feel=touch(d,i)
  motion=feel;line=say[feel];script=scripts[feel];next='pet'
  if(feel!=='neutral')log[feel]=true
  // Bond from petting stays once a day. Every spot can still be tried.
  gain=d.pet===c.ends[0]?0:feel==='liked'?20:10
  d.pet=c.ends[0]
 }else if(a==='yes'){d.event=c.ends[0];line="Let's go!";motion='run';script=scripts.run}
 else if(a==='rest'||a==='calm'){
  if(a==='calm')d.event=c.ends[0]
  log.rests++
  const near=d.bond>=restNear[d.trait];motion='rest'
  line=near?say.near:say.far;script=o=>scripts.rest(o,near)
 }else if(a==='cmd'){
  const ok=pick(100)<d.commands[i]+20
  d.commands[i]=Math.min(100,d.commands[i]+10)
  motion=ok?'drill':'failed';line=ok?'Got it.':'What was that? Show me again.';script=ok?scripts.drills[i]:scripts.failed;next='drills'
 }else if(a==='pull'){
  const at=parseFloat(getComputedStyle($('.meter u')).left)/$('.meter').clientWidth*100,won=tugHit(at)
  log.tugs++;gain=won?tug.win:tug.lose;motion=won?'won':'lost'
  line=won?say.won:say.lost;script=scripts[motion]
 }else return
 tray=next
 d.lastContact=c.ends[0]
 d.bond=Math.min(100,d.bond+gain)
 refreshYard(d)
 scene.play(motion,script)
 scene.say(line+(d.bond>old?'\n+'+(d.bond-old)+' BOND':''))
 announce(notes(d).filter(n=>n.open&&!known.has(n.id)))
}
const filters={star:0,sort:0,type:-1,ice:false}
function menu(id,label,options,selected){
 return '<select id="'+id+'" aria-label="'+label+'">'+options.map((v,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+v+'</option>').join('')+'</select>'
}
function team(){
 const count=active(c).length, dogs=roster(c,filters)
 const cards=dogs.map(p=>{
  const badges=[c.id===p.id?'展':'',racer(c)===p?'賽':''].join('')
  const status=p.ice?'冰凍':badges?' · '+(c.id===p.id?'展示犬 ':'')+(racer(c)===p?'出賽犬':''):''
  const value=fmt(total(p))
  return `<button data-a="detail${p.id}" class="member unit type${p.type} ${p.ice?'frozen':''}"
    aria-label="${name(p)}，${p.stars} 星，戰力 ${value}，${skills[p.type]}${status}">
    ${face(p)}${stars(p)}
    ${badges?'<i>'+badges+'</i>':''}
    <strong>${name(p)}</strong><small><b>${value}</b><span>${skills[p.type]}</span></small>
   </button>`
 }).join('')
 return '<div class="squad"><section class="power">'+
 '<div class="crest">'+face(c.dogs.find(p=>p.id===c.id))+'</div>'+
 '<div>犬隊總戰力<b>'+fmt(power(c))+'</b></div>'+
 '<div class="capacity">'+count+' / '+cfg.roster+' 現役<small>現役戰力前五名合計</small></div></section>'+
 '<div class="actions lineup">'+btn('現役　'+count,'list0',filters.ice?'':'on')+btn('冰凍　'+(c.dogs.length-count),'list1',filters.ice?'on':'')+'</div>'+
 '<div class="pickers"><label>篩選　型別'+menu('filter','型別',['全部型別',...skills],filters.type+1)+'</label>'+
 '<label>星等'+menu('star','星等',['全部星等','1 星','2 星','3 星','4 星','5 星'],filters.star)+'</label>'+
 '<label>排序'+menu('sort','排序',['本月積分 ↓','星等 ↓','戰力 ↓'],filters.sort)+'</label></div>'+
 (filters.ice&&count>=cfg.roster?'<p class="gold">現役已滿，請先冰凍其他犬再解凍。</p>':'')+
 (cards?'<div class="members">'+cards+'</div>':'<p>目前沒有符合條件的犬隻。</p>')+'</div>'
}
let detailId,returnPage=0,drawType=0,batch=[],reveal=0,mode='single',short=false
const intro=['起跑線上見，這次我要贏！','你去哪裡，我就跟到哪裡。','先說好，我只跑給你看。','陪著我，我就敢跑了。','那扇門後面，是賽道嗎？']
const stars=d=>'<b class="gold">'+'★'.repeat(d.stars)+'</b>'
function bondNotes(d){
 const list=notes(d),open=list.filter(n=>n.open).length
 return title('BOND NOTES',open+' / '+list.length)+'<ol class="notes">'+list.map(n=>
  '<li class="'+(n.open?'':'locked')+(n.secret?' secret':'')+'">'+(n.open?n.text:'???')+'</li>').join('')+'</ol>'
}
function detail(){
 const d=c.dogs.find(p=>p.id===detailId),count=active(c).length
 const locked=d.ice?count>=cfg.roster:count===1
 const warning=locked?(d.ice?'Active roster is full. Freeze another dog first.':'Keep at least one active dog.'):''
 const parts=['Engine','Power Cell','Suspension','Hydraulics','Chip']
 const show=c.id===d.id,ready=racer(c)===d
 return '<div class="dossierPage">'+row(btn('‹ BACK','close','cut'),'<b>'+name(d)+'</b>'+stars(d))+
 '<form id="rename"><input aria-label="Dog name" placeholder="Leave empty for the default name" value="'+escapeName(d.nickname||'')+'"><button type="submit" class="cut">RENAME</button></form>'+
 '<section class="spec dossier">'+face(d)+
 row('<b>CLASS: '+EN.skills[d.type].toUpperCase()+' / BOND '+d.bond+'</b>','<b class="gold">TOTAL '+fmt(total(d))+'</b>')+
 gauge(d,EN.skills)+'<p>Training +'+cfg.growth[d.stars-1]+'% / Stat cap '+fmt(limit(d))+'</p>'+
 '<small>This month '+fmt(d.pts[2])+' PT | '+d.runs+' races | '+d.wins+' wins'+(d.legacyRuns?' (since 005)':'')+'</small></section>'+
 '<div class="actions">'+btn(show?'ON DISPLAY':'SET DISPLAY','select'+d.id,'cut '+(show?'on':''),show||d.ice)+
 btn(ready?'RACING':'SET RACER','ready'+d.id,'cut '+(ready?'on':''),ready||d.ice)+'</div>'+
 '<div class="actions">'+btn('TRAIN','visit3','cut',d.ice)+btn('INTERACT','visit1','cut',d.ice)+
 btn(d.ice?'UNFREEZE':'FREEZE','ice'+d.id,'cut',locked)+'</div>'+
 (warning?'<small class="gold">'+warning+'</small>':'')+
 bondNotes(d)+
 title('MODS',d.ice?'Frozen. Unfreeze first.':fmt(c.n)+' NEON')+
 '<section class="parts upgrades">'+d.levels.map((v,i)=>{
 const fee=v*cfg.partPrice,value=d.stats[i],gain=Math.min(cfg.partGain,cfg.cap-value)
 const reason=v>=cfg.maxLevel?'MAX LEVEL':!gain?'STAT MAXED':d.ice?'FROZEN':fee>c.n?'LOW NEON':''
 const comparison=v>=cfg.maxLevel||!gain?fmt(value):fmt(value)+' → '+fmt(value+gain)+' (+'+gain+')'
 return row('<div>'+parts[i]+' Lv.'+v+'<small>'+EN.skills[i]+' '+comparison+'</small></div>',
 btn((v<cfg.maxLevel&&gain?fee+' NEON':'')+(reason?'<small>'+reason+'</small>':''),'mod'+i,'cut',!!reason))
 }).join('')+'</section></div>'
}
function cost(key,value){
 return payment[key]?fmt(value)+' '+goods[payment[key]]:'US$'+value.toFixed(2)
}
// Crop the item artwork only. All quantities, bonuses and prices come from cfg.
function currencyArt(key,i){
 const neon=key==='n'
 const [file,w,h]=neon?['neon-energy-cells',2288,1088]:['gold-coins',2048,1152]
 const left=neon?[31,377,732,1091,1456,1841]:[36,353,659,971,1301,1674]
 const right=neon?[352,711,1069,1433,1821,2262]:[332,638,951,1283,1653,2012]
 // The last two gold piles rise above the letter badges. Exclude just the badge corner.
 const tall=!neon&&i>=4
 const top=neon?350:tall?640:704
 const height=(neon?739:999)-top
 return `<svg class="loot" viewBox="0 0 ${right[i]-left[i]} ${height}" aria-hidden="true">
 <svg width="${right[i]-left[i]}" height="${height}" overflow="hidden" viewBox="${left[i]} ${top} ${right[i]-left[i]} ${height}">
 ${tall?`<clipPath id="pile${i}"><path d="M${left[i]} 704h60v-64h300v359h-360Z"/></clipPath>`:''}
 <image width="${w}" height="${h}" href="design/${file}.webp" ${tall?`clip-path="url(#pile${i})"`:''}/></svg></svg>`
}
// 012: one sheet holds single, stack and crate art for each supply. Every tile shares one scale,
// so a crate reads as more than a single item. Neighbouring crates overlap, hence the slanted seams.
const supplyRows={food:0,disc:1,stock:2}
const seams=[
 [[1060,0],[1792,0]],
 [[1060,420],[1300,440],[1400,468],[1500,497],[1792,497]],
 [[1060,850],[1200,870],[1300,890],[1400,926],[1500,960],[1792,960]],
 [[1060,1344],[1792,1344]]]
const flat=[0,485,885,1344]
function supplyArt(key,i){
 const row=supplyRows[key],x=[273,774,1402][i]
 const y=[[290,245,245],[706,690,708],[1108,1108,1130]][row][i]
 const shape=i===2?[...seams[row],...seams[row+1].toReversed()]:
  [[i?520:0,flat[row]],[i?1060:520,flat[row]],[i?1060:520,flat[row+1]],[i?520:0,flat[row+1]]]
 return `<svg class="loot" viewBox="${x-350} ${y-245} 700 490" aria-hidden="true">
 <clipPath id="cut-${key}${i}"><path d="M${shape.map(v=>v.join(' ')).join('L')}Z"/></clipPath>
 <image clip-path="url(#cut-${key}${i})" width="1792" height="1344" href="design/assets/supplies-qty.webp"/></svg>`
}
function packs(key){
 const currency=payment[key],items=cfg.packs[key],supply=currency==='g'
 const tiles=items.map(([amount,price,tag],i)=>{
  const disabled=currency&&c[currency]<price
  const badge=supply?fmt(Math.round(price/amount))+' G EACH':tag||'BASIC'
  return btn('<small>'+badge+'</small>'+(supply?supplyArt(key,i):currencyArt(key,i))+
   '<b>'+(supply?'×':'')+fmt(amount)+' <em>'+goods[key]+'</em></b><span>'+cost(key,price)+'</span>',
   key+i,/POPULAR|BEST/.test(badge)?'featured':'',disabled)
 }).join('')
 return '<div class="tiers '+(supply?'supply ':'')+key+'">'+tiles+'</div>'
}
// One hint per currency, shown when any pack priced in it is out of reach.
function hint(currency,keys){
 const short=keys.some(key=>cfg.packs[key].some(([,price])=>price>c[currency]))
 return short?btn('NOT ENOUGH '+goods[currency]+'? GET MORE ↑',currency==='g'?'togold':'toneon','hint'):''
}
function shop(){
 const supplies=['food','disc','stock']
 return '<div class="depot"><div id="neon">'+title('NEON PACKS','Simulated · No real charge')+packs('n')+'</div>'+
 '<div id="gold">'+title('GOLD EXCHANGE','Trade NEON for G')+packs('g')+hint('n',['g'])+'</div>'+
 '<div id="supplies">'+title('SUPPLIES','Pay with G · Instant delivery')+supplies.map(key=>
 '<h3>'+goods[key]+'<span>OWNED <b id="own-'+key+'">'+fmt(c[key])+'</b></span></h3>'+packs(key)).join('')+hint('g',supplies)+'</div>'+
 row('<small>Looking for a new dog?</small>',btn('RECRUIT ›','recruit','scout'))+'</div>'
}
function drawPage(){
 const {prices,rates,pity,pityMin,batchMin}=cfg
 const progress=c.draws%pity
 return row(btn('‹ 返回','close'),'<b>招募新犬</b>')+
 (short?btn('NEON 不足　前往商店補給 →','tab4','wide primary'):'')+
 `<section class="recruit"><small>MEMPHIS　/　SCOUT 07</small><h1>尋找下一位搭檔</h1>
 ${hound(dog(0,drawType,62419+drawType*833,5))}
 <small>五星外觀示意 · 星等固定，無法升星</small></section>
 <section>${row('<b>累計保底</b>','<span>'+progress+' / '+pity+'</span>')}
 <progress value="${progress}" max="${pity}"></progress>
 <small>再抽 ${pity-progress} 次必得 ${pityMin}★ 以上 · 提前抽中不重置</small></section>
 <div class="actions">${btn('隨機單抽<br>'+prices.single+' NEON','draw','primary')}${btn('十連抽<br>'+prices.ten+' NEON','ten','primary')}</div>
 <small>十連至少一隻 ${batchMin}★ 以上，現役額滿時自動凍結。</small>
 <div class="actions"><select id="kind" aria-label="指定型別">${types.map((v,i)=>'<option value="'+i+'" '+(i===drawType?'selected':'')+'>'+v+' · '+skills[i]+'</option>').join('')}</select>
 ${btn('指定型別　'+prices.target+' N','target','gold')}</div>
 ${title('招募機率','測試值 · 每抽均計入保底')}
 <section class="rates">${rates.map((r,i)=>'<div>'+(i+1)+'★<b>'+r+'%</b></div>').join('')}</section>
 <small>隨機與十連各型 ${100/types.length}%。指定型別必得該型，星等機率相同。保底只在符合星等中按原權重抽取，十連未達標時由最後一抽補足。</small>`
}
function received(){
 const d=batch[reveal]
 return title('新犬登場',batch.length+' 隻已存入犬隊')+
 '<section class="recruit reveal">'+stars(d)+'<h1>'+name(d)+'</h1>'+hound(d)+
 '<b>'+skills[d.type]+'型'+(d.ice?' · 凍結中':'')+'</b><p>「'+intro[d.trait]+'」</p>'+gauge(d)+'</section>'+
 (batch.length>1?'<div class="batch">'+batch.map((p,i)=>btn(name(p)+'<br>'+p.stars+'★','view'+i,i===reveal?'on':'')).join('')+'</div>':'')+
 '<div class="actions">'+btn('加入犬隊','tab2','primary')+btn('再抽一次 · '+cfg.prices[mode]+' N','repeat')+'</div>'+btn('返回招募頁','recruit','wide')
}
const symbols=['ϟ','♥','➤','✹','◎','★']
function receipt(title,content,done='確認'){
 const dialog=document.createElement('dialog')
 dialog.className='receipt'
 dialog.setAttribute('aria-label',title)
 dialog.innerHTML='<small>STEEL RACERS　 /　 07</small><h2>'+title+'</h2>'+content+btn(done,'confirm','primary wide')
 document.body.append(dialog)
 dialog.addEventListener('close',()=>dialog.remove(),{once:true})
 dialog.showModal()
}
// 012 flight timing in ms: gather at the centre, hold, then leave one by one.
const flight={gather:260,spread:20,hold:300,gap:130,travel:620,size:46}
const swarm={n:[6,7,8,8,9,10],g:[6,7,8,8,9,10],food:[1,5,8],disc:[1,5,8],stock:[1,5,8]}
// Single items cut from the existing sheets: [file, sheet width, height, crop, outline].
const flyers={
 n:['neon-energy-cells',2288,1088,'133 462 124 238','M150 466H240L254 500V660L240 694H150L136 660V500Z'],
 g:['gold-coins',2048,1152,'128 832 98 98','M136 880A40 41 0 1 1 218 880A40 41 0 1 1 136 880Z'],
 food:['assets/supplies-qty',1792,1344,'122 140 302 304','M132 185Q273 108 415 185V395Q273 480 132 395Z'],
 disc:['assets/supplies-qty',1792,1344,'58 580 420 245','M63 700A205 112 0 0 1 473 700A205 118 0 0 1 63 700Z'],
 stock:['assets/supplies-qty',1792,1344,'168 912 184 396','M205 922H312L316 980L349 1030V1290L320 1304H200L173 1290V1030L204 980Z']}
function flyer(key){
 const [file,w,h,box,outline]=flyers[key]
 return `<svg viewBox="${box}"><clipPath id="flyer-${key}"><path d="${outline}"/></clipPath><image clip-path="url(#flyer-${key})" width="${w}" height="${h}" href="design/${file}.webp"/></svg>`
}
async function fly(key,index,before){
 const amount=cfg.packs[key][index][0],count=swarm[key][index],{gather,spread,hold,gap,travel,size}=flight
 const middle=r=>[r.left+r.width/2-size/2,r.top+r.height/2-size/2]
 const header=$(key==='n'?'header .mint':'header .gold')
 const total=payment[key]==='g'?$('#own-'+key):header
 const write=v=>total.textContent=total===header?(key==='g'?'◈ ':'◆ ')+fmt(v)+(key==='g'?' G':' N'):fmt(v)
 const [fromX,fromY]=middle($('[data-a='+key+index+']').getBoundingClientRect()),[toX,toY]=middle(header.getBoundingClientRect())
 const layer=document.createElement('div')
 layer.className='flight';layer.setAttribute('aria-hidden','true')
 layer.innerHTML=('<i><u>'+flyer(key)+'</u></i>').repeat(count)
 write(before);document.body.append(layer)
 await Promise.all([...layer.children].map(async(item,i)=>{
  // Sunflower spacing keeps the cluster tight without stacking items exactly.
  const angle=i*2.4,radius=count>1?21*Math.sqrt(i+.4):0,inner=item.firstChild
  const x=innerWidth/2-size/2+radius*Math.cos(angle),y=innerHeight*.45-size/2+radius*Math.sin(angle)
  item.style.zIndex=count-i
  const start={duration:gather,delay:i*spread,easing:'ease-out',fill:'both'}
  item.animate([{transform:`translateX(${fromX}px)`},{transform:`translateX(${x}px)`}],start)
  inner.animate([{transform:`translateY(${fromY}px) scale(.4)`,opacity:0},{transform:`translateY(${y}px) scale(1)`,opacity:1}],start)
  // Both axes decelerate. The vertical one does so harder, which bends the path into a soft arc.
  const leave={duration:travel,delay:gather+(count-1)*spread+hold+i*gap,fill:'forwards'}
  item.animate([{transform:`translateX(${x}px)`},{transform:`translateX(${toX}px)`}],{...leave,easing:'cubic-bezier(.3,.55,.35,1)'})
  await inner.animate([{transform:`translateY(${y}px) scale(1)`},{transform:`translateY(${toY}px) scale(.3)`}],{...leave,easing:'cubic-bezier(.12,.6,.3,1)'}).finished
  item.remove()
  write(before+Math.round(amount*(i+1)/count))
  header.animate([{filter:'brightness(1.5)'},{filter:'none'}],160)
 }))
 layer.remove()
}
async function purchased(key,index,before){
 const [amount,price]=cfg.packs[key][index]
 const label=goods[key]
 render()
 busy=true
 try{await fly(key,index,before)}finally{busy=false}
 receipt('PURCHASE COMPLETE','<strong>+'+fmt(amount)+' '+label+'</strong>'+
  row('Cost','<b>'+cost(key,price)+'</b>')+
  row(payment[key]?goods[payment[key]]+' left':'Payment','<b>'+(payment[key]?fmt(c[payment[key]]):'Simulated, not charged')+'</b>')+
  row(label+' owned','<b>'+fmt(c[key])+'</b>'),'CONFIRM')
}
const tile=i=>'<b class="s'+i+'">'+symbols[i]+'</b>'
const initial=Array.from({length:20},(_,i)=>i%6)
function column(cells,i){return cells.filter((_,j)=>j%5===i)}
function reels(){
 return Array.from({length:5},(_,i)=>'<div class="window">'+column(lastSpin?.cells||initial,i).map(tile).join('')+'</div>').join('')
}
async function animateReels(next){
 const prev=lastSpin?.cells||initial
 const windows=[...document.querySelectorAll('#reels .window')]
 const animations=windows.map((win,i)=>{
  const end=column(next,i),rows=end.length,steps=18+2*i
  const filler=Array.from({length:steps-rows},()=>pick(5))
  const strip=document.createElement('div')
  strip.innerHTML=[i,...end,...filler,...column(prev,i),i].map(tile).join('')
  win.replaceChildren(strip)
  const pitch=strip.children[1].offsetTop-strip.children[0].offsetTop
  win.style.height=(pitch*rows-4)+'px'
  const duration=2500+i*200
  const at=(step,time,easing)=>({transform:'translateY('+((step-steps-1)*pitch)+'px)',offset:time/duration,easing})
  const motion=strip.animate([
   at(0,0,'cubic-bezier(.5,0,.8,.6)'),
   at(1.5,380,'linear'),
   at(steps-2,duration-590,'cubic-bezier(.2,.4,.54,1)'),
   at(steps+.12,duration-130,'ease-out'),at(steps,duration,'linear')
  ],{duration,fill:'both'})
  motion.playbackRate=fast?2:1
  motion.finished.then(()=>{
   win.innerHTML=end.map(tile).join('')
   win.style.height=''
   win.animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],220)
  })
  return motion
 })
 const skip=setInterval(()=>{if(stop)for(const a of animations)if(a.playState==='running')a.playbackRate=10},40)
 await Promise.all(animations.map(a=>a.finished))
 clearInterval(skip)
}
function training(d){
 return title('動力訓練','POWER SPIN')+profile(d)+'<section class="gym">'+body(d,'moving')+gauge(d)+'</section>'+
 '<div class="actions">'+btn('BOOST '+c.stock,'boost',boost?'on':'')+btn('SPIN · '+fmt(bet*1000)+' G','spin','primary')+btn('自動 ×10','auto')+'</div>'+
 '<div id="reels">'+reels()+'</div><p id="gain">'+(lastSpin?growth():skills.map((s,i)=>symbols[i]+s).join('　'))+'</p>'+
 row('<p>★ '+d.fg+' / 10　送 10 轉</p>','<small>剩餘 '+d.left+' 次</small>')+
 '<div class="actions"><select id="target">'+['均衡',...skills].map((v,i)=>'<option '+(i-1===target?'selected':'')+'>'+v+'</option>').join('')+'</select><select id="bet">'+[1,10,20,50,100,200].map(v=>'<option '+(v===bet?'selected':'')+' value="'+v+'">BET '+v+'</option>').join('')+'</select>'+btn(fast?'2×':'1×','speed')+'</div>'
}
function growth(){
 return (lastSpin.free?'免費局　':'')+lastSpin.gains.map((v,i)=>v?skills[i]+' +'+v:'').filter(Boolean).join(' ') 
}
async function train(d,count){
 if(c.g<bet*1000*count||d.left<count)return note('額度或 G 不足')
 if(d.stats.every(v=>v>=limit(d)))return note('能力已滿')
 busy=true;stop=false
 const stockBefore=c.stock,hits=Array(6).fill(0),gains=skills.map(()=>0)
 let completed=0,freeCount=0
 while(count--&&!stop){
  const first=spin(c,d,bet,target,boost)
  if(!first)break
  completed++
  const batch=[first]
  for(let n=first.extra;n>0;n--){
   const x=spin(c,d,bet,target,false,true);batch.push(x);n+=x.extra
  }
  save()
  if(!c.stock)boost=false
  $('[data-a=spin]').textContent='STOP'
  main.querySelectorAll('select,button:not([data-a=spin])').forEach(el=>el.disabled=true)
  for(const x of batch){
   if(x.free)freeCount++
   x.cells.forEach(i=>hits[i]++)
   x.gains.forEach((v,i)=>gains[i]+=v)
   if(!stop)await animateReels(x.cells)
   lastSpin=x
   render()
   $('[data-a=spin]').textContent='STOP'
   main.querySelectorAll('select,button:not([data-a=spin])').forEach(el=>el.disabled=true)
   if(!stop)await wait(fast?120:260)
  }
 }
 busy=false
 render()
 receipt('訓練成果','<strong>總能力 +'+fmt(gains.reduce((a,b)=>a+b,0))+'</strong>'+
  skills.map((skill,i)=>row('<b class="s'+i+'">'+symbols[i]+'　'+skill+'</b>','<span>'+hits[i]+' 命中</span><b>+'+fmt(gains[i])+'</b>')).join('')+
  row('★ '+hits[5]+' 顆','<b>免費 '+freeCount+' 轉</b>')+
  '<p>'+(skills[target]||'均衡')+' · BET '+bet+' · '+completed+' 次訓練</p>'+
  '<p>消耗 '+fmt(completed*bet*1000)+' G　／　BOOST × '+(stockBefore-c.stock)+'</p>')
}
// Match opponents from the same performance tier without changing V4 score coefficients.
function rivals(){
 const d=runner()
 const power=d.stats.reduce((sum,v,j)=>sum+v*venue().weights[j]/100,0)
 const tier=Math.min(4,Math.floor(power/2000))
 return [0,1,2].map(j=>{
  const rival=dog(31+j+3*tier,(track+j+tier)%5,(track+3)*(j+17+tier)*7121)
  rival.stars=rival.stage=tier+1
  return rival
 })
}
function eventPage(){
 const t=venue(),w=t.weights
 return row('<h2 style="color:'+city.theme+'">比賽區</h2>',cityPicker())+
 '<div class="actions">'+periods.map((v,i)=>btn(v+'<time></time>','event'+i,period===i?'on':'')).join('')+'</div>'+
 '<small>'+['逐場領 G','週末雙倍 · 前十 10 N，11–100 名 3 N','所有參賽犬總和 · 冠軍 300 N ＋ 300,000 G'][period]+' ｜ 同步計三榜</small>'+
 title('選擇場地',city.name.toUpperCase())+
 '<div class="venues">'+city.venues.map((v,i)=>btn(`<div style="--road:${v.theme}"><b>${v.meters} m</b><br>${v.name}<small>${v.surface} · ${v.weather}<br>彎道 ${v.curve}%</small></div>`,'track'+i,i===track?'on':'')).join('')+'</div>'+
 '<p>推薦 '+skills[w.indexOf(Math.max(...w))]+'型　<small>'+w.map((v,i)=>skills[i]+v+'%').join('　')+'</small></p>'+
 title('選擇出賽犬','不影響主頁展示')+
 '<select aria-label="出賽犬" id="choose">'+active(c).map(p=>'<option value="'+p.id+'" '+(p===runner()?'selected':'')+'>'+name(p)+' · '+skills[p.type]+' · M'+p.stage+'</option>').join('')+'</select>'+
 '<div class="opponents">'+rivals().map(p=>'<div>'+hound(p)+name(p)+'<small>M'+p.stage+' · '+skills[p.type]+'型</small></div>').join('')+'</div>'+
 btn('報名開跑　'+t.meters+'m · '+fmt(t.fee)+' G','go','wide primary')+
 (c.last?btn('最近賽果 →','result','wide'):'')+leaders()+
 title('歷史結算','最近 30 筆')+c.history.map(r=>'<p>'+periods[r.k]+' '+(r.rank<=100?'#'+r.rank:'—')+'　+'+r.g+' G　+'+r.n+' N</p>').join('')
}
function casino(){
 const {name,accent,felt}=city.casino
 const roll=c.roll
 return row('<h2>Casino</h2>',cityPicker())+
 `<section class="casino" style="--light:${accent};--felt:${felt}">
 <small>♦　${city.name.toUpperCase()}　♦</small>
 <h1>${name}</h1><div class="machine">${(roll?.symbols||[0,3,4]).map(i=>'<b>'+['7','♠','♣','♦','★'][i]+'</b>').join('')}</div>
 <strong>${roll?'＋ '+fmt(roll.g)+' G':'金幣拉霸'}</strong>
 ${btn('免費轉動','roll','wide primary')}
 <p>只賺 G，不增加賽犬能力</p></section>
 ${title('獎金表','試玩假設 · 待確認')}
 <section class="payout">${['三個相同','兩個相同','全部不同'].map((s,i)=>row(s,'<b>'+[1500,500,100][i]+' G</b>')).join('')}</section>
 <small>五種符號等機率，免費不限次。金幣可用於訓練與報名，無現金兌換。</small>`
}
async function roll(){
 busy=true
 const result=casinoRoll(c)
 save()
 $('.machine').classList.add('spinning')
 await wait(850)
 busy=false;render();note('獲得 '+fmt(result.g)+' G')
}
async function run(d){
 const t=venue(),r=race(c,d,t,calendar(),Math.random,rivals())
 if(!r)return note('報名費不足，請前往商店')
 r.city=city.id;save();busy=true;header();scrollTo(0,0)
 main.innerHTML=title(t.name,t.meters+' M')+'<div class="road">'+[d,...rivals()].map((p,i)=>'<div><small>'+(i?'CPU '+i:'YOU')+'　'+name(p)+'</small>'+hound(p,'moving')+'</div>').join('')+'</div>'
 $('.road').style.setProperty('--road',t.theme)
 const duration=Math.min(14000,4500+1600*t.difficulty)
 const order=[0,1,2,3].sort((a,b)=>r.scores[b]-r.scores[a])
 const runners=[...document.querySelectorAll('.road svg')]
 const focus=d.commands.reduce((a,b)=>a+b,0)/300
 const start=performance.now()
 await new Promise(resolve=>{
  function frame(now){
   const t=Math.min(1,(now-start)/duration)
   runners.forEach((el,i)=>{
    // Learned focus affects the opening stride only. Final order follows the score.
    const launch=i===0?focus*.035*Math.sin(Math.PI*Math.min(1,t/.35)):0
    let progress=t<.7?launch+t*1.12+.045*Math.sin(t*14+i*2)*Math.sin(t/.7*Math.PI):
     .784+(t-.7)*(.93-.085*order.indexOf(i))
    if(i===0&&r.burst){
     const late=cfg.late
     progress-=.13*(t<late?t/late:Math.max(0,1-(t-late)/.15))
     if(t>=late&&!el.classList.contains('burst')){
      el.classList.add('burst')
      note('逆襲時刻！　再追一個！')
     }
    }
    el.style.left=progress*74+'%'
   })
   if(t<1)requestAnimationFrame(frame)
   else resolve()
  }
  requestAnimationFrame(frame)
 })
 busy=false;page=6;render()
}
function result(){
 const r=c.last,d=c.dogs.find(x=>x.id===r.id)
 return title('比賽結算','FINISH　/　'+(r.venue?.meters??tracks[r.i][1])+' M')+
 '<section class="finish"><small>'+(r.venue?.name??tracks[r.i][0])+'</small><strong>#'+r.rank+'</strong>'+hound(d)+profile(d)+(r.states?'<b class="gold">'+r.states[0].label+' ×'+r.states[0].factor.toFixed(2)+'</b>':'')+'<p>'+(r.burst?'逆襲時刻！「還沒結束！」':replies[d.trait])+'</p></section>'+
 '<section>'+row('獎金','<b>+'+fmt(r.prize)+' G</b>')+row('報名費','−'+fmt(r.fee)+' G')+row('日賽 ／ 週賽 ／ 月賽','<b>+'+r.pt+' / +'+r.weekly+' / +'+r.pt+' PT</b>')+row('目前'+periods[period]+'排名',rankText(board(c,period)))+'</section><div class="actions">'+btn('查看榜單','rank')+btn('再跑一場','again','primary')+'</div>'
}
function render(){
 settle(c);save();header()
 const selected=[0,0,2,visit?2:0,4,5,5,5,8,2,0,0,0,0][page]
 $('nav').hidden=page===10||page===11
 $('nav').innerHTML=[4,2,0,5,8].map(i=>btn(icon(i)+tabs[i],'tab'+i)).join('')
 $('nav [data-a=tab'+selected+']').setAttribute('aria-current','page')
 main.innerHTML=[home,yard,team,training,shop,eventPage,result,()=>btn('‹ 返回','back')+leaders(true),casino,detail,drawPage,received,trainer,ranking][page](current())
 document.body.dataset.base=c.homeBase
 document.body.classList.toggle('hard',[1,4,9].includes(page))
 if(page===1){
  scene=stage($('.field'),body(current()),flyer('disc'),flyer('food'))
  startSweep()
 }
 tick()
}
function tick(){
 const cal=calendar()
 if(cal.ends[0]>c.ends[0]&&!busy)return render()
 document.querySelectorAll('time').forEach((el,i)=>{
  const t=Math.floor(cal.left[i]/1000)
  el.textContent=(t>=86400?Math.floor(t/86400)+'天 ':'')+[Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 })
}
function choose(id){
 c.id=id;boost=false;lastSpin=null
}
document.onchange=e=>{
 if(busy||e.target.tagName!=='SELECT')return
 if(e.target.id==='star')filters.star=+e.target.value
 if(e.target.id==='filter')filters.type=+e.target.value-1
 if(e.target.id==='sort')filters.sort=+e.target.value
 if(e.target.id==='kind')drawType=+e.target.value
 if(e.target.id==='choose')entrant=+e.target.value
 if(e.target.id==='city'){
  city=cities.find(x=>x.id===e.target.value)
  c.city=city.id;track=0
 }
 if(e.target.id==='target')target=e.target.selectedIndex-1
 if(e.target.id==='bet')bet=+e.target.value
 render()
}
let previous=0
document.onsubmit=e=>{
 if(e.target.id==='trainerName'){
  e.preventDefault()
  const value=e.target.querySelector('input').value.trim()
  if(!value)return note('請輸入名字')
  c.trainer.name=value;render();note('訓狗師名字已儲存');return
 }
 if(e.target.id!=='rename')return
 e.preventDefault()
 const dog=c.dogs.find(p=>p.id===detailId)
 dog.nickname=e.target.querySelector('input').value.trim()
 render()
 note('Name saved')
}
document.onclick=e=>{
 const button=e.target.closest('button')
 if(!button?.dataset.a)return
 if(button.dataset.a==='confirm')return button.closest('dialog').close()
 const [,a,num]=button.dataset.a.match(/^([a-z]+)(\d*)$/),i=+num
 if(busy){if(a==='spin'||a==='auto')stop=true;return}
 settle(c)
 const d=current(),p=c.dogs.find(x=>x.id===i),old=page
 switch(a){
 case 'ladder':previous=page;period=2;distance=-1;page=13;break
 case 'monthly':distance=-1;break
 case 'courses':distance=0;break
 case 'course':distance=i;break
 case 'coursego':track=distance;entrant=racer(c).id;page=5;break
 case 'trainer':page=12;break
 case 'avatar':c.trainer.avatar=i;break
 case 'touch':
  if(ignoreTap){ignoreTap=false;return}
  d.lastContact=c.ends[0]
  render()
  $('.displayDog .dog').animate([{transform:'none'},{transform:'translateY(-10px) rotate('+[3,-4,2,-2,5][d.trait]+'deg)'},{transform:'none'}],500)
  return note(EN.replies[d.trait])
 case 'swap':return swap()
 case 'pet':case 'drills':return openTray(a,d)
 case 'tug':return tray==='tug'?openTray(a,d):startTug(d)
 case 'display':button.closest('dialog').close();return showDog(i)
 case 'ground':{
  const rect=button.getBoundingClientRect()
  return interact('call',0,d,e.detail?[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]:undefined)
 }
 case 'list':filters.ice=!!i;break
 case 'ready':if(!p.ice)c.racer=p.id;break
 case 'visit':visit=detailId;page=i;tray='';boost=false;lastSpin=null;break
 case 'tab':if(visit){visit=null;boost=false;lastSpin=null}page=i;tray='';if(!i)period=2;if(i===5)entrant=racer(c).id;break
 case 'roll':return roll()
 case 'detail':detailId=i;returnPage=page;page=9;break
 case 'close':page=returnPage;break
 case 'recruit':if(page!==11)returnPage=page;page=10;short=false;break
 case 'view':reveal=i;break
 case 'toneon':case 'togold':return $(a==='toneon'?'#neon':'#gold').scrollIntoView()
 case 'n':case 'g':case 'food':case 'disc':case 'stock':{
  if(!num)return interact(a,i,d)
  const before=c[a]
  if(!purchase(c,a,i))return note('Not enough '+goods[payment[a]])
  return purchased(a,i,before)
 }
 case 'claim':if(claim(c))note('+100,000 G · +3 N · +1 Food · +1 Disc');break
 case 'draw':case 'target':case 'ten':case 'repeat':{
  if(a!=='repeat')mode=a==='draw'?'single':a
  const pups=recruit(c,mode,drawType)
  short=!pups
  if(short){page=10;scrollTo(0,0);break}
  batch=pups;reveal=0;page=11;scrollTo(0,0);break
 }
 case 'select':if(!p.ice)choose(i);break
 case 'ice':
  if(freeze(c,p)){
   if(p===d){boost=false;lastSpin=null}
   filters.ice=p.ice
  }
  break
 case 'mod':
  if(!upgrade(c,c.dogs.find(x=>x.id===detailId),i))return note('Cannot upgrade. Check your NEON.')
  break
 case 'speed':fast=!fast;break
 case 'boost':boost=!boost&&c.stock>0;break
 case 'auto':case 'spin':return train(d,a==='auto'?10:1)
 case 'event':period=i;if(page!==5)entrant=racer(c).id;page=5;break
 case 'track':track=i;break
 case 'go':return run(runner())
 case 'again':
  city=cities.find(x=>x.id===c.last.city)||city
  c.city=city.id
  track=Math.max(0,city.venues.findIndex(t=>t.id===c.last.venue?.id))
  entrant=c.last.id;page=5;break
 case 'result':page=6;break
 case 'rank':previous=page;distance=-1;page=period===2?13:7;break
 case 'back':page=previous;break
 default:return page===1?interact(a,i,d):undefined
 }
 render()
 if(page!==old){scrollTo(0,0);$('output').textContent=''}
}
render();setInterval(tick,1000)
// Fetch the matching yard early so stepping outside does not flash an empty scene.
new Image().src='design/assets/yard-bg-'+c.homeBase+'.webp'
