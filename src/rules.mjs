import {newLog} from './bond.mjs'
export const types=['INFERNO','VOLT','ONYX','RUSH','GHOST']
export const skills=['速度','耐力','敏捷','爆發','智慧']
// Internal temperament names. 013: never show these in the UI.
export const traits=['好勝','黏人','傲嬌','膽小','好奇']
export const pick=n=>Math.floor(Math.random()*n)
// 003 測試值。機率單位為百分點，保底採合格星等的相對權重。
export const cfg={
 rates:[55,28,12,4,1],prices:{single:15,target:30,ten:135},
 batch:10,batchMin:3,pity:50,pityMin:4,legacy:3,roster:25,
 start:[3600,2800],step:[900,700],cap:9999,limits:[8000,8500,9000,9500,9999],
 growth:[50,30,15,5,0],volatility:[.18,.15,.12,.09,.06],
 temperament:[1.15,.9,1,1.2,.95],bondDamping:.003,good:.04,
 // 018 round 2: chance that a beaten dog comes back to win. It falls with the strength gap to the field, whatever
 // the stars: peak at no gap, divided by e for every `scale` of relative gap. Full bond (100) adds 5% of the chance.
 comeback:{peak:.06,scale:.25,bond:.0005},late:.68,
 partPrice:5,partGain:100,maxLevel:5,
 // 015: the slot is 3x5. Star odds and unit gains are scaled so an average spin still pays what the
 // old 20-cell (paid) and 25-cell (free) reels paid; see tests/rules.mjs.
 slot:{cells:15,star:.048,bonus:6,unit:.317,free:.48},boosts:[1,2,5,10],
 // 004 測試值：各列為入帳量、售價、標籤。美元只作模擬。
 packs:{
  n:[[15,.99,'FIRST BUY'],[80,4.99,'+7%'],[170,9.99,'+13%'],[360,19.99,'+20% POPULAR'],[950,49.99,'+27%'],[2000,99.99,'+33% BEST VALUE']],
  g:[[50000,5,''],[220000,20,'+10%'],[600000,50,'+20%'],[1300000,100,'+30%'],[4200000,300,'+40% POPULAR'],[9000000,600,'+50% BEST VALUE']],
  food:[[1,3000],[5,12000],[15,30000]],
  disc:[[1,3000],[5,12000],[15,30000]],
  stock:[[1,8000],[5,32000],[15,80000]]
 }
}
// 017: season points per docs/POINTS-SYSTEM.md. Index of `scores` is the finishing place.
export const elo={start:1000,k:32,placement:64,placed:5,keep:.5,scores:[1,.85,.72,.6,.5,.4,.3,.2,.1,0]}
export const expected=(points,field)=>1/(1+10**((field-points)/400))
export const eloChange=(points,field,rank,runs)=>Math.round((runs<elo.placed?elo.placement:elo.k)*(elo.scores[rank-1]-expected(points,field)))
export const softReset=points=>Math.round(elo.start+(points-elo.start)*elo.keep)
export const topDogs=c=>[...c.dogs].sort((a,b)=>b.elo-a.elo||b.stars-a.stars||total(b)-total(a))
export const goods={n:'NEON',g:'G',food:'FOOD',disc:'FRISBEE',stock:'BOOST'}
export const payment={n:null,g:'n',food:'g',disc:'g',stock:'g'}
export function purchase(c,key,index){
 const pack=cfg.packs[key]?.[index]
 if(!Array.isArray(pack))return false
 const [amount,price]=pack,currency=payment[key]
 if(currency&&c[currency]<price)return false
 if(currency)c[currency]-=price
 c[key]+=amount
 return true
}
export function starsFor(rng=Math.random,min=1){
 const weights=cfg.rates.slice(min-1)
 let v=rng()*weights.reduce((a,b)=>a+b)
 for(const [i,w] of weights.entries())if((v-=w)<0)return min+i
 return cfg.rates.length
}
export const limit=d=>cfg.limits[d.stars-1]
// 014: home bases are Garage, Pit and Barn. One is drawn per save and then stays.
export const bases=['a','b','c']
export const drawBase=(rng=Math.random)=>bases[Math.floor(rng()*bases.length)]
export function migrate(c){
 if(!bases.includes(c.homeBase))c.homeBase=drawBase()
 // Older clients queued supplies. Credit inventory once, before the first save.
 if(c.pendingSupplies){
  const pending=c.pendingSupplies
  const add=(key,amount)=>{
   if(['food','disc','stock'].includes(key)&&Number.isSafeInteger(amount)&&amount>0)
    c[key]=(c[key]??0)+amount
  }
  for(const entry of Array.isArray(pending)?pending:[pending]){
   if(!entry)continue
   if(entry.key||entry.type||entry.item)add(entry.key??entry.type??entry.item,entry.amount??entry.qty??entry.quantity??entry.count)
   else for(const [key,value] of Object.entries(entry))add(key,value)
  }
  delete c.pendingSupplies
 }
 c.trainer??={name:'訓狗師',avatar:0,joined:c.joined??null}
 c.seasons??=c.history.filter(h=>h.k===2)
 c.draws??=0
 for(const d of c.dogs){
  if(d.wins==null&&d.runs)d.legacyRuns=d.runs
  d.wins??=0;d.stars??=cfg.legacy
  d.stage=d.stars
  d.commands[3]??=0
  d.log={...newLog(),...d.log}
  // Older saves retain wins and only the latest complete finish.
  const last=c.last?.id===d.id?c.last:null
  d.podiums??=Math.min(d.runs,d.wins+Number(last?.rank===2||last?.rank===3))
  d.course??={}
  d.monthTop??=0
  // 017: every dog in an older save starts at 1,000. One that already scored this month stays on the monthly board.
  // The day and week in progress go from 100 per win to the 16 an even win now earns.
  if(d.elo===undefined)d.pts=[Math.round(d.pts[0]*.16),Math.round(d.pts[1]*.16),d.pts[2]]
  d.elo??=elo.start
  d.seasonRuns??=d.pts[2]>0?1:0
 }
 return c
}
export function dog(id,type=pick(types.length),seed=pick(2**30),stars=starsFor(()=>seed/2**30)){
 return {id,type,seed,trait:seed%5,breed:(seed>>4)%3,stars,stage:stars,
 stats:skills.map((_,i)=>{const j=i===type?0:1;return cfg.start[j]+(stars-1)*cfg.step[j]}),levels:skills.map(()=>1),left:4500,fg:0,bond:0,
 commands:[0,0,0,0],log:newLog(),course:{},podiums:0,monthTop:0,pts:[0,0,0],elo:elo.start,seasonRuns:0,runs:0,wins:0,ice:false}
}
export function calendar(now=Date.now()){
 const t=now+28800000,d=new Date(t),mid=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())
 const ends=[mid+86400000,mid+(7-(d.getUTCDay()+6)%7)*86400000,Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)]
 return {ends,left:ends.map(e=>e-t)}
}
export const fresh=()=>({homeBase:drawBase(),trainer:{name:"訓狗師",avatar:0,joined:Date.now()},seasons:[],draws:0,g:20000,n:30,food:5,disc:5,stock:12,dogs:[dog(7)],id:7,ends:calendar().ends,history:[]})
export const active=c=>c.dogs.filter(d=>!d.ice)
export function recruit(c,mode,type,rng=Math.random){
 const price=cfg.prices[mode]
 if(!price||c.n<price||(mode==='target'&&!types[type]))return false
 const count=mode==='ten'?cfg.batch:1
 let slots=cfg.roster-active(c).length
 const dogs=[]
 for(let i=0;i<count;i++){
  const pity=(c.draws+i+1)%cfg.pity===0
  const last=count===cfg.batch&&i===count-1&&!dogs.some(d=>d.stars>=cfg.batchMin)
  const stars=starsFor(rng,pity?cfg.pityMin:last?cfg.batchMin:1)
  const kind=mode==='target'?type:Math.floor(rng()*types.length)
  const d=dog(c.dogs.length+7+i,kind,Math.floor(rng()*2**30),stars)
  d.ice=slots--<=0
  dogs.push(d)
 }
 c.draws+=count;c.n-=price;c.dogs.push(...dogs)
 return dogs
}
export function buy(c,type){
 return recruit(c,type===undefined?'single':'target',type)?.[0]||false
}
export function upgrade(c,d,i){
 const cost=d.levels[i]*cfg.partPrice
 if(d.ice||!cost||c.n<cost||d.levels[i]>=cfg.maxLevel||d.stats[i]>=cfg.cap)return false
 c.n-=cost;d.levels[i]++
 d.stats[i]=Math.min(cfg.cap,d.stats[i]+cfg.partGain)
 return true
}
export function board(c,k){
 const rows=Array.from({length:100},(_,i)=>({
 name:['RUST','NORTH','DELTA','IRON','DUST'][i%5]+(101+i),
 dog:dog(i+101,(i+2)%5,(i+31)*97123),
 pt:k===2?Math.round(80+48000*((100-i)/100)**2.4):Math.ceil([650,1950][k]*((100-i)/100)**2.4+(100-i)/2)}))
 // Daily and weekly boards add the season points won and lost in that period, so an idle or losing team stays
 // below every rival (test values, all above zero). The monthly board adds the season points of every dog that raced this month.
 const points=d=>k===2?(d.seasonRuns?d.elo:0):d.pts[k]
 const best=c.dogs.reduce((a,b)=>points(a)>=points(b)?a:b)
 rows.push({name:'你',dog:k===2?c.dogs.find(d=>d.id===c.id)??best:best,pt:c.dogs.reduce((s,d)=>s+points(d),0),me:true})
 return rows.sort((a,b)=>b.pt-a.pt)
}
export function settle(c,cal=calendar()){
 cal.ends.forEach((end,k)=>{
  if(end<=c.ends[k])return
  const rows=board(c,k),rank=1+rows.findIndex(r=>r.me)
  let n=0,g=0
  if(k===2)[,n,g]=[[1,300,300000],[5,150,150000],[25,75,100000],[50,40,75000],[100,15,50000],[101,0,0]].find(r=>r[0]>=rank)
  if(k===1&&rank<=100)n=rank<=10?10:3
  c.n+=n;c.g+=g
  const record={k,rank,n,g,end:c.ends[k]}
  if(k===2){
   record.pt=rows[rank-1].pt
   record.top=c.dogs.reduce((sum,d)=>sum+(d.monthTop||0),0)
   c.seasons.unshift(record)
   for(const d of c.dogs){d.course={};d.monthTop=0;d.elo=softReset(d.elo);d.seasonRuns=0}
  }
  c.history.unshift(record)
  c.history.length=Math.min(30,c.history.length)
  c.dogs.forEach(d=>d.pts[k]=0)
  c.ends[k]=end
 })
}
export function claim(c){
 if(c.claim===c.ends[0])return false
 c.claim=c.ends[0];c.g+=100000;c.n+=3;c.food++;c.disc++
 return true
}
// boost multiplies cost and gains. Any boost above 1 also uses one BOOST bottle, as before.
export function spin(c,d,bet,target,boost=1,free=false,rng=Math.random){
 if(d.stats.every(v=>v>=limit(d))&&!free)return
 const times=free?1:boost,{cells:count,star,bonus,unit}=cfg.slot
 if(!free){
  if(!d.left||c.g<bet*1000*times||(times>1&&!c.stock))return
  c.g-=bet*1000*times;d.left--
  if(times>1)c.stock--
 }
 const cells=Array.from({length:count},()=>!free&&rng()<star?5:
  target>=0&&rng()<.2?target:Math.floor(rng()*5))
 const gains=d.stats.map((v,i)=>{
  const h=cells.filter(x=>x===i).length
  return Math.min(Math.max(0,limit(d)-v),Math.round((1+cfg.growth[d.stars-1]/100)*h*(free?cfg.slot.free:unit)*bet**.52*times*(1+d.bond/1000)*(h>=bonus?1.5:1)))
 })
 d.stats=d.stats.map((v,i)=>v+gains[i])
 d.fg+=cells.filter(x=>x===5).length
 const extra=d.fg>=10?10:0
 if(extra)d.fg-=10
 return {cells,gains,extra,free}
}
export function condition(d,rng){
 const spread=cfg.volatility[d.stars-1]*cfg.temperament[d.trait]*(1-cfg.bondDamping*d.bond)
 const delta=(2*rng()-1)*spread
 return {factor:1+delta,label:delta>cfg.good?'狀態絕佳':delta< -cfg.good?'有點緊張':'發揮穩定'}
}
// 018: ten entry fees make the pool. The house keeps 15%; the first three share the rest (percent).
export const purse={dogs:10,cut:15,shares:[50,30,20]}
export function payout(fee){
 const pool=fee*purse.dogs,cut=Math.round(pool*purse.cut/100)
 return {pool,cut,prizes:purse.shares.map(share=>Math.round((pool-cut)*share/100))}
}
export const strengthOn=(d,weights)=>d.stats.reduce((sum,v,j)=>sum+v*weights[j]/100,0)
// 018 round 3: the band depends on the venue and on the stars of the dog that enters, never on its training.
export const bandOn=(venue,stars)=>venue.bands[stars-1]
// Nine rival strengths, evenly spaced over the band.
export const field=([low,high])=>Array.from({length:purse.dogs-1},(_,j)=>low+(high-low)*j/(purse.dogs-2))
// The gap runs from the middle of the band down to the dog, as a share of that middle. A dog at or above it has no gap.
export function comebackChance(strength,[low,high],bond=0){
 const middle=(low+high)/2,gap=Math.max(0,middle-strength)/middle,{peak,scale,bond:share}=cfg.comeback
 return peak*Math.exp(-gap/scale)*(1+bond*share)
}
// Rival looks and stars are fixed per venue too. Stars and temperament set their form swings.
export function rivals(venue){
 const n=venue.difficulty,tier=venue.rivalStars-1
 return Array.from({length:purse.dogs-1},(_,j)=>{
  const rival=dog(31+j+9*tier,(n+j+tier)%5,(n+3)*(j+17+tier)*7121)
  rival.stars=rival.stage=venue.rivalStars
  return rival
 })
}
export function race(c,d,venue,rng=Math.random,opponents=rivals(venue)){
 const {fee,weights,difficulty:i}=venue
 if(d.ice||c.g<fee)return
 const strength=strengthOn(d,weights),band=bandOn(venue,d.stars)
 const states=[d,...opponents].map(p=>condition(p,rng))
 const scores=[strength,...field(band)].map((v,j)=>v*states[j].factor+rng()*2600)
 const behind=scores.some(v=>v>scores[0])
 const burst=behind&&rng()<comebackChance(strength,band,d.bond)
 if(burst)scores[0]=Math.max(...scores)+1
 const rank=1+scores.filter(v=>v>scores[0]).length
 // Ten dogs run. Prizes go to the first three. `pt` feeds the track records only.
 const pt=[100,65,35,10][rank-1]??0,{pool,cut,prizes}=payout(fee),prize=prizes[rank-1]??0
 c.g+=prize-fee;d.runs++;if(rank===1)d.wins++
 if(rank<=3){d.podiums++;d.monthTop++}
 d.course[venue.id]=(d.course[venue.id]??0)+pt
 const from=d.elo
 d.elo+=eloChange(from,venue.field,rank,d.seasonRuns);d.seasonRuns++
 d.pts=[d.pts[0]+d.elo-from,d.pts[1]+d.elo-from,0]
 return c.last={season:{from,to:d.elo,field:venue.field},venue,states,burst,rank,pt,pool,cut,prize,fee,scores,i,id:d.id}
}

