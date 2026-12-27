let next=0
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export function hound(d,action=''){
 const id='p'+next++,s=d.seed,h=s%360
 const fur=['#ad623c','#5e6166','#d3b18b','#955034','#9c8877'][(s>>6)%5]
 const eye=['#79fff8','#fff083','#c2f96a'][s%3],trim='hsl('+h+' 78% 56%)'
 const plate=d.stars===1?'#975538':'url(#'+id+')',metal='#26343a',ink='#101b20'
 const leg=(x,y,back,far)=>`<g transform="translate(${x} ${y})" opacity="${far?.77:1}">
 <g class="leg ${back!==far?'alt':''}">
 <path fill="${far?metal:fur}" d="${back?'M-9 -9 Q-27 2 -8 22 L9 37 -3 57 0 78 17 78 13 72 6 69 12 53 23 35 14 10Z':'M-10 -9 L-5 32 5 54 11 78 29 78 26 72 18 69 16 43 12 32 16 0Z'}"/>
 <path stroke="${ink}" stroke-width="3" fill="${plate}" d="${back?'M-2 54 13 46 6 70 16 73 18 79 -1 79Z':'M3 49 17 45 19 69 27 72 30 79 11 79Z'}"/>
 <circle cx="${back?6:10}" cy="52" r="5" fill="${ink}" stroke="${trim}" stroke-width="2"/>
 ${back||d.stage>2?'<path d="M-9 -5 L9 -7 17 30 7 36 -7 18Z" fill="'+plate+'" stroke="'+ink+'" stroke-width="2"/><path d="M2 8 L10 28" stroke="'+trim+'" stroke-width="4"/>':''}
 </g></g>`
 return `<svg class="dog ${action}" viewBox="0 0 328 184" role="img" aria-label="機械賽犬 ${d.id}">
 <defs><linearGradient id="${id}" x2=".3" y2="1"><stop stop-color="#e2d9be"/><stop offset=".34" stop-color="#859396"/><stop offset=".36" stop-color="#445259"/><stop offset=".83" stop-color="#18252a"/><stop offset="1" stop-color="#68767a"/></linearGradient></defs>
 <ellipse cx="161" cy="166" rx="119" ry="9" fill="#071014" opacity=".55"/>
 <g class="body" stroke="${ink}" stroke-width="2" stroke-linejoin="round">
 ${leg(93,83,true,true)}${leg(205,83,false,true)}
 <path class="tail" d="M88 66 Q55 48 37 84 T5 99 Q22 129 49 89 Q62 67 85 82Z" fill="${fur}"/>
 <path fill="${fur}" d="M69 90 Q63 49 118 54 L174 59 Q211 58 238 25 L267 49 234 94 Q220 132 178 106 Q141 83 106 99 L82 106Z"/>
 <path fill="#fff1cf" stroke="none" opacity=".77" d="M247 52 L259 54 230 97 Q220 115 196 111 L206 93Z"/>
 <path fill="${metal}" opacity=".85" stroke="none" d="M73 73 Q88 48 124 56 L171 61 147 ${69+s%23} 135 74 116 89 110 72Z"/>
 ${leg(79,85,true,false)}${leg(188,85,false,false)}
 <path fill="${plate}" d="M164 59 L190 51 213 57 223 80 207 102 182 97 171 82Z"/>
 <path fill="${trim}" d="M169 60 L192 54 209 60 213 69 179 74Z"/>
 <circle cx="197" cy="84" r="12" fill="${ink}" stroke="#a3aeac"/><circle cx="197" cy="84" r="7" fill="${eye}"/>
 ${repeat(d.stage,i=>'<path transform="translate('+(-i*18)+' 0)" fill="'+plate+'" d="M164 56 L151 54 144 72 155 81 164 74Z"/>')}
 ${d.stars<=2?'<path fill="#68361f" d="M174 76l12 5-5 9-8-5ZM75 87l11 5-2 12-9-4Z"/><path stroke="#db9458" d="M76 86l6 7m-9 2l10 5M176 74l7 8"/>':d.stars===5?`<path fill="${plate}" d="M68 56Q112 33 186 54L164 70 99 61Z"/><path fill="none" stroke="${eye}" stroke-width="4" style="filter:drop-shadow(0 0 4px ${eye})" d="M82 54L161 62 175 55M186 76l10 15 12-16"/>`:'<path stroke="#bdab94" d="M181 74l-5 6m10-6-7 9M151 60l-4 5"/>'}
 <path d="M210 43 L221 34 255 65 246 79Z" fill="${trim}"/>
 <g class="head"><path fill="${fur}" d="M225 38 L${210+10*d.breed} 5 247 22 259 6 263 22 277 29 284 41 318 45 310 60 282 66 257 61 243 54Z"/>
 <path d="M233 30 L224 17 246 27 M261 53 L309 55 298 62 271 63Z" fill="#efd5af" stroke="none"/>
 <path fill="${d.stage>=4?plate:metal}" d="M234 38 L258 22 278 32 287 44 269 51 258 47 244 54Z"/>
 <path d="M260 36 L278 38 271 43 265 42Z" fill="${eye}" stroke="none"/>
 <path fill="${ink}" d="M306 44 L319 45 314 53 307 52Z"/>
 <circle cx="245" cy="41" r="7" fill="${plate}"/><circle cx="245" cy="41" r="3" fill="${trim}"/>
 </g></g></svg>`
}
export function scene(d,yard=false){
 return `<div class="scene ${yard?'yard':''}"><svg class="land" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#55848b"/><stop offset=".48" stop-color="#ffd999"/><stop offset=".74" stop-color="#db7443"/></linearGradient>
 <linearGradient id="floor" x2=".15" y2="1"><stop stop-color="#ae7951"/><stop offset="1" stop-color="#252b2b"/></linearGradient></defs>
 <path fill="url(#sky)" d="M0 0H400V240H0Z"/><circle fill="#fff2bb" cx="295" cy="88" r="31"/>
 <path fill="#bd714f" d="M0 122L44 72 109 110 156 95 199 129 274 109 282 97 326 97 355 113 400 63V184H0Z"/>
 <path fill="#744837" d="M0 148L103 121 200 147 307 122 360 126 377 89 400 82V184H0Z"/>
 ${repeat(5,i=>'<path stroke="#392c26" fill="none" stroke-width="2" transform="translate('+(350-i*24)+' 148) scale('+(1-i*.17)+')" d="M0 0V-85M-11 -72H11M-5 -72 Q-19 -54 -29 -60"/>')}
 <path fill="url(#floor)" d="M0 147H400V240H0Z"/>
 ${yard?repeat(28,i=>'<path fill="#563e32" transform="translate('+i*15+' 117)" d="M0 45V0L6 -6 13 0V45Z"/>')+'<path stroke="#af8155" stroke-width="6" d="M0 130H400M0 149H400"/>':
 `<path fill="#192326" d="M0 0H400V27H0ZM0 0H113V175H0ZM369 0H400V171H369Z"/>
 ${repeat(5,i=>'<path stroke="#485051" stroke-width="3" d="M0 '+i*6+'h400"/>')}
 <path fill="#473932" d="M0 38H99V167H0Z"/><path stroke="#1c2222" stroke-width="8" d="M19 39V155M79 39V155M0 105H102M0 68H102"/>
 <path stroke="#e69a50" stroke-width="3" d="M114 28V162M369 28V162M3 43H93"/>
 <text x="32" y="97" font-size="30" font-weight="900" fill="#ffc579">07</text>
 <path fill="#22282a" d="M3 114H85V175H3Z"/>${repeat(4,i=>'<path stroke="#985237" stroke-width="9" d="M8 '+(121+i*13)+'H79"/>')}
 <path stroke="#192326" stroke-width="4" d="M179 26V50"/><path fill="#22292b" d="M153 58L168 45H189L204 58Z"/><path stroke="#fff0af" stroke-width="4" d="M155 59H202"/>
 <defs>
 <radialGradient id="warm"><stop stop-color="#fff7bd"/><stop offset=".24" stop-color="#ffb343" stop-opacity=".64"/><stop offset="1" stop-color="#e87b25" stop-opacity="0"/></radialGradient>
 <filter id="rust"><feTurbulence baseFrequency=".28" numOctaves="3" seed="7"/><feColorMatrix values=".9 0 0 0 0 .4 0 0 0 0 .22 0 0 0 0 0 0 0 1 0"/></filter></defs>
 <path fill="#231b16" opacity=".38" d="M0 0H400V240H0Z"/>
 <path fill="#241f1b" d="M113 27H369V58H113Z"/>
 <g transform="translate(254 7) rotate(-3)"><rect width="110" height="38" rx="3" stroke="#b27743" stroke-width="3" fill="#522919"/>
 <text x="55" y="23" text-anchor="middle" font-size="17" font-weight="900" fill="#f8bd79">★  P I T  ★</text>
 <path stroke="#e09963" d="M10 29H100"/></g>
 <path d="M3 173Q17 158 41 168T99 177L47 189 14 181ZM289 198L355 182 395 189 349 197Z" fill="#161919" opacity=".8"/>
 <rect width="400" height="240" filter="url(#rust)" opacity=".38" style="mix-blend-mode:overlay"/>
 <ellipse cx="202" cy="181" rx="152" ry="24" fill="#191b1b" stroke="#795637" stroke-width="6"/>
 <ellipse cx="202" cy="180" rx="143" ry="20" fill="#41362d" stroke="#d79348" stroke-dasharray="51 5 5 5"/>
 <path opacity=".24" fill="#ffca79" d="M155 61H202L310 194H44Z"/>
 <ellipse cx="179" cy="61" rx="86" ry="70" fill="url(#warm)"/>
 <path stroke="#fff4c9" stroke-width="4" d="M155 59H202"/>`}
 ${repeat(9,i=>'<path stroke="#302826" opacity=".4" d="M200 145L'+(i*100-200)+' 240"/>')}
 <path stroke="#ffbf6a" stroke-width="3" opacity=".6" d="M0 206H400M0 212H400"/>
 </svg><div class="actor">${hound(d)}</div><i class="fly">✦</i></div>`
}

