// 013: how each temperament answers the same interaction. Temperament is never named in the UI.
// Rows follow rules.traits: 0 aggressive, 1 clingy, 2 steady, 3 shy, 4 lively.
// call and disc hold one line per bond tier: stranger, familiar, trusted, devoted.
export const voice=[
 {call:["Fine. What's the race?","On it. Keep up.","Already here. You're slow.","You call, I win. Every time."],
  ignored:'Busy. Training.',
  disc:['Mine now.','Got it. Not giving it back.','You want it? Take it.','Best of three. Pull.'],
  liked:"Okay. That's the spot. Don't stop.",neutral:'Quick one. Then we run.',disliked:'Not there. Hands off.',
  food:'Fuel. Good. Next.',
  far:"I'll rest when I've won. Over here.",near:'Five minutes. Then again.',
  hold:'Come and take it.',won:'You got lucky. Rematch.',lost:'Too slow. My disc.',
  ask:'One more lap. This time I win it.'},
 {call:['You mean me? Coming!','Here! Right here!',"Don't go that far again.",'Never left your side.'],
  ignored:'Wait, was that for me?',
  disc:['Here. Now stay.','Brought it back. To you.','Throw it short this time.',"Disc's nice. You're better."],
  liked:'Right there. Stay all day.',neutral:'Good. Closer.',disliked:"Not there. Still, don't leave.",
  food:'Eat with me?',
  far:'I can still see you from here.',near:'Leaning on you. Deal with it.',
  hold:'Pull with me. Stay close.',won:'You keep it. I keep you.',lost:'I won? Here, have it back.',
  ask:'Stay a little longer today?'},
 {call:['I was heading that way anyway.','Walking. Not running.',"No rush. I'm here.",'Took my time. You waited. Good.'],
  ignored:"Heard you. Didn't say I'd come.",
  disc:['If nobody else will get it.',"Fetched. Don't make it a habit.",'There. Clean pickup.',"One more. Not that I'm counting."],
  liked:'...Keep going. Say nothing.',neutral:'Acceptable.',disliked:'Did I say you could?',
  food:"It'll do.",
  far:"This spot's mine. That one's yours.",near:"You're warm. That's the only reason.",
  hold:'If you insist.',won:'I let you have that one.',lost:'Never in doubt.',
  ask:"I wasn't waiting for you. Heading out?"},
 {call:['Is it safe?','Okay... coming.',"It's you. Good.",'I know that voice.'],
  ignored:'Maybe if I stay still...',
  disc:['Whoa! What was that?','It moves fast...',"It's just the disc. Okay.",'Got it. Barely flinched.'],
  liked:"That's... really nice.",neutral:'Slow. Okay.',disliked:'Too much. Too much.',
  food:'For me? You sure?',
  far:"I'll be over here.",near:'Quiet here with you.',
  hold:'Gentle, okay?',won:'Good. You hold it.',lost:'I... won? I won.',
  ask:'Heard something out there. Come with me?'},
 {call:['What is it? What is it?','Whoa, brakes!',"Found you! What's next?",'Beat you here. What now?'],
  ignored:'Hang on. A bug.',
  disc:['It flies?!','Air time!','Did you see that catch?','Higher! Throw it higher!'],
  liked:'Oh! What was that? Again!',neutral:'Hm. Interesting.',disliked:'Nope. Weird feeling.',
  food:"What's in this one?",
  far:'Just watching the sky from here.',near:'What do you dream about?',
  hold:'Ooh, it pulls back!',won:'How did you do that?',lost:'So that is how it works!',
  ask:"What just flew past? Let's go look."}]

