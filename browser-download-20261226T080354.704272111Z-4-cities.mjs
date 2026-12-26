// IDs persist in saved results. Difficulty selects the V4 opponent curve.
export const cities=[{
 id:'memphis',name:'Memphis',theme:'#ffbc69',
 casino:{name:'River King',accent:'#fbc971',felt:'#124540'},
 venues:[
  {id:'river',name:'河港直道',meters:150,surface:'柏油',curve:0,weather:'晴朗',weights:[35,5,5,50,5],theme:'#994f32',difficulty:0,fee:2000},
  {id:'mill',name:'鋼廠環道',meters:300,surface:'鋼板',curve:50,weather:'薄霧',weights:[40,15,25,10,10],theme:'#415e6d',difficulty:1,fee:3000},
  {id:'delta',name:'三角洲彎道',meters:450,surface:'泥地',curve:70,weather:'小雨',weights:[10,15,45,10,20],theme:'#35594c',difficulty:2,fee:4000}
 ]
}]
export function casinoRoll(club,rng=Math.random){
 const symbols=Array.from({length:3},()=>Math.floor(rng()*5))
 const g=[1500,500,100][new Set(symbols).size-1]
 club.g+=g
 return club.roll={symbols,g}
}