// 010: Muse dog atlases. Each type owns a 1600px 2x2 sheet; face and body share the same cell.
const breeds=['inferno','volt','onyx','rush','ghost']
// [x, y, size] inside an 800px cell. Face crops stay clear of printed captions and frames.
const faces=[
 [[0,20,760],[20,35,720],[40,20,760],[45,10,755]],
 [[100,0,620],[90,0,620],[110,0,620],[100,0,620]],
 [[70,30,700],[45,25,700],[40,20,700],[85,0,700]],
 [[120,45,640],[30,45,640],[95,15,640],[60,14,640]],
 [[100,5,640],[85,5,640],[90,0,640],[70,0,640]]]
// Body crops are bottom-aligned to the paws so every dog stands on the same line.
const bodies=[
 [[0,25,766],[0,25,766],[40,23,760],[35,20,765]],
 [[0,14,772],[0,14,774],[0,6,771],[0,7,771]],
 [[9,20,759],[7,12,765],[12,20,757],[9,21,756]],
 [[76,73,687],[0,76,684],[76,39,688],[0,52,677]],
 [[11,28,760],[28,32,756],[9,25,755],[16,16,770]]]
// 016: running sheets share the cell grid. 017: [left, right, lowest paw] of each dog, so every one of them
// fills the width of its sprite.
const runs=[
 [[11,796,651],[11,799,643],[9,799,642],[9,799,627]],[[35,791,652],[23,787,644],[32,791,641],[24,786,640]],
 [[16,799,669],[19,799,629],[20,799,640],[16,799,617]],[[95,792,652],[24,717,663],[92,793,635],[18,717,624]],
 [[19,778,691],[31,780,666],[22,776,650],[22,775,688]]].map(row=>row.map(([l,r,paws])=>[l,paws-(r-l),r-l]))