export const total=d=>d.stats.reduce((sum,x)=>sum+x,0)
export const power=c=>active(c).map(total).sort((a,b)=>b-a).slice(0,5).reduce((s,v)=>s+v,0)
export const racer=c=>active(c).find(p=>p.id===c.racer)??c.dogs.find(p=>p.id===c.id)
export function roster(c,{ice=false,type=-1,star=0,sort=0}={}){
 const priority=p=>p.id===c.id?0:p.id===racer(c).id?1:2
 const strength=(a,b)=>total(b)-total(a)
 const stars=(a,b)=>b.stars-a.stars||strength(a,b)
 const order=[(a,b)=>b.elo-a.elo||priority(a)-priority(b)||stars(a,b),stars,strength,
  (a,b)=>a.type-b.type||stars(a,b),(a,b)=>b.id-a.id,(a,b)=>b.bond-a.bond]
 return c.dogs.filter(p=>!!p.ice===ice&&(!star||p.stars===star)&&(type<0||p.type===type)).sort(order[sort])
}
export function freeze(c,d){
 const team=active(c)
 if(d.ice?team.length>=cfg.roster:team.length<=1)return false
 d.ice=!d.ice
 if(d.ice&&d.id===c.id)c.id=active(c)[0].id
 if(d.ice&&d.id===c.racer)delete c.racer
 return true
}

