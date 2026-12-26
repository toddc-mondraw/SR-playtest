// 015: recruit sequence. The partner walks to the open rig, is scanned and fitted, then steps out.
// Positions are fractions of sanctuary-bg-v2.webp (1008 x 2128); y is where the paws touch the floor.
const start=[.51,.665],dock=[.775,.605],ratio=2128/1008,zoom=2.2,far=.58
const plates=[[64,47],[41,44],[73,30],[22,73],[69,80],[55,58]]
export const beats={walk:1500,dolly:850,scan:1300,fit:260,open:420,reveal:620,star:170,hold:1100}
const ellipses='<svg class="scanner" viewBox="0 0 200 150">'+[0,1,2].map(()=>'<ellipse cx="100" cy="75" rx="92" ry="20"/>').join('')+'</svg>'
const burst='<svg class="burst" viewBox="-50 -50 100 100"><path d="'+Array.from({length:14},(_,i)=>{
 const a=i*Math.PI/7,r=i%2?26:48
 return `M${(6*Math.cos(a)).toFixed(1)} ${(6*Math.sin(a)).toFixed(1)}L${(r*Math.cos(a)).toFixed(1)} ${(r*Math.sin(a)).toFixed(1)}`
}).join('')+'"/></svg>'
export const partner='<span class="partner"></span>'
// shape: outline shown until the rig opens. verdict: markup for type and stars, one <i> per star.
export async function assemble({shape,dog,verdict,note},onSkip){
 const rig=document.createElement('button')
 rig.className='assembly';rig.dataset.a='skip';rig.setAttribute('aria-label','Skip')
 rig.innerHTML=`<span class="cam"><span class="pup"><span class="outline">${shape}</span>${ellipses}
 ${plates.map(([x,y])=>`<i class="plateParts" style="left:${x}%;top:${y}%"></i>`).join('')}${burst}</span></span>
 <span class="glare"></span><span class="debut">${dog}</span><span class="verdict">${verdict}</span>
 <span class="caption"></span><small>TAP TO SKIP</small>`
 document.body.append(rig)
 const $=q=>rig.querySelector(q),$$=q=>[...rig.querySelectorAll(q)]
 const w=rig.clientWidth,h=rig.clientHeight,W=Math.max(w,h/ratio),H=W*ratio,x0=(w-W)/2,y0=(h-H)/2
 const cam=$('.cam'),pup=$('.pup'),caption=$('.caption')
 Object.assign(cam.style,{width:W+'px',height:H+'px',left:x0+'px',top:y0+'px'})
 const at=([x,y],scale)=>({left:x*100+'%',top:y*100+'%',transform:`translate(-50%,-100%) scale(${scale})`})
 const go=(el,frames,duration,rest={})=>el.animate(frames,{duration,fill:'forwards',easing:'ease-in-out',...rest}).finished
 const phase=(name,text)=>{rig.dataset.phase=name;caption.textContent=text}
 let skip
 const skipped=new Promise(resolve=>skip=resolve)
 onSkip(skip)
 async function play(){
  phase('walk',note)
  go($('.outline'),Array.from({length:13},(_,i)=>({transform:`translateY(${i%2?-2.4:0}%) rotate(${i%2?1.2:-.6}deg)`})),beats.walk)
  const push=Math.max(w-x0-zoom*W,w/2-x0-zoom*W*dock[0])
  await Promise.all([
   go(pup,[at(start,1),at(dock,far)],beats.walk),
   go(cam,[{transform:'none'},{transform:`translate(${push}px,${h*.56-y0-zoom*H*dock[1]+h*.08}px) scale(${zoom})`}],beats.dolly,{delay:beats.walk-beats.dolly*.6})])
  phase('scan','READING STRENGTHS')
  await Promise.all($$('.scanner ellipse').map((el,i)=>go(el,[
   {transform:'translateY(66px)',opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{transform:'translateY(-62px)',opacity:0}],beats.scan-240,{delay:i*120})))
  phase('fit','FITTING CHOSEN ENHANCEMENTS')
  for(const [i,plate] of $$('.plateParts').entries()){
   const [x,y]=plates[i]
   await go(plate,[{transform:`translate(-50%,-50%) translate(${i%2?70:-70}px,-90px) rotate(${i%2?80:-80}deg) scale(1.5)`,opacity:0},{opacity:1,offset:.3},{transform:'translate(-50%,-50%)',opacity:1}],beats.fit,{easing:'cubic-bezier(.6,0,.9,.5)'})
   Object.assign($('.burst').style,{left:x+'%',top:y+'%'})
   go($('.burst'),[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(1) rotate(20deg)',opacity:0}],220,{fill:'none'})
  }
  phase('open','')
  await go($('.glare'),[{opacity:0},{opacity:1}],beats.open,{easing:'ease-in'})
  phase('reveal','')
  go($('.glare'),[{opacity:1},{opacity:0}],700)
  await go($('.debut'),[{transform:'translate(-50%,-6%) scale(.55)',filter:'brightness(3)'},{transform:'translate(-50%,0)',filter:'brightness(1)'}],beats.reveal,{easing:'cubic-bezier(.2,.8,.3,1)'})
  for(const star of $$('.verdict i'))await go(star,[{transform:'scale(2.6)',opacity:0},{transform:'none',opacity:1}],beats.star)
  await new Promise(resolve=>setTimeout(resolve,beats.hold))
 }
 try{await Promise.race([play(),skipped])}finally{rig.remove()}
}
