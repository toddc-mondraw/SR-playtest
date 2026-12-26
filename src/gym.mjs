// 015: the treadmill stage. One clock drives streaks and dog, so pace changes never jump.
// 016: the scene is treadmill-bg.webp. The standing pose is shown at rest and the running pose while spinning.
const paces={walk:[1,3],run:[4,17],sprint:[9,34]}
export const stageView=(standing,running,label,left)=>`<section class="tread" data-pace="walk">
 <div class="streaks"><i></i></div><b class="mph"></b>
 <div class="runner"><div class="idle">${standing}</div><div class="dash">${running}</div></div><div class="surge"></div>
 <div class="who">${label}</div><div class="rest"><b>${left}</b> SPINS LEFT</div></section>`
export function treadmill(root){
 const $=q=>root.querySelector(q),loop={iterations:Infinity}
 const strides=[
  $('.streaks i').animate([{transform:'none'},{transform:'translateX(-50%)'}],{...loop,duration:4200}),
  $('.dash').animate([
   {transform:'none'},{transform:'translateY(-4%) rotate(-2.4deg)'},{transform:'translate(1%,-1%) rotate(1.8deg)'},{transform:'none'}],
   {...loop,duration:1500,easing:'ease-in-out'}),
  $('.idle').animate([{transform:'none'},{transform:'translateY(-1%) scaleY(1.012)'},{transform:'none'}],{...loop,duration:2600,easing:'ease-in-out'})]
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
