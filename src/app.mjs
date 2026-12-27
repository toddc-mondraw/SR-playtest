import {cities,casinoGame,casinoRoll,casinoWins} from './cities.mjs'
import {elo,eloChange,topDogs,displayAfterSwipe,visibleRank,trainerStats,mood,reaction,courseBoard,types,tracks,pick,dog,calendar,fresh,active,total,power,racer,roster,freeze,cfg,purchase,goods,payment,limit,migrate,recruit,upgrade,board,settle,claim,spin,race} from './rules.mjs'
import {hound,face,body,dash} from './art.mjs'
import {voice,notes,touch,likes,tier,spots,tug,tugHit,holds} from './bond.mjs'
import {stage,scripts} from './yard.mjs'
import {stageView,treadmill} from './gym.mjs'
import {assemble,partner} from './sanctuary.mjs'
// 015: one name, short form and symbol per stat across the whole app.
const skills=['Speed','Stamina','Agility','Burst','Intelligence'],short=['SPD','STA','AGI','BST','INT']
const $=s=>document.querySelector(s),key='sr-garage-v5'
const c=migrate(JSON.parse(localStorage.getItem(key))||fresh())
const main=$('main'),tabs=['HOME','YARD','TEAM','TRAIN','SHOP','RACE'],periods=['DAILY','WEEKLY','MONTHLY']
const fmt=n=>n.toLocaleString('en-US'),escapeName=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const name=d=>d.nickname?escapeName(d.nickname):types[d.type]+' #'+String(d.id).padStart(2,'0')
let visit
const current=()=>c.dogs.find(d=>d.id===(([1,3].includes(page)&&visit)||c.id))
const save=()=>localStorage.setItem(key,JSON.stringify(c))
let page=0,period=2,track=0,bet=1,target=-1,boost=1,boostOpen=false,busy=false,stop=false,fast=false,lastSpin,timer
const icons=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M12 21C-8 9 7 -2 12 7C17 -2 32 9 12 21Z','M5 21V14L3 9L6 3L10 7L16 8L21 12L19 15H14L13 21Z','M3 8V16M6 5V19M18 5V19M21 8V16M6 12H18','M4 8H20L21 21H3ZM8 10V6Q12 -1 16 6V10']
icons[5]='M4 22V3Q8 0 13 4T21 4V14Q17 17 13 14T4 13'
let city=cities.find(x=>x.id===c.city)||cities[0],entrant=racer(c).id
const venue=()=>city.venues[track]
const runner=()=>active(c).find(x=>x.id===entrant)||current()
const icon=i=>`<svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>`
const btn=(label,act,cls='',disabled=false)=>`<button data-a="${act}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const sign=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n))
const title=(a,b)=>`<h2>${a}<small>${b}</small></h2>`
const row=(a,b)=>`<div class="row">${a}${b}</div>`
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function note(msg){
 clearTimeout(timer);$('output').textContent=msg
 timer=setTimeout(()=>$('output').textContent='',2600)
}
// 015: the same bar on every page. Pages may only change what lies behind it.
function header(){
 $('header').innerHTML=btn('<span class="frame">'+portrait(c.trainer.avatar)+'</span><b>'+riderName()+'</b>','trainer','identity')+
  btn('◈ '+fmt(c.g)+' G','tab4','gold')+btn('◆ '+fmt(c.n)+' N','tab4','mint')
}
const sym=i=>'<i class="sym" style="--i:'+i+'"></i>'
function profile(d){
 return `<div class="profile"><b>${name(d)}</b>　${skills[d.type].toUpperCase()} · M${d.stage}　<span>♥ ${d.bond}</span></div>`
}
const trainerName=()=>escapeName(c.trainer.name)
const portrait=i=>`<i class="portrait" style="--x:${(i%4)*100/3}%;--y:${i<4?19:81}%"></i>`
// 017: the game is set in 2086, sixty years after the real calendar. Saved times stay real.
const stamp=(t,options)=>{
 const day=new Date(t);day.setUTCFullYear(day.getUTCFullYear()+60)
 return day.toLocaleDateString('en-US',{timeZone:'Asia/Taipei',month:'short',year:'numeric',...options}).toUpperCase()
}
const rankText=rows=>visibleRank(rows)?'#'+visibleRank(rows):'—'
let distance=-1
// 016: rivals have no saved portrait, so one of the eight trainer portraits is picked from their dog's id.
const rider=r=>r.me?{name:riderName(),face:c.trainer.avatar}:{name:r.name,face:r.dog.id%8}
const hex=i=>'<span class="hex">'+portrait(i)+'</span>'
const ordinal=['ST','ND','RD']
function ranking(){
 const records=distance>=0,v=city.venues[Math.max(0,distance)],mine={name:riderName(),face:c.trainer.avatar}
 const board100=board(c,period)
 const rows=records?courseBoard(c,v.id).map(d=>({dog:d,pt:d.course[v.id],who:mine})):board100.map(r=>({...r,who:rider(r)}))
 // Daily and weekly boards rank the change, so their numbers carry a sign.
 const points=n=>records||period===2?fmt(n):sign(n)
 const place=i=>{
  const r=rows[i]
  return '<div class="place p'+(i+1)+(r?.me?' you':'')+'">'+(r?'<div class="champ">'+body(r.dog)+'</div>':'')+
   '<div class="block"><b class="medal">'+(i+1)+'<small>'+ordinal[i]+'</small></b>'+
   (r?hex(r.who.face)+'<div><strong>'+r.who.name+'</strong><em>'+name(r.dog)+'</em><span>'+points(r.pt)+' PTS</span></div>':'<div><strong>OPEN</strong></div>')+'</div></div>'
 }
 const line=(r,i)=>'<div class="entry '+(r.me?'you':'')+'"><strong>'+(i+1)+'</strong>'+hex(r.who.face)+
  '<div><b>'+r.who.name+'</b><em>'+name(r.dog)+'</em><small>'+types[r.dog.type]+' / '+r.dog.stars+'★</small></div><span>'+points(r.pt)+' <small>PTS</small></span></div>'
 const me=board100.findIndex(r=>r.me),row=board100[me],ahead=board100[Math.min(me,100)-1]
 return '<div class="podium"><div class="heading">'+btn('‹ BACK','back','cut')+
  '<p><b>'+(records?v.name+' '+v.meters+'m':'RANKING')+'</b>'+(records||period===2?seasonEN()+' SEASON':periods[period]+' BOARD')+'</p></div>'+
  '<div class="steps">'+[1,0,2].map(place).join('')+'</div></div>'+
  '<div class="switch">'+btn('TRAINERS','monthly',records?'':'on')+btn('TRACK RECORDS','courses',records?'on':'')+'</div>'+
  (records?'<div class="tracks">'+city.venues.map((v,i)=>btn(v.meters+' m','course'+i,'cut '+(i===distance?'on':''))).join('')+'</div>':'')+
  '<div class="entries">'+rows.slice(3,100).map((r,i)=>line(r,i+3)).join('')+(records&&!rows.length?'<p>No results on this track this month.</p>':'')+'</div>'+
  (records?'<div class="pinned go">'+btn('RACE THIS TRACK','coursego','cut primary wide')+'</div>':
  '<div class="pinned"><small>YOUR RANK</small>'+(me>0?'<i>'+fmt(ahead.pt-row.pt)+' PTS TO #'+Math.min(me,100)+'</i>':'')+
  '<div class="entry"><strong>'+(me<100?me+1:'—')+'</strong>'+hex(c.trainer.avatar)+'<div><b><u>YOU</u> '+riderName()+'</b><em>'+name(row.dog)+'</em><small>'+types[row.dog.type]+' / '+row.dog.stars+'★</small></div><span>'+points(row.pt)+' <small>PTS</small></span></div></div>')
}
const statIcons=[icons[2],'M7 3H17V9Q17 14 12 15Q7 14 7 9ZM7 5H3Q3 10 7 11M17 5H21Q21 10 17 11M12 15V19M8 21H16','M5 5L12 9L19 5M5 11L12 15L19 11M5 17L12 21L19 17',icons[5],icons[3]]
const glyph=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
// 017: the profile keeps five totals, the top dog, the top five and the monthly settlements.
function trainer(){
 const {avatar,joined}=c.trainer,s=trainerStats(c),ranked=topDogs(c),top=ranked[0]
 const points=board(c,2).find(r=>r.me).pt
 return '<section class="card">'+portrait(avatar)+'<div class="bio"><h1>'+riderName()+btn(glyph('M4 20L5 15L16 4L20 8L9 19ZM13 7L17 11'),'edit','pen').replace('<button','<button aria-label="Edit name and portrait"')+'</h1>'+
 '<small>JOINED <b>'+(joined?stamp(joined,{day:'numeric'}):'UNKNOWN')+'</b></small></div>'+
 '<div class="totals">'+[['DOGS',s.dogs],['WINS',s.wins],['TEAM PTS',points],['RACES',s.runs],['TRAININGS',s.trainings]].map(([l,v],i)=>'<div>'+glyph(statIcons[i])+'<b>'+fmt(v)+'</b><small>'+l+'</small></div>').join('')+'</div></section>'+
 '<button data-a="detail'+top.id+'" class="topdog">'+face(top)+'<i>TOP<br>DOG</i><div><strong>'+name(top)+'</strong>'+stars(top)+'<small>'+skills[top.type]+' TYPE</small><b>'+fmt(top.elo)+' <em>PTS</em></b></div><u>›</u></button>'+
 title('TOP 5 DOGS','By season points')+'<div class="five">'+ranked.slice(0,5).map((d,i)=>
  '<button data-a="detail'+d.id+'"><strong>0'+(i+1)+'</strong>'+face(d)+'<div><b>'+name(d)+'</b><small>'+sym(d.type)+skills[d.type]+(d.ice?' / FROZEN':'')+'</small></div><span>'+fmt(d.elo)+' <small>PTS</small></span><u>›</u></button>').join('')+'</div>'+
 title('MONTHLY SETTLEMENT','History')+'<div class="months">'+(c.seasons.map(h=>{
  const [month,year]=stamp(h.end-28800001).split(' ')
  return '<div><em>'+month+'<small>'+year+'</small></em><p><b>RANK '+(h.rank<=100?'#'+h.rank:'—')+'</b><small>'+(h.top??0)+' TOP 3 FINISHES</small></p><p><b>+'+fmt(h.g)+' G</b><small>+'+h.n+' NEON</small></p>'+(h.pt==null?'':'<p><b>'+fmt(h.pt)+'</b><small>TEAM PTS</small></p>')+'</div>'
 }).join('')||'<p class="none">The first settlement arrives when this month ends.</p>')+'</div>'
}
function editor(){
 receipt('EDIT PROFILE','<form id="trainerName"><input aria-label="Trainer name" required maxlength="16" value="'+riderName()+'">'+
  '<div class="faces">'+Array.from({length:8},(_,i)=>'<button type="button" data-a="avatar'+i+'" aria-label="Portrait '+(i+1)+'" aria-pressed="'+(c.trainer.avatar===i)+'">'+portrait(i)+'</button>').join('')+'</div>'+
  '<button type="submit" class="primary wide">SAVE</button></form>','CANCEL',' ')
}
const toolsPath=[
 'M3 5L9 12L3 19M9 5L15 12L9 19M15 5L21 12L15 19',
 'M4 21V14L2 9L5 3L9 7L14 8L18 11L16 14H12L11 21ZM20 15V21M17 18H23',
 'M10 3H14L15 6L18 5L20 8L18 11V13L20 16L18 19L15 18L14 21H10L9 18L6 19L4 16L6 13V11L4 8L6 5L9 6ZM12 9L15 12L12 15L9 12Z']
const EN={
 moods:{'♡ 想你了':'Misses you','☁ 觀望中':'Watching','♥ 興高采烈':'Thrilled','♥ 開心':'Happy','♡ 放鬆':'Relaxed'},
 replies:['Paws the ground, ready to go!','Rests its chin on your hand.','Looks away, but the tail keeps wagging.','Takes a careful sniff and relaxes.','Tilts its head and circles you.']}
// The default trainer name is stored in Chinese. Translate it for display only, never in the save.
const riderName=()=>c.trainer.name==='訓狗師'?'Rider':trainerName()
const seasonEN=()=>stamp(c.ends[2]-28800001)
// Analog dials: 240 degree sweep, zero at lower left, full scale is the stat cap.
// 014: photographed dials. Centres and the 0..max sweep are measured on gauge-faces-v3.webp.
// The faces are slightly tall ellipses, so each one is widened back to a circle before the needle is placed.
const dials=[243,696.5,1147.5,1593.5,2048.5],sweepAngle=120.5
// Only the red shaft is cut from gauge-needle.webp; the hub printed on each face covers its root.
const shaft='<clipPath id="shaft"><path d="M797 218H803L819 500L831 845H765L779 500Z"/></clipPath>'
function meters(d,labels=skills){
 return '<div class="meters">'+btn('i','stats','about').replace('>i<',' aria-label="About the five stats">i<')+labels.map((label,i)=>{
  const angle=sweepAngle*(2*Math.min(1,d.stats[i]/cfg.cap)-1),x=dials[i]
  return `<div class="${i===d.type?'top':''}"><svg viewBox="${x-239} 285 478 478" aria-hidden="true">${i?'':shaft}<clipPath id="dial${i}"><circle cx="${x}" cy="524" r="236"/></clipPath><g clip-path="url(#dial${i})"><image transform="translate(${x} 0) scale(1.066 1) translate(${-x} 0)" width="2288" height="1088" href="design/assets/gauge-faces-v3.webp"/></g>${i===d.type?`<circle class="accent" cx="${x}" cy="524" r="244"/>`:''}<g class="needle" transform="rotate(${angle.toFixed(1)} ${x} 524)"><image clip-path="url(#shaft)" transform="translate(${x} 524) scale(.3 .165) translate(-800 -1190)" width="1600" height="1600" href="design/assets/gauge-needle.webp"/></g></svg><b>${fmt(d.stats[i])}</b><small>${sym(i)}${label}</small></div>`
 }).join('')+'</div>'
}
const about=['Top pace on the straights. Decides short, open courses.','Holds that pace to the line. Matters most over long distance.','Keeps speed through corners and loose ground.','Power off the line and up the hills.','Reads the course and picks the faster line in tight turns.']
function statGuide(){
 receipt('THE FIVE STATS','<div class="guide">'+skills.map((s,i)=>'<div>'+sym(i)+'<p><b>'+s.toUpperCase()+' <span>'+short[i]+'</span></b>'+about[i]+'</p></div>').join('')+'</div>','CLOSE')
}
// 015: every purchase that falls short opens this one dialog.
const wallets=['n','g','food','disc','stock']
function lack(key,need){
 const unit=goods[key]
 const dialog=receipt('NOT ENOUGH '+unit,'<strong>'+fmt(need-c[key])+' '+unit+' SHORT</strong>'+row('Needed','<b>'+fmt(need)+'</b>')+row('You have','<b>'+fmt(c[key])+'</b>'),
  'CANCEL',btn('GO TO STORE','store'+wallets.indexOf(key),'primary wide'))
 dialog.classList.add('lack')
}
function home(d){
 const rows=board(c,2),me=rows.find(r=>r.me),claimed=c.claim===c.ends[0]
 const tool=(i,l,a)=>btn('<svg viewBox="0 0 24 24"><path d="'+toolsPath[i]+'"/></svg>'+l,a,'tool')
 const complete=!d.left||d.stats.every(n=>n>=limit(d))
 return `<div class="mast">
 ${btn('<b>'+seasonEN()+'</b><em>SEASON</em><span>RANK <strong>'+rankText(rows)+'</strong> '+fmt(me.pt)+' PT</span>','ladder','season')}</div>
 <div class="hero pit">
 <button data-a="touch" aria-label="Pet your dog or swipe to swap" class="displayDog">${body(d)}</button>
 <div class="rails right">${tool(1,'RECRUIT','recruit')}${tool(2,'MODS','detail'+d.id)}</div></div>
 ${btn('<svg viewBox="0 0 24 24"><path d="M12 1L23 12L12 23L1 12ZM12 8V16M8 12H16"/></svg>INTERACT','tab1','interact')}
 <div class="ident"><div class="plate"><b>${d.nickname?name(d):name(d).replace(/#.*/,'<em>$&</em>')}</b> ${stars(d)}<small>CLASS: ${skills[d.type]}</small></div>${tool(0,'SWAP','swap')}</div>
 <div class="info"><div class="condition">${btn('<small>MOOD</small><b>'+EN.moods[mood(d,c.ends[0])]+' <span>BOND '+d.bond+'</span></b>','tab1','bond')}<div><small>TRAINING</small><b>${complete?'Complete':fmt(d.left)+' left'}</b></div>${btn('<small>DAILY</small><b>'+(claimed?'Claimed':'Claim')+'</b>','claim','daily',claimed)}</div>
 ${meters(d,short)}</div>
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
  if(!c[a])return lack(a,1)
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
 const live=active(c),shown=c.dogs.find(p=>p.id===c.id)
 const cards=roster(c,filters).map(p=>{
  const tags=[c.id===p.id?'SHOW':'',racer(c)===p?'RACE':''].filter(Boolean)
  const value=fmt(filters.sort===2?total(p):p.elo)
  return `<button data-a="detail${p.id}" class="member unit type${p.type} ${p.ice?'frozen':''}"
    aria-label="${name(p)}, ${p.stars} stars, ${value} ${filters.sort===2?'power':'points'}, ${skills[p.type]}${p.ice?', frozen':''}${tags.map(t=>t==='SHOW'?', on display':', racer').join('')}">
    ${face(p)}${stars(p)}
    ${tags.length?'<i>'+tags.join('<br>')+'</i>':''}
    <strong>${name(p)}</strong><small><b>${value}</b><span>${short[p.type]}</span></small>
   </button>`
 }).join('')
 return '<div class="squad"><section class="power">'+face(shown)+
 '<small>TEAM POWER</small><b>'+fmt(power(c))+'</b><div><span>ACTIVE '+live.length+' / '+cfg.roster+'</span><span>TOP 5 COMBINED</span></div></section>'+
 '<div class="switch">'+btn('ACTIVE '+live.length,'list0',filters.ice?'':'on')+btn('FROZEN '+(c.dogs.length-live.length),'list1',filters.ice?'on':'')+'</div>'+
 '<div class="pickers">'+menu('filter','Type',['TYPE: ALL',...short.map(v=>'TYPE: '+v)],filters.type+1)+
 menu('star','Stars',['STARS: ALL',...[1,2,3,4,5].map(v=>'STARS: '+v+'★')],filters.star)+
 menu('sort','Sort',['SORT: SEASON PTS','SORT: STARS','SORT: POWER'],filters.sort)+'</div>'+
 (filters.ice&&live.length>=cfg.roster?'<p>The active roster is full. Freeze a dog before thawing another.</p>':'')+
 (cards?'<div class="members">'+cards+'</div>':'<p>No dogs match these filters.</p>')+'</div>'
}
let detailId,returnPage=0,drawType=0,batch=[],reveal=0,mode='single',skipRig
const intro=['See you on the line. I came to win.','Where you go, I go.','Let us be clear. I run because I want to.','Stay close and I will run.','Is that a track behind that door?']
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
 row('<b>CLASS: '+skills[d.type].toUpperCase()+' / BOND '+d.bond+'</b>','<b class="gold">TOTAL '+fmt(total(d))+'</b>')+
 meters(d)+'<p>Training +'+cfg.growth[d.stars-1]+'% / Stat cap '+fmt(limit(d))+'</p>'+
 '<small>Season points '+fmt(d.elo)+' | '+d.runs+' races | '+d.wins+' wins'+(d.legacyRuns?' (since 005)':'')+'</small></section>'+
 '<div class="actions">'+btn(show?'ON DISPLAY':'SET DISPLAY','select'+d.id,'cut '+(show?'on':''),show||d.ice)+
 btn(ready?'RACING':'SET RACER','ready'+d.id,'cut '+(ready?'on':''),ready||d.ice)+'</div>'+
 '<div class="actions">'+btn('TRAIN','visit3','cut',d.ice)+btn('INTERACT','visit1','cut',d.ice)+
 btn(d.ice?'UNFREEZE':'FREEZE','ice'+d.id,'cut',locked)+'</div>'+
 (warning?'<small class="gold">'+warning+'</small>':'')+
 bondNotes(d)+
 title('MODS',d.ice?'Frozen. Unfreeze first.':fmt(c.n)+' NEON')+
 '<section class="parts upgrades">'+d.levels.map((v,i)=>{
 const fee=v*cfg.partPrice,value=d.stats[i],gain=Math.min(cfg.partGain,cfg.cap-value)
 const reason=v>=cfg.maxLevel?'MAX LEVEL':!gain?'STAT MAXED':d.ice?'FROZEN':''
 const comparison=v>=cfg.maxLevel||!gain?fmt(value):fmt(value)+' → '+fmt(value+gain)+' (+'+gain+')'
 return row('<div>'+parts[i]+' Lv.'+v+'<small>'+skills[i]+' '+comparison+'</small></div>',
 btn((v<cfg.maxLevel&&gain?fee+' NEON':'')+(reason?'<small>'+reason+'</small>':''),'mod'+i,'cut',!!reason))
 }).join('')+'</section></div>'
}
function cost(key,value){
 return payment[key]?fmt(value)+' '+goods[payment[key]]:'US$'+value.toFixed(2)
}
// Crop the item artwork only. All quantities, bonuses and prices come from cfg.
const crop=(file,w,h,[x,y,cw,ch],view)=>`<svg class="loot" viewBox="${view.join(' ')}" aria-hidden="true">
 <svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="${x} ${y} ${cw} ${ch}"><image width="${w}" height="${h}" href="design/${file}.webp"/></svg></svg>`