// Each observation unlocks at [counter, count]. Every trigger stays reachable at any bond level.
const common=[['calls',1],['calls',5],['discs',1],['discs',4],['foods',2],['rests',1],['rests',3],['bond',60]]
const triggers=voice.map((v,trait)=>trait?common:common.map(t=>t[0]==='foods'?['tugs',1]:t))
export const observations=[
 ['Comes in a straight line. Nothing gets in the way.','Treats every call like a starting gun.','Refuses to drop the disc. Ever.','Keeps score. Always ahead, apparently.','Pulls harder when losing.','Rests with one eye on the gate.','Falls asleep first. Would never admit it.','Saves the last sprint for you.'],
 ['Runs the whole way when you call.','Stops only when touching your boots.','Brings the disc to your feet, not your hand.','Watches you more than the disc.','Eats faster if you stay close.','Needs to lean on something. Usually you.','Moves over when you move over.','Waits at the gate before you get there.'],
 ['Walks over. Never runs.','Shows up late, but always shows up.','Jogs out, jogs back. No wasted steps.','Sets the disc down neatly every time.','Pretends not to care about dinner.','Picks a resting spot and defends it.','Lies down closer each time. Denies it.','Looks back to check you are following.'],
 ['Checks the corners before coming over.','Comes faster when it is quiet.','Jumps back from the disc, then goes in anyway.','Flinches less with every throw.','Waits for you to step back before eating.','Rests where every exit is visible.','Sleeps deeper when you are around.','Steps in front of you when something moves.'],
 ['Overshoots, brakes, comes back.','Takes a new route on every call.','Leaves the ground for every catch.','Studies the disc like it might talk.','Sniffs the label before the food.','Rests, but the ears keep moving.','Twitches while dreaming. Probably running.','Shows you everything worth finding.']]
// Preference notes: favourite spot, spot to avoid, favourite food, favourite disc.
export const discoveries=[
 ['Drops the act when you scratch the {spot}.','Shakes off any hand on the {spot}.','Runs hotter on canned food.','Would trade a meal for the disc.'],
 ['Melts when you scratch the {spot}.','Goes quiet if you touch the {spot}.','Canned food means you are staying.','Carries the disc around when you leave.'],
 ['Allows {spot} scratches. Wants more.','Walks off if you touch the {spot}.','Hears a can open from across the lot.','Keeps the disc close. Says nothing.'],
 ['Relaxes once you find the {spot}.','Freezes when touched on the {spot}.','Comes out of hiding for canned food.','Trusts the disc more than strangers.'],
 ['Leans in for {spot} scratches, every time.','Wriggles away from hands on the {spot}.','Investigates every can. Finishes every can.','Has a theory about the disc. Keeps testing it.']]

export const spots=['chin','head','back']
export const newLog=()=>({calls:0,discs:0,foods:0,rests:0,tugs:0,liked:false,disliked:false,item:false})
export const tier=d=>d.bond>=80?3:d.bond>=50?2:d.bond>=20?1:0
// Hidden preferences come from the seed. Every dog has a favourite spot; two in three also favour an item.
export function likes(d){
 const s=d.seed??d.id,liked=(s>>11)%3,disliked=(liked+1+(s>>13)%2)%3
 return {liked,disliked,item:['food','disc',null][(s>>14)%3]}
}
export const touch=(d,spot)=>{const l=likes(d);return spot===l.liked?'liked':spot===l.disliked?'disliked':'neutral'}
export function notes(d){
 const log=d.log??newLog(),l=likes(d),say=(k,spot)=>discoveries[d.trait][k].replace('{spot}',spots[spot])
 return [
  ...observations[d.trait].map((text,i)=>{
   const [key,need]=triggers[d.trait][i]
   return {id:'o'+i,text,open:(key==='bond'?d.bond:log[key])>=need}
  }),
  {id:'liked',text:say(0,l.liked),open:log.liked,secret:true},
  {id:'disliked',text:say(1,l.disliked),open:log.disliked,secret:true},
  ...(l.item?[{id:'item',text:say(l.item==='food'?2:3),open:log.item,secret:true}]:[])]
}
// Tug: the marker sweeps 0..100 and back. The aim is to stop it inside the zone.
export const tug={zone:[41,59],sweep:1100,win:3,lose:2}
// Chance of clamping down on a caught disc, by temperament. The Tug button works for every dog.
export const grip=[.85,.25,.2,.15,.3]
export const holds=(d,rng=Math.random)=>rng()<grip[d.trait]
export const tugHit=at=>at>=tug.zone[0]&&at<=tug.zone[1]
