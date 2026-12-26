// 015: the treadmill stage. One clock drives scenery, belt and dog, so pace changes never jump.
const paces={walk:[1,3],run:[4,17],sprint:[9,34]}
export const stageView=(dog,label,left)=>`<section class="tread" data-pace="walk">
 <div class="flow"><i></i><i></i><i></i><i></i></div><div class="streaks"></div>
 <div class="mill"><b class="mph"></b><i class="post"></i><div class="belt"><u></u></div></div>
 <div class="runner">${dog}</div><div class="surge"></div>
 <div class="who">${label}</div><div class="rest"><b>${left}</b> SPINS LEFT</div></section>`
export function treadmill(root){
 const $=q=>root.querySelector(q),loop={iterations:Infinity}
 const strides=[
  $('.flow').animate([{transform:'none'},{transform:'translateX(-50%)'}],{...loop,duration:26000}),
  $('.belt u').animate([{transform:'none'},{transform:'translateX(-60px)'}],{...loop,duration:1400}),
  $('.runner').animate([
   {transform:'translateX(-50%) rotate(0)'},{transform:'translate(-50%,-2.5%) rotate(-1.6deg)'},
   {transform:'translate(-49%,0) rotate(.4deg)'},{transform:'translate(-50%,-1.2%) rotate(1.4deg)'},{transform:'translateX(-50%) rotate(0)'}],
   {...loop,duration:1500,easing:'ease-in-out'})]
 const pace=name=>{
  const [rate,mph]=paces[name]
  root.dataset.pace=name;$('.mph').textContent=mph+' MPH'
  strides.forEach(a=>a.updatePlaybackRate(rate))
 }
 pace('walk')
 return {pace,
  // A bonus line lights the dog's hardware in the colour of that stat.
  surge(stat){
   root.style.setProperty('--surge','var(--stat'+stat+')')
   for(const el of [$('.surge'),$('.runner')])el.classList.remove('lit')
   void root.offsetWidth
   for(const el of [$('.surge'),$('.runner')])el.classList.add('lit')
  }}
}