const cells=[[31,352],[377,711],[732,1069],[1091,1433],[1456,1821],[1841,2262]]
function currencyArt(key,i){
 if(key==='n'){const [l,r]=cells[i];return crop('neon-energy-cells',2288,1088,[l,350,r-l,389],[l,350,r-l,389])}
 // One ready-made picture per tier, cut by tools/cut-016-fix.py.
 return crop('assets/cut/gold-'+(i+1),400,292,[0,0,400,292],[0,0,400,292])
}
// 016: single, stack and crate for each supply, from supplies-qty-v4.webp. The last number widens the window.
const stacks={
 food:[[140,130,205,262],[488,42,525,412],[1062,16,706,476]],
 disc:[[36,604,398,222],[488,512,596,318],[1094,476,678,416]],
 stock:[[155,918,145,398],[530,918,428,400],[1078,908,660,434]]}
function supplyArt(key,i){
 const [x,y,w,h]=stacks[key][i],view=Math.max(w,h/.7)*[1.34,1.12,1.02][i]
 return crop('assets/supplies-qty-v4',1792,1344,[x,y,w,h],[x+w/2-view/2,y+h/2-view*.35,view,view*.7])
}
function packs(key){
 const currency=payment[key],items=cfg.packs[key],supply=currency==='g'
 const tiles=items.map(([amount,price,tag],i)=>{
  const dear=currency&&c[currency]<price
  const badge=supply?fmt(Math.round(price/amount))+' G EACH':tag||'BASIC'
  return btn('<small>'+badge+'</small>'+(supply?supplyArt(key,i):currencyArt(key,i))+
   '<b>'+(supply?'×':'')+fmt(amount)+' <em>'+goods[key]+'</em></b><span>'+cost(key,price)+'</span>',
   key+i,(/POPULAR|BEST/.test(badge)?'featured':'')+(dear?' dear':''))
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
// 015: the sanctuary. Prices, odds and pity still come from cfg, unchanged since 003.
function drawPage(){
 const {prices,rates,pity,pityMin,batchMin}=cfg
 const progress=c.draws%pity
 const offer=(i,label,act,price,line)=>btn('<i class="badge" style="--i:'+i+'"></i><b>'+label+'</b><span>'+price+' NEON</span><small>'+line+'</small>',act,i===2?'featured':'')
 return `<section class="sanctuary"><div class="intro">${btn('‹ BACK','close','cut')}</div>
 <div class="deal">
 <div class="pity"><b>${pityMin}★+ GUARANTEED IN ${pity-progress}</b><span>${progress} / ${pity}</span><progress value="${progress}" max="${pity}" aria-label="Guarantee progress"></progress></div>
 <div class="offers">${offer(0,'RANDOM','draw',prices.single,'One partner, any class')}${offer(1,'CHOOSE TYPE','types',prices.target,'You choose the class')}${offer(2,'10-DRAW','ten',prices.ten,'Includes one '+batchMin+'★+')}</div></div></section>
 ${title('ODDS','Test values')}
 <section class="rates">${rates.map((r,i)=>'<div>'+(i+1)+'★<b>'+r+'%</b></div>').join('')}</section>
 <small>Random and 10-Draw give each class ${100/types.length}%. Choose Type guarantees the class with the same star odds. Every draw counts toward the ${pityMin}★+ guarantee, and an early ${pityMin}★+ does not reset it. When the active roster is full, new partners arrive frozen. Stars are fixed for life.</small>`
}
function typePicker(){
 receipt('CHOOSE TYPE','<div class="kinds">'+types.map((t,i)=>btn(sym(i)+'<b>'+t+'</b><small>'+skills[i]+'</small>','target'+i)).join('')+'</div>'+
  '<p>'+cfg.prices.target+' NEON. Stars and looks stay secret until the rig opens.</p>','CANCEL',' ')
}
const starRow=d=>'<i>★</i>'.repeat(d.stars)
async function welcome(pups){
 // A ten draw plays once, for its highest star.
 reveal=pups.reduce((best,p,i)=>p.stars>pups[best].stars?i:best,0)
 const d=pups[reveal]
 busy=true
 try{
  await assemble({shape:mode==='target'?body(dog(0,d.type,0)):partner,dog:body(d),
   verdict:'<b>'+types[d.type]+'</b><small>CLASS: '+skills[d.type].toUpperCase()+'</small><span>'+starRow(d)+'</span>',
   note:pups.length>1?'TEN PARTNERS STEP FORWARD':'A PARTNER STEPS FORWARD'},skip=>skipRig=skip)
 }finally{busy=false}
 page=11;render();scrollTo(0,0)
}
function received(){
 const d=batch[reveal]
 return '<section class="arrival">'+body(d)+'</section><div class="arrivalInfo">'+stars(d)+'<h1>'+name(d)+'</h1>'+
 '<b class="class">'+sym(d.type)+skills[d.type].toUpperCase()+(d.ice?' / FROZEN, ROSTER FULL':'')+'</b><p>“'+intro[d.trait]+'”</p>'+meters(d)+'</div>'+
 (batch.length>1?'<div class="batch">'+batch.map((p,i)=>btn(sym(p.type)+types[p.type]+'<br>'+p.stars+'★','view'+i,'cut '+(i===reveal?'on':''))).join('')+'</div>':'')+
 '<div class="actions">'+btn('TO THE TEAM','tab2','cut primary')+btn('AGAIN / '+cfg.prices[mode]+' NEON','repeat','cut')+'</div>'+btn('BACK TO THE SANCTUARY','recruit','cut wide')
}
function receipt(title,content,done='CONFIRM',extra=''){
 const dialog=document.createElement('dialog')
 dialog.className='receipt'
 dialog.setAttribute('aria-label',title)
 dialog.innerHTML='<small>STEEL RACERS　 /　 07</small><h2>'+title+'</h2>'+content+extra+btn(done,'confirm',extra?'wide':'primary wide')
 document.body.append(dialog)
 dialog.addEventListener('close',()=>dialog.remove(),{once:true})
 dialog.showModal()
 return dialog
}
// 012 flight timing in ms: gather at the centre, hold, then leave one by one.
const flight={gather:260,spread:20,hold:600,gap:130,travel:620,size:46}
const swarm=[6,7,8,8,9,10]
function flyer(key){
 if(key!=='n')return `<svg viewBox="0 0 240 240"><image width="240" height="240" href="design/assets/cut/coin.webp"/></svg>`
 return '<svg viewBox="133 462 124 238"><clipPath id="flyer-n"><path d="M150 466H240L254 500V660L240 694H150L136 660V500Z"/></clipPath><image clip-path="url(#flyer-n)" width="2288" height="1088" href="design/neon-energy-cells.webp"/></svg>'
}
// Supplies rise from their tile and fade. Only currency travels to the header.
function rise(key,index){
 const box=$('[data-a='+key+index+'] .loot').getBoundingClientRect(),item=document.createElement('div')
 item.className='rise';item.setAttribute('aria-hidden','true');item.innerHTML=supplyArt(key,index)
 Object.assign(item.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'})
 document.body.append(item)
 item.animate([{transform:'none',opacity:1},{transform:'translateY(-46px) scale(1.12)',opacity:1,offset:.45},{transform:'translateY(-110px) scale(1.12)',opacity:0}],{duration:950,easing:'ease-out'}).finished.then(()=>item.remove())
}
async function fly(key,index,before){
 const amount=cfg.packs[key][index][0],count=swarm[index],{gather,spread,hold,gap,travel,size}=flight
 const middle=r=>[r.left+r.width/2-size/2,r.top+r.height/2-size/2]
 const header=$(key==='n'?'header .mint':'header .gold')
 const write=v=>header.textContent=(key==='g'?'◈ ':'◆ ')+fmt(v)+(key==='g'?' G':' N')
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
 render()
 if(payment[key]==='g')return rise(key,index)
 busy=true
 try{await fly(key,index,before)}finally{busy=false}
}
// Symbol 5 is the free spin, shown as the red SPIN button.
const tile=i=>'<b>'+sym(i)+(i===5?'<em>FREE</em>':'')+'</b>'
const initial=Array.from({length:cfg.slot.cells},(_,i)=>(i*3+Math.floor(i/5))%5)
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
let mill
const potLine=d=>'<span>'+sym(5)+'FREE SPINS '+d.fg+' / 10</span>'
const spinCost=()=>bet*1000*boost
function training(d){
 const option=(v,label,on)=>'<option value="'+v+'" '+(on?'selected':'')+'>'+label+'</option>'
 return stageView(body(d),dash(d),'<b>'+name(d)+'</b> '+stars(d)+'<small>'+sym(d.type)+skills[d.type]+'</small>',fmt(d.left))+meters(d)+
 '<div class="tune"><label>FOCUS<select id="target">'+['Balanced',...skills].map((v,i)=>option(i-1,v,i-1===target)).join('')+'</select></label>'+
 '<label>BET<select id="bet">'+[1,10,20,50,100,200].map(v=>option(v,'×'+v,v===bet)).join('')+'</select></label>'+btn(fast?'2× SPEED':'1× SPEED','speed','cut')+'</div>'+
 '<div class="slot"><div id="reels">'+reels()+'</div></div><div class="line"><p id="gain">'+growth()+'</p><div class="pot">'+potLine(d)+'</div></div>'+
 '<div class="console"><div class="boostBox">'+(boostOpen?'<div class="boosts">'+cfg.boosts.toReversed().map(v=>btn('×'+v,'boost'+v,'cut '+(v===boost?'on':''))).join('')+'</div>':'')+
 btn('<b>BOOST</b><em>×'+boost+'</em><small>'+fmt(c.stock)+' LEFT</small>','boost','cut '+(boost>1?'on':''))+'</div>'+
 '<button data-a="spin" class="spin" aria-label="Spin"><b class="cap">'+(boost>1?'×'+boost:'')+'</b><small>'+fmt(spinCost())+' G</small></button>'+
 btn('<b>AUTO</b><em>×10</em><small>'+fmt(spinCost()*10)+' G</small>','auto','cut')+'</div>'
}
function growth(){
 if(!lastSpin)return 'Match symbols to raise stats'
 return (lastSpin.free?'<em>FREE SPIN</em> ':'')+(lastSpin.gains.map((v,i)=>v?'<span style="color:var(--stat'+i+')">'+short[i]+' +'+v+'</span>':'').filter(Boolean).join(' ')||'No gain')
}
// Refresh numbers in place, so the treadmill never restarts between spins.
function paintTraining(d){
 header()
 $('.meters').outerHTML=meters(d);$('.rest b').textContent=fmt(d.left)
 $('#gain').innerHTML=growth();$('.pot').innerHTML=potLine(d)
}
async function train(d,count){
 if(c.g<spinCost()*count)return lack('g',spinCost()*count)
 if(boost>1&&c.stock<count)return lack('stock',count)
 if(d.left<count)return note('Not enough training spins left')
 if(d.stats.every(v=>v>=limit(d)))return note('Every stat is at its cap')
 busy=true;stop=false;boostOpen=false;$('.boosts')?.remove()
 const stockBefore=c.stock,hits=Array(6).fill(0),gains=skills.map(()=>0),paid=spinCost()
 let completed=0,freeCount=0
 $('.spin .cap').textContent='STOP'
 const lock=()=>main.querySelectorAll('select,button:not([data-a=spin])').forEach(el=>el.disabled=true)
 while(count--&&!stop){
  const first=spin(c,d,bet,target,boost)
  if(!first)break
  completed++
  const batch=[first]
  for(let n=first.extra;n>0;n--){
   const x=spin(c,d,bet,target,1,true);batch.push(x);n+=x.extra
  }
  save()
  for(const x of batch){
   lock()
   if(x.free)freeCount++
   x.cells.forEach(i=>hits[i]++)
   x.gains.forEach((v,i)=>gains[i]+=v)
   mill.pace(x.free?'sprint':'run')
   if(!stop)await animateReels(x.cells)
   lastSpin=x
   paintTraining(d)
   const best=skills.findIndex((_,i)=>x.cells.filter(v=>v===i).length>=cfg.slot.bonus)
   if(best>=0&&!stop)mill.surge(best)
   if(!stop)await wait((best>=0?700:260)/(fast?2:1))
  }
 }
 busy=false
 render()
 receipt('TRAINING COMPLETE','<strong>+'+fmt(gains.reduce((a,b)=>a+b,0))+' TOTAL</strong>'+
  skills.map((skill,i)=>row('<b>'+sym(i)+skill+'</b>','<span>HITS ×'+hits[i]+'</span><b>+'+fmt(gains[i])+'</b>')).join('')+
  '<p>'+(skills[target]||'Balanced')+' / Bet ×'+bet+(boost>1?' / Boost ×'+boost:'')+' / '+completed+(completed>1?' spins':' spin')+(freeCount?' + '+freeCount+' free':'')+'</p>'+
  '<p>Used '+fmt(completed*paid)+' G'+(stockBefore>c.stock?' and '+(stockBefore-c.stock)+' BOOST':'')+'</p>')
}
// Match opponents from the same performance tier without changing V4 score coefficients.
function rivals(){
 const d=runner()
 const power=d.stats.reduce((sum,v,j)=>sum+v*venue().weights[j]/100,0)
 const tier=Math.min(4,Math.floor(power/2000))
 return Array.from({length:9},(_,j)=>{
  const rival=dog(31+j+9*tier,(track+j+tier)%5,(track+3)*(j+17+tier)*7121)
  rival.stars=rival.stage=tier+1
  return rival
 })
}
// 016: the city map. The four plates are cut from race-city-concept-final.webp.
function cityMap(){
 const plate=(file,[x,y],act,label)=>'<button data-a="'+act+'" class="spot" aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%;background-image:url(design/assets/cut/plate-'+file+'.webp)"></button>'
 return '<section class="city"><div class="where">'+btn('‹','nocity','cut')+'<b>'+city.name.toUpperCase()+'<small>'+city.state+'</small></b>'+btn('›','nocity','cut')+'</div>'+
  city.venues.map((v,i)=>plate(v.plate,v.spot,'track'+i,v.name+' '+v.kind+', '+v.meters+' m')).join('')+
  plate('casino',city.casino.spot,'casino','Casino')+'</section>'
}
function venuePage(){
  const t=venue(),w=t.weights,best=w.indexOf(Math.max(...w)),d=runner()
 return '<div class="lane">'+row(btn('‹ BACK','tab5','cut'),'<b class="gold">'+t.zone.toUpperCase()+'</b>')+
 '<h1>'+t.name+' <em>'+t.kind+'</em></h1>'+
 '<div class="facts">'+[['LENGTH',t.meters+' m'],['SURFACE',t.surface],['CURVES',t.curve+'%'],['WEATHER',t.weather]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
 title('WHAT COUNTS HERE','Best class: '+skills[best])+
 '<div class="weigh">'+w.map((v,i)=>'<div>'+sym(i)+'<b>'+v+'%</b><small>'+short[i]+'</small></div>').join('')+'</div>'+
 title('YOUR RACER','Home display stays the same')+
 '<div class="entrant">'+face(d)+'<div><select aria-label="Racer" id="choose">'+active(c).map(p=>'<option value="'+p.id+'" '+(p===d?'selected':'')+'>'+name(p)+' / '+short[p.type]+' / '+p.stage+'★</option>').join('')+'</select>'+stars(d)+' <span>'+fmt(total(d))+' TOTAL</span></div></div>'+
 '<div class="stakes"><div><small>YOUR PTS</small><b>'+fmt(d.elo)+'</b></div><div><small>FIELD AVERAGE</small><b>'+fmt(t.field)+'</b></div><div><small>1ST / LAST</small><b>'+sign(eloChange(d.elo,t.field,1,d.seasonRuns))+' / '+sign(eloChange(d.elo,t.field,10,d.seasonRuns))+'</b></div></div>'+
 '<div class="versus">'+rivals().map(p=>'<div>'+face(p)+'<small>'+short[p.type]+'</small></div>').join('')+'</div>'+
 btn('RACE / '+fmt(t.fee)+' G','go','cut primary wide')+
 (c.last?btn('LAST RESULT','result','cut wide'):'')+
 title('BOARDS','One race counts for all three')+
 '<div class="boards">'+periods.map((v,i)=>btn('<b>'+v+'</b><time></time>','event'+i,'cut')).join('')+'</div>'+
 (c.history.length?title('SETTLED','Latest 30')+c.history.map(r=>row('<span>'+periods[r.k]+' '+(r.rank<=100?'#'+r.rank:'—')+'</span>','<b>+'+fmt(r.g)+' G / +'+r.n+' N</b>')).join(''):'')+'</div>'
}
let stake=0,won=0
const prize=(i,hit)=>'<i class="prize'+(hit?' hit':'')+'" style="--i:'+i+'"></i>'
const idleGrid=[0,1,2,3,4,2,3,0,5,6,4,6,7,5,1]
const lastGrid=()=>c.roll?.grid??idleGrid
const reel=(grid,i,hits=[])=>[0,1,2].map(row=>prize(grid[row*5+i],hits.includes(row*5+i))).join('')
const path=(line,count=5)=>casinoGame.lines[line].slice(0,count).map((row,i)=>(i*10+5)+','+(row*10+5)).join(' ')
function casino(){
 const {bets,lines}=casinoGame,bet=bets[stake],grid=lastGrid(),wins=won?casinoWins(grid):[]
 const hits=wins.flatMap(w=>lines[w.line].slice(0,w.count).map((row,i)=>row*5+i))
 return '<section class="hall">'+btn('‹ BACK','tab5','cut leave')+
 '<div class="cabinet '+(won?'won':'')+'"><div class="drums">'+[0,1,2,3,4].map(i=>'<div class="drum"><div>'+reel(grid,i,hits)+'</div></div>').join('')+
 '<svg viewBox="0 0 50 30" preserveAspectRatio="none">'+wins.map(w=>'<polyline points="'+path(w.line,w.count)+'"/>').join('')+'</svg></div>'+
 '<button data-a="roll" class="lever" aria-label="Pull the lever"></button>'+
 '<div class="desk"><div class="readout"><small>BET</small><b>'+fmt(bet)+'</b><div>'+btn('−','less','',!stake)+btn('+','more','',stake===bets.length-1)+'</div></div>'+
 '<div class="readout"><small>WIN PAYOUT</small><b id="won">'+fmt(won)+'</b><small class="tally">'+(wins.length?wins.length+(wins.length>1?' LINES':' LINE'):'10 LINES')+'</small></div>'+
 '<div class="keys">'+btn('PAY<br>TABLE','paytable','cut')+btn('MAX<br>BET','maxbet','cut')+'</div>'+
 '<button data-a="roll" class="spin" aria-label="Spin"></button></div></div></section>'
}
function paytable(){
 const {symbols,lines}=casinoGame,times=n=>'×'+n/lines.length
 receipt('PAYTABLE','<div class="pays"><div><i></i><span></span><b>3</b><b>4</b><b>5</b></div>'+symbols.map((s,i)=>({...s,i})).sort((a,b)=>b.pays[2]-a.pays[2]).map(s=>
  '<div>'+prize(s.i)+'<span>'+s.name+'</span>'+s.pays.map(v=>'<b>'+times(v)+'</b>').join('')+'</div>').join('')+'</div>'+
  '<div class="routes">'+lines.map((_,i)=>'<svg viewBox="0 0 50 30"><path d="M10 0V30M20 0V30M30 0V30M40 0V30M0 10H50M0 20H50"/><polyline points="'+path(i)+'"/></svg>').join('')+'</div>'+
  '<p>Ten lines, always on. Three or more alike from the left reel pay the whole bet times the number shown, and all winning lines add up. Bets and prizes are G only and never change your dogs.</p>','CLOSE')
}
async function roll(){
 const bet=casinoGame.bets[stake],before=c.g,old=lastGrid()
 const result=casinoRoll(c,bet)
 if(!result)return lack('g',bet)
 // The result is saved first, so leaving early cannot change it.
 save();busy=true;won=0
 $('header .gold').textContent='◈ '+fmt(before-bet)+' G'
 $('#won').textContent='0';$('.tally').textContent='10 LINES';$('.cabinet').classList.remove('won');$('.drums svg').innerHTML=''
 main.querySelectorAll('.hall button').forEach(el=>el.disabled=true)
 await Promise.all([...document.querySelectorAll('.drum>div')].map((strip,i)=>{
  const n=9+i*4
  strip.innerHTML=reel(old,i)+Array.from({length:n-3},(_,k)=>prize((old[i]+3*k+i+1)%8)).join('')+reel(result.grid,i)
  return strip.animate([{transform:'none'},{transform:'translateY(-'+n*100/3+'%)'}],{duration:800+i*280,easing:'cubic-bezier(.25,.1,.2,1.02)',fill:'forwards'}).finished
 }))
 won=result.g;busy=false;render()
}
async function run(d){
 const t=venue()
 if(c.g<t.fee)return lack('g',t.fee)
 const r=race(c,d,t,Math.random,rivals())
 if(!r)return
 r.city=city.id;save();busy=true;header();scrollTo(0,0)
 main.innerHTML=title(t.name+' '+t.kind,t.meters+' M')+'<div class="road">'+[d,...rivals()].map((p,i)=>'<div><small>'+(i?'CPU '+i:'YOU')+'　'+name(p)+'</small>'+hound(p,'moving')+'</div>').join('')+'</div>'
 $('.road').style.setProperty('--road',t.theme)
 const duration=Math.min(14000,4500+1600*t.difficulty)
 const order=r.scores.map((_,i)=>i).sort((a,b)=>r.scores[b]-r.scores[a])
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
     .784+(t-.7)*(.93-.05*order.indexOf(i))
    if(i===0&&r.burst){
     const late=cfg.late
     progress-=.13*(t<late?t/late:Math.max(0,1-(t-late)/.15))
     if(t>=late&&!el.classList.contains('burst')){
      el.classList.add('burst')
      note('COMEBACK! One more to catch!')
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
const form={'狀態絕佳':'Top form','有點緊張':'A little tense','發揮穩定':'Steady'}
function result(){
 const r=c.last,d=c.dogs.find(x=>x.id===r.id),v=city.venues.find(x=>x.id===r.venue?.id)
 return title('RESULT','FINISH / '+(r.venue?.meters??tracks[r.i][1])+' M')+
 '<section class="finish"><small>'+(v?v.name+' '+v.kind:'TRACK '+(r.i+1))+'</small><strong>#'+r.rank+'</strong>'+body(d)+profile(d)+(r.states?'<b class="gold">'+form[r.states[0].label]+' ×'+r.states[0].factor.toFixed(2)+'</b>':'')+'<p>'+(r.burst?'COMEBACK! It was not over yet.':EN.replies[d.trait])+'</p></section>'+
 '<section>'+row('Prize','<b>'+sign(r.prize)+' G</b>')+row('Entry fee','<b>−'+fmt(r.fee)+' G</b>')+row('Track record points','<b>'+sign(r.pt)+'</b>')+(r.season?row('Season points','<b>'+fmt(r.season.from)+' → '+fmt(r.season.to)+' ('+sign(r.season.to-r.season.from)+')</b>'):'')+row(periods[period]+' rank','<b>'+rankText(board(c,period))+'</b>')+'</section><div class="actions">'+btn('RANKING','rank','cut')+btn('RACE AGAIN','again','cut primary')+'</div>'
}
function render(){
 settle(c);save();header()
 const selected=[0,0,2,visit?2:0,4,5,5,5,5,2,0,0,0,0][page]
 $('nav').hidden=[8,10,11,13].includes(page)
 $('nav').innerHTML=[4,2,0,5].map(i=>btn(icon(i)+tabs[i],'tab'+i)).join('')
 $('nav [data-a=tab'+selected+']').setAttribute('aria-current','page')
 main.innerHTML=[home,yard,team,training,shop,cityMap,result,venuePage,casino,detail,drawPage,received,trainer,ranking][page](current())
 document.body.dataset.base=c.homeBase
 document.body.classList.toggle('hard',page!==0)
 document.body.classList.toggle('over',[0,3,5,8,10,11,13].includes(page))
 if(page===1){
  scene=stage($('.field'),body(current()),flyer('disc'),flyer('food'))
  startSweep()
 }
 if(page===3)mill=treadmill($('.tread'))
 tick()
}
function tick(){
 const cal=calendar()
 if(cal.ends[0]>c.ends[0]&&!busy)return render()
 document.querySelectorAll('time').forEach((el,i)=>{
  const t=Math.floor(cal.left[i]/1000)
  el.textContent=(t>=86400?Math.floor(t/86400)+'d ':'')+[Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 })
}
function choose(id){
 c.id=id;boost=1;lastSpin=null
}
document.onchange=e=>{
 if(busy||e.target.tagName!=='SELECT')return
 if(e.target.id==='star')filters.star=+e.target.value
 if(e.target.id==='filter')filters.type=+e.target.value-1
 if(e.target.id==='sort')filters.sort=+e.target.value
 if(e.target.id==='choose')entrant=+e.target.value
 if(e.target.id==='target')target=e.target.selectedIndex-1
 if(e.target.id==='bet')bet=+e.target.value
 render()
}
let previous=0
document.onsubmit=e=>{
 if(e.target.id==='trainerName'){
  e.preventDefault()
  const value=e.target.querySelector('input').value.trim()
  if(!value)return
  c.trainer.name=value
  c.trainer.avatar=+e.target.querySelector('[aria-pressed=true]').dataset.a.slice(6)
  e.target.closest('dialog').close();render();return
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
 if(busy){if(a==='skip')skipRig?.();if(a==='spin'||a==='auto')stop=true;return}
 settle(c)
 const d=current(),p=c.dogs.find(x=>x.id===i),old=page
 switch(a){
 case 'ladder':previous=page;period=2;distance=-1;page=13;break
 case 'monthly':distance=-1;break
 case 'courses':distance=0;break
 case 'course':distance=i;break
 case 'coursego':track=distance;entrant=racer(c).id;page=7;break
 case 'trainer':page=12;break
 case 'edit':return void editor()
 case 'avatar':button.parentNode.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===button));return
 case 'touch':
  if(ignoreTap){ignoreTap=false;return}
  d.lastContact=c.ends[0]
  render()
  $('.displayDog .dog').animate([{transform:'none'},{transform:'translateY(-10px) rotate('+[3,-4,2,-2,5][d.trait]+'deg)'},{transform:'none'}],500)
  return note(EN.replies[d.trait])
 case 'swap':return swap()
 case 'stats':return statGuide()
 case 'types':return typePicker()
 case 'store':
  button.closest('dialog').close();visit=null;boostOpen=false;page=4;render();scrollTo(0,0)
  return $(['#neon','#gold','#supplies'][Math.min(i,2)]).scrollIntoView()
 case 'pet':case 'drills':return openTray(a,d)
 case 'tug':return tray==='tug'?openTray(a,d):startTug(d)
 case 'display':button.closest('dialog').close();return showDog(i)
 case 'ground':{
  const rect=button.getBoundingClientRect()
  return interact('call',0,d,e.detail?[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]:undefined)
 }
 case 'list':filters.ice=!!i;break
 case 'ready':if(!p.ice)c.racer=p.id;break
 case 'visit':visit=detailId;page=i;tray='';boost=1;lastSpin=null;break
 case 'tab':if(visit){visit=null;boost=1;lastSpin=null}page=i;tray='';boostOpen=false;won=0;if(!i)period=2;if(i===5)entrant=racer(c).id;break
 case 'roll':return roll()
 case 'casino':won=0;page=8;break
 case 'less':case 'more':case 'maxbet':stake=a==='maxbet'?casinoGame.bets.length-1:stake+(a==='more'?1:-1);won=0;break
 case 'paytable':return paytable()
 case 'nocity':return note('More cities are on the way')
 case 'detail':detailId=i;returnPage=page;page=9;break
 case 'close':page=returnPage;break
 case 'recruit':if(page!==11)returnPage=page;page=10;break
 case 'view':reveal=i;break
 case 'toneon':case 'togold':return $(a==='toneon'?'#neon':'#gold').scrollIntoView()
 case 'n':case 'g':case 'food':case 'disc':case 'stock':{
  if(!num)return interact(a,i,d)
  const before=c[a]
  if(!purchase(c,a,i))return lack(payment[a],cfg.packs[a][i][1])
  return purchased(a,i,before)
 }
 case 'claim':if(claim(c))note('+100,000 G · +3 N · +1 Food · +1 Disc');break
 case 'draw':case 'target':case 'ten':case 'repeat':{
  if(a!=='repeat')mode=a==='draw'?'single':a
  if(a==='target'){drawType=i;button.closest('dialog').close()}
  if(c.n<cfg.prices[mode])return lack('n',cfg.prices[mode])
  batch=recruit(c,mode,drawType)
  save();header()
  return welcome(batch)
 }
 case 'select':if(!p.ice)choose(i);break
 case 'ice':
  if(freeze(c,p)){
   if(p===d){boost=1;lastSpin=null}
   filters.ice=p.ice
  }
  break
 case 'mod':{
  const dog=c.dogs.find(x=>x.id===detailId),fee=dog.levels[i]*cfg.partPrice
  if(c.n<fee)return lack('n',fee)
  if(!upgrade(c,dog,i))return note('Cannot upgrade this part')
  break
 }
 case 'speed':fast=!fast;break
 case 'boost':if(num){boost=i;boostOpen=false}else boostOpen=!boostOpen;break
 case 'auto':case 'spin':return train(d,a==='auto'?10:1)
 case 'event':previous=page;period=i;distance=-1;page=13;break
 case 'track':track=i;page=7;break
 case 'go':return run(runner())
 case 'again':
  city=cities.find(x=>x.id===c.last.city)||city
  c.city=city.id
  track=Math.max(0,city.venues.findIndex(t=>t.id===c.last.venue?.id))
  entrant=c.last.id;page=7;break
 case 'result':page=6;break
 case 'rank':previous=page;distance=-1;page=13;break
 case 'back':page=previous;break
 default:return page===1?interact(a,i,d):undefined
 }
 render()
 if(page!==old){scrollTo(0,0);$('output').textContent=''}
}
render();setInterval(tick,1000)
// Fetch the matching yard early so stepping outside does not flash an empty scene.
new Image().src='design/assets/yard-bg-'+c.homeBase+'.webp'