// 007: presentation and recorded results only. Command practice does not affect races.
export function displayAfterSwipe(c,delta){
 const live=active(c),index=live.findIndex(p=>p.id===c.id)
 return live[(index+Math.sign(delta)+live.length)%live.length]?.id??c.id
}
export function visibleRank(rows){
 const rank=1+rows.findIndex(row=>row.me)
 return rank>0&&rank<=100?rank:null
}
export function reaction(d,roll=Math.random()){
 const affinity=d.bond/100
 const attention=Math.min(1,affinity+(1-affinity)/cfg.temperament[d.trait]*.35)
 if(d.bond>=80)return {kind:'come',ms:350+60*d.trait}
 if(d.bond<40&&roll>attention)return {kind:'distracted',ms:1600}
 return {kind:d.bond<40?'slow':'come',ms:Math.round((1.8-1.5*affinity)*1000*cfg.temperament[d.trait])}
}
export function mood(d,today){
 if(d.lastContact!==today)return d.bond>=40?'♡ 想你了':'☁ 觀望中'
 return d.bond>=80?'♥ 興高采烈':d.bond>=40?'♥ 開心':'♡ 放鬆'
}
export function trainerStats(c){
 const sum=key=>c.dogs.reduce((s,d)=>s+(d[key]||0),0)
 const runs=sum('runs'),wins=sum('wins'),podiums=sum('podiums')
 const trainings=c.dogs.reduce((s,d)=>s+4500-d.left,0)
 return {dogs:c.dogs.length,trainings,runs,wins,podiums,winRate:runs?wins*100/runs:0,topRate:runs?podiums*100/runs:0}
}
export function courseBoard(c,id){
 return c.dogs.filter(d=>d.course?.[id]>0).sort((a,b)=>b.course[id]-a.course[id])
}
