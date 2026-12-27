// IDs persist in saved results. Difficulty selects the V4 opponent curve.
// 017: field is the average season points of the nine opponents (test values).
// 016: spot is the plate position on the city map, in percent of the map section [left, top].
export const cities=[{
 id:'memphis',name:'Memphis',state:'TN',
 casino:{name:'River King',spot:[1,49]},
 venues:[
  {id:'river',plate:'asphalt',spot:[4,25],name:'ASPHALT',kind:'STREET CIRCUIT',zone:'Downtown',meters:150,surface:'Asphalt',curve:0,weather:'Clear',weights:[35,5,5,50,5],theme:'#994f32',difficulty:0,field:1000,fee:2000},
  {id:'mill',plate:'steel',spot:[55,42],name:'STEEL FACTORY',kind:'RING',zone:'Industrial zone',meters:300,surface:'Steel',curve:50,weather:'Haze',weights:[40,15,25,10,10],theme:'#415e6d',difficulty:1,field:1150,fee:3000},
  {id:'delta',plate:'mud',spot:[53,74],name:'MUDDY DELTA',kind:'DIRT TRACK',zone:'City edge',meters:450,surface:'Mud',curve:70,weather:'Light rain',weights:[10,15,45,10,20],theme:'#6b4426',difficulty:2,field:1300,fee:4000}
 ]
}]
// 017: five reels, three rows, ten lines, G in and G out. Symbols follow casino-symbols.webp from left to right.
// Every cell draws by weight. Three or more alike from the left reel pay `pays` (3, 4, 5 alike) per line,
// in tenths of the bet. Average return is 92.0% and 20.2% of spins pay; tests/rules.mjs checks both.
export const casinoGame={
 bets:[1000,5000,10000,50000],reels:5,rows:3,
 symbols:[
  {name:'777',weight:1,pays:[500,1500,5000]},
  {name:'TROPHY',weight:2,pays:[100,300,2000]},
  {name:'HORSESHOE',weight:3,pays:[20,75,300]},
  {name:'COINS',weight:3,pays:[30,100,400]},
  {name:'DIAMOND COLLAR',weight:1,pays:[200,800,3000]},
  {name:'DOG TAG',weight:4,pays:[10,30,100]},
  {name:'RACE FLAG',weight:4,pays:[15,40,150]},
  {name:'STAR',weight:2,pays:[60,200,1000]}],
 // The row each line crosses on each reel, top row 0.
 lines:[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0]]
}
// grid holds the 15 symbols row by row. Returns every paying line.
export function casinoWins(grid){
 const {lines,reels,symbols}=casinoGame
 return lines.flatMap((rows,line)=>{
  const symbol=grid[rows[0]*reels]
  let count=1
  while(count<reels&&grid[rows[count]*reels+count]===symbol)count++
  return count<3?[]:[{line,symbol,count,pay:symbols[symbol].pays[count-3]/lines.length}]
 })
}
export function casinoRoll(club,bet,rng=Math.random){
 if(!casinoGame.bets.includes(bet)||club.g<bet)return false
 const total=casinoGame.symbols.reduce((sum,s)=>sum+s.weight,0)
 const grid=Array.from({length:casinoGame.reels*casinoGame.rows},()=>{
  let at=rng()*total
  return casinoGame.symbols.findIndex(s=>(at-=s.weight)<0)
 })
 const g=Math.round(casinoWins(grid).reduce((sum,w)=>sum+w.pay,0)*bet)
 club.g+=g-bet
 return club.roll={grid,bet,g}
}