// Cells whose full-body art faces left. The yard mirrors them so movement reads correctly.
const leftward=[[2,3],[],[],[],[1,3]]
// Derived from the saved seed only, so existing saves need no migration.
export function look(d){
 const s=d.seed??d.id
 return {cell:s%4,hue:(s>>2)%17-8,light:94+(s>>7)%13}
}
function crop(d,file,windows,masked){
 const {cell,hue,light}=look(d),[x,y,size]=windows[d.type][cell]
 const at=(offset,index)=>+((offset+800*index)/(1600-size)*100).toFixed(3)+'%'
 const position=at(x,cell%2)+' '+at(y,cell>>1),scale=+(160000/size).toFixed(3)+'%'
 const image=name=>`url(design/assets/${name}-${breeds[d.type]}.webp)`
 return `<span class="art" style="background-image:${image(file)};background-position:${position};background-size:${scale};`+
  (masked?`mask-image:${image(file+'-mask')};mask-position:${position};mask-size:${scale};`:'')+
  `filter:hue-rotate(${hue}deg) brightness(${light}%)"></span>`
}
const label=d=>`role="img" aria-label="Dog ${d.id}" data-cell="${look(d).cell}"`
export const face=d=>`<span class="dog face" ${label(d)}>${crop(d,'portraits',faces)}</span>`
// Every running pose faces left, so the treadmill mirrors it.
export const dash=d=>`<span class="dog full left" ${label(d)}>${crop(d,'running',runs,true)}</span>`
export function body(d,action=''){
 const left=leftward[d.type].includes(look(d).cell)?'left':''
 return `<span class="dog full ${left} ${action}" ${label(d)}>${crop(d,'fullbody',bodies,true)}</span>`
}
