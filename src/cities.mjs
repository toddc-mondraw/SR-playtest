// IDs persist in saved results. Difficulty selects the V4 opponent curve.
// 016: spot is the plate position on the city map, in percent of the map section [left, top].
export const cities=[{
 id:'memphis',name:'Memphis',state:'TN',
 casino:{name:'River King',spot:[1,49]},
 venues:[
  {id:'river',plate:'asphalt',spot:[4,25],name:'ASPHALT',kind:'STREET CIRCUIT',zone:'Downtown',meters:150,surface:'Asphalt',curve:0,weather:'Clear',weights:[35,5,5,50,5],theme:'#994f32',difficulty:0,fee:2000},
  {id:'mill',plate:'steel',spot:[55,42],name:'STEEL FACTORY',kind:'RING',zone:'Industrial zone',meters:300,surface:'Steel',curve:50,weather:'Haze',weights:[40,15,25,10,10],theme:'#415e6d',difficulty:1,fee:3000},
  {id:'delta',plate:'mud',spot:[53,74],name:'MUDDY DELTA',kind:'DIRT TRACK',zone:'City edge',meters:450,surface:'Mud',curve:70,weather:'Light rain',weights:[10,15,45,10,20],theme:'#6b4426',difficulty:2,fee:4000}
 ]
}]
// 016: three reels, one line, G in and G out. Symbols follow casino-symbols.webp from left to right.
// Each reel draws by weight. Three alike pay `three`, exactly two alike pay `two`, times the bet.
// Average return is 92.2% and 21.7% of spins pay; tests/rules.mjs checks both over every outcome.
export const casinoGame={
 bets:[1000,5000,10000,50000],
 symbols:[
  {name:'777',weight:1,three:600},
  {name:'TROPHY',weight:2,three:80},
  {name:'HORSESHOE',weight:3,three:20},
  {name:'COINS',weight:3,three:25},
  {name:'DIAMOND COLLAR',weight:1,three:300},
  {name:'DOG TAG',weight:4,three:8,two:2},
  {name:'RACE FLAG',weight:4,three:10,two:2},
  {name:'STAR',weight:2,three:50}]
}
export function casinoPay(line){
 const [a,b,c]=line,{symbols}=casinoGame
 if(a===b&&b===c)return symbols[a].three
 const pair=a===b||a===c?a:b===c?b:-1
 return symbols[pair]?.two??0
}
export function casinoRoll(club,bet,rng=Math.random){
 if(!casinoGame.bets.includes(bet)||club.g<bet)return false
 const total=casinoGame.symbols.reduce((sum,s)=>sum+s.weight,0)
 const line=Array.from({length:3},()=>{
  let at=rng()*total
  return casinoGame.symbols.findIndex(s=>(at-=s.weight)<0)
 })
 const g=casinoPay(line)*bet
 club.g+=g-bet
 return club.roll={line,bet,g}
}
