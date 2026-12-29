'use strict'
const app=document.getElementById('app'), solo=library.length===1
const mark=(path,w=18)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="'+path+'"/></svg>'
const right=mark('M3 12H20M13 5l7 7-7 7'), left=mark('M21 12H4M11 5l-7 7 7 7')
const logo=mark('M2 4Q7 3 12 7Q17 3 22 4V19Q17 18 12 21Q7 18 2 19ZM12 7V21',30)
const url=(book,i=1,n=0)=>'#'+book.id+'/'+i+(n?'/'+n:'')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const button=(go,label,attr='')=>go?'<a href="'+go+'" '+attr+'>'+label+'</a>':'<button type="button" disabled>'+label+'</button>'
let clean=false, current=null, returnTo='', last='', saveY=0
function notes(s,extra=""){
 return '<figcaption><div class="info"><b>'+s.code+'</b><span class="angle">'+esc(s.angle)+'</span>'+extra+'</div><div class="notes">'+
 (s.cue?'<p>'+esc(s.cue)+'</p>':'')+(s.vo?'<p class="vo"><small>旁白</small>'+esc(s.vo)+'</p>':'')+'</div></figcaption>'
}
function toggle(){
 return '<button id="toggle" aria-pressed="'+clean+'">'+(clean?'显示笔记':'只看画面')+'</button>'
}
// Each cut uses a permanent link number. Display codes follow reading order instead.
const studies = [[["环口的几秒","盯住环口，等袖子从另一边出来。",26,27,28],["戒指的去向","先认准戒面，再看手指上的浅痕。",29,30,31]],
 [["换管","看两个金属接头之间那道缝。",36,37],["气流改道","沿着同一股白线，看金叶把它引向哪里。",42,43]],
 [["相差一秒","先看左边的灯，再看右边的指尖。",8,9],["等灯的人","手指没动。看窗影走了多远。",10,11]],
 [["两次拥抱","留意搭在对方肩上的那只手。",26,47]],
 [["空出来的位置","先别看右边。留意埃德蒙什么时候抬起了头。",31,33,34]],
 [["厨房的两面","用杯把认方向，再看画里是谁在说话。",8,16]],
 [["枝头的应答","先找那根细枝，再数下面的鸟。",17,18],["一点光","目光留在瞳孔的反光上，直到星星出现。",36,37,38]],
 [["指尖的记忆","从掌心的蛤壳，看到指尖下断开的年轮。",58,93,94],["轨道中央","沿着轨道走一圈，再回来看中心。",71,72]],
 [["门口的老师","老师始终站在门口。三次回到这间屋子，留意丹娜的手。",14,183,187]]]
const canStudy=b=>window.ShotStudy&&(b.id==='exhalation'||window.ShotPairs?.[b.id])
function studyLink(b,i,s){
 if(!canStudy(b))return ''
 if(b.id!=='exhalation')return '<button class="study-link" data-study="0" aria-haspopup="dialog">'+(s?'对照':'镜头对照')+'</button>'
 const group=s?studies[i-1].findIndex(([, , ...ids])=>ids.includes(s.seq)):0
 return group<0?'':'<button class="study-link" data-study="'+group+'" aria-haspopup="dialog">'+(s?'对照':'镜头对照')+'</button>'
}
function shotIndex(b,s) {
 if(!canStudy(b))return '<span>'+s.code+'</span>'
 if(b.id!=='exhalation')return '<button class="find-shot" aria-label="查找镜头，当前 '+s.code+'" data-study="-1" aria-haspopup="dialog"><span>'+s.code+'</span>'+mark('M5 9l7 7 7-7',15)+'</button>'
 const count=b.shots.filter(t=>t.i===s.i).length
 return '<button class="find-shot" aria-label="查找本篇镜头，当前 '+s.code+'，共 '+count+' 镜" data-study="-1" aria-haspopup="dialog"><span>'+Number(s.code.split('.')[1])+' / '+count+'</span>'+mark('M5 9l7 7 7-7',15)+'</button>'
}
function openStudy(b,i,group){
 const here=current?.seq
 if(b.id==='exhalation'){
  ShotStudy.open({shots:b.shots.filter(s=>s.i===i),groups:studies[i-1],here,
   group,find:group<0,label:b.names[i-1],book:b.id,
   select:n=>{if(n!==here)advance(url(b,i,n))}})
  return
 }
 const target=b.shots.find(s=>s.i===i && s.seq===here)||b.shots.find(s=>s.i===i)
 const items=b.shots.map(s=>({...s,keywords:b.names[s.i-1],chapter:b.id==='rama'?s.code.slice(0,2):null}))
 ShotStudy.launch(b.id,items,target.code,code=>{
  const s=b.shots.find(s=>s.code===code)
  if(!current||s!==target)advance(url(b,s.i,s.seq))
 },group<0)
}
// Keep the old scene and URL keys while displaying the full chapter's shot number.
for(const book of library){
 const numbers=new Map()
 for(const s of book.shots){
  if(book.id==='dune')s.code=s.file.split('/').pop().split('.')[0]
  if(book.id==='rama'){
   const ch=s.file.split('/').pop().slice(0,2)
   numbers.set(ch,(numbers.get(ch)||0)+1)
   s.code=ch+'.'+String(numbers.get(ch)).padStart(2,'0')
  }
 }
}
const hyperion={id:'hyperion',title:'海伯利安',author:'丹·西蒙斯',label:'全书',count:270,color:'#263454',cover:'hyperion/epilogue/images/E008.webp',page:'hyperion/'}
const fallOfHyperion={id:'fall-of-hyperion',title:'海伯利安的陨落',author:'丹·西蒙斯',label:'前二十七章',count:897,color:'#19433f',cover:'fall-of-hyperion/chapter-01/images/F002.webp',page:'fall-of-hyperion/'}
function shelf(){
 document.title='分镜书架'
 app.className='home'
 app.innerHTML='<header class="top"><h1 class="brand">'+logo+'分镜书架</h1><a class="link" href="https://github.com/DolomitiAugust/library">GitHub '+mark('M6 18L18 6M6 6H18V18',16)+'</a></header>'+
 '<div class="shelf">'+[...library,hyperion,fallOfHyperion].map(b=>'<a class="volume" href="'+(b.page||(b.id==='dune'?'dune/01-dune/':url(b)))+'" aria-label="阅读'+b.title+'"><div class="cover" style="--jacket:'+b.color+'"><h2 class="'+(b.title.length<=2?'short':'')+'">'+b.title+'</h2><img src="'+b.cover+'" alt=""><span>'+b.author+'</span></div><div class="meta"><b data-title="'+b.title+'">'+b.label+'　·　'+(b.count||b.shots.length)+' 镜</b>'+right+'</div></a>').join('')+'</div>'
}
function chapter(b,i){
 const rs=b.shots.filter(s=>s.i===i)
 app.className=clean?'clean':''
 const edition=b.id==='exhalation'?'<a class="reading" href="'+(solo?'':'ted-chiang/exhalation/')+'read/'+String(i).padStart(2,'0')+'.html">读正文 '+right+'</a>':canStudy(b)?'<button class="study-link" data-study="-1" aria-haspopup="dialog">找镜头</button>':''
 const choice='<label class="switch"><span>目录</span><select aria-label="选择篇目" id="pick">'+b.names.map((n,k)=>'<option value="'+(k+1)+'" '+(k+1===i?'selected':'')+'>'+('0'+(k+1)).slice(-2)+'　'+esc(n)+'</option>').join('')+'</select>'+mark('M5 9l7 7 7-7')+'</label>'
 const back=solo?'<span class="brand">'+b.title+'</span>':button('#home',left+'书架','class="link"')
 const links=b.links.map(t=>'<a href="'+t[1]+'" '+(t[1].endsWith('.epub')?'download':'')+'>'+t[0]+'</a>').join('')
 app.innerHTML='<header class="top">'+back+'<div class="actions">'+choice+toggle()+'</div></header>'+
 '<section class="essay"><h1>'+esc(b.names[i-1])+'</h1><span class="reading-meta"><span class="footnote">'+b.title+'</span>'+studyLink(b,i)+edition+'</span></section>'+
 '<section class="grid">'+rs.map((s,n)=>'<figure class="frame" id="shot'+s.seq+'"><button type="button" aria-label="放大 '+s.code+' '+esc(s.title)+'" data-go="'+url(b,i,s.seq)+'"><img src="'+s.file+'" alt="'+esc(s.title)+'" style="--ratio:'+s.ratio+'" '+(n<2?'':'loading="lazy"')+'></button>'+notes(s)+'</figure>').join('')+'</section>'+
 '<nav class="nav">'+(i>1?button(url(b,i-1),left+'上一'+b.unit):'<span></span>')+'<button id="up">回到顶部</button>'+(i<b.names.length?button(url(b,i+1),'下一'+b.unit+right):button(solo?url(b):'#home',(solo?'回到开篇':'回到书架')+right))+'</nav>'+
 '<div class="downloads">'+links+'</div><p class="footnote">旁白按小说情节另写。</p>'
 document.getElementById('pick').onchange=e=>location.hash=url(b,+e.target.value)
 document.getElementById('up').onclick=()=>window.scrollTo(0,0)
}
// Keep just the open frame and its neighbours decoded for immediate swipes.
const pictures = new Map()
function picture(s) {
 if (!pictures.has(s.file)) {
  const image = new Image()
  image.alt = s.title
  image.src = s.file
  pictures.set(s.file,image)
 }
 return pictures.get(s.file)
}
function focusShot(b,s){
 const idx=b.shots.indexOf(s)
 const route=t=>t?url(b,t.i,t.seq):''
 const prev=route(b.shots[idx-1]), next=route(b.shots[idx+1])
 const state={prev,next,close:url(b,s.i),seq:s.seq}
 current=state
 app.className='single'+(clean?' clean':'')
 let focus=app.querySelector('.focus')
 if(!focus){
  app.innerHTML='<article class="screen"><header class="top">'+button(state.close,left+'分镜','class="link"')+'<span class="booktitle"></span><div class="actions">'+toggle()+'</div></header><figure class="focus"></figure><nav class="pager"></nav></article>'
  focus=app.querySelector('.focus')
  let x=null,y
  focus.ontouchstart=e=>{
   const a=e.touches[0]
   x=e.touches.length===1 && a.clientX>22 && a.clientX<innerWidth-22 ? a.clientX : null
   y=a.clientY
  }
  focus.ontouchcancel=()=>{x=null}
  focus.ontouchend=e=>{
   if(x==null || e.touches.length || (window.visualViewport && visualViewport.scale>1.05))return
   const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
   x=null
   if(Math.abs(dx)>Math.max(42,1.5*Math.abs(dy)))advance(dx>0?current.prev:current.next)
  }
 }
 const neighbours=b.shots.slice(Math.max(0,idx-1),idx+2)
 for(const file of pictures.keys()) if(!neighbours.some(a=>a.file===file))pictures.delete(file)
 const img=picture(s)
 const show=()=>{
  if(current!==state)return
  app.querySelector('.booktitle').textContent=b.names[s.i-1]
  focus.replaceChildren(img)
  focus.insertAdjacentHTML('beforeend',notes(s,studyLink(b,s.i,s)))
  if(!navigator.connection?.saveData) for(const a of neighbours)picture(a)
 }
 app.querySelector('.top .link').href=state.close
 app.querySelector('.pager').innerHTML=button(prev,left+'上一镜')+shotIndex(b,s)+button(next,'下一镜'+right)
 if(!focus.firstChild || (img.complete && img.naturalWidth))show()
 else img.decode().then(show,show)
}
function advance(h){
 if(!h)return
 if(!current){history.pushState({fromGrid:true},'',h);render();return}
 // A reading session takes one history entry even after many turns.
 if(h===current.close && h===returnTo && history.state?.fromGrid){
  history.back()
  return
 }
 history.replaceState(h===current.close?null:history.state,'',h)
 render()
}
function render(){
 window.ShotStudy?.close()
 let [id,sect,num]=location.hash.slice(1).split('/')
 if(!solo&&id==='fall-of-hyperion'){
  const lengths=[18,18,24,24,24,27,30,30,33,18,36,18,30,36,36,36,33,42,36,45,42,42,42,51,54,36,36],chapter=Number(sect)-1,shot=Number(num)
  const first=lengths.slice(0,chapter).reduce((sum,n)=>sum+n,0)
  const frame=Number.isInteger(shot)&&shot>=1&&shot<=lengths[chapter]?shot:1
  location.replace(fallOfHyperion.page+(lengths[chapter]?'#F'+String(first+frame).padStart(3,'0'):''))
  return
 }
 if(!solo&&id==='hyperion'){
  const p=[{"tag":"H","n":18},{"tag":"P","n":36},{"tag":"K","n":36},{"tag":"S","n":36},{"tag":"R","n":36},{"tag":"J","n":42},{"tag":"M","n":48},{"tag":"E","n":18}][+sect-1]
  location.replace('hyperion/'+(p?'#'+p.tag+String(+num>0&&+num<=p.n?+num:1).padStart(3,'0'):''))
  return
 }
 const b=library.find(t=>t.id===id)||(solo?library[0]:null)
 const old=current
 current=null
 if(!b){pictures.clear();shelf();window.scrollTo(0,0);last='';return}
 const i=b.names[+sect-1]?+sect:1
 const s=b.shots.find(a=>a.i===i&&a.seq===+num)
 document.title=b.names[i-1]+' · '+b.title
 if(s){
  if(!old){returnTo=last;saveY=window.scrollY}
  focusShot(b,s)
  window.scrollTo(0,0)
 }else{
  pictures.clear()
  chapter(b,i)
  if(old&&old.close===url(b,i)){
   const f=document.getElementById('shot'+old.seq)
   if(f){
    // Safari can restore the grid's *old* scroll offset after hashchange.
    // Keep the last viewed frame visible after the history traversal settles.
    let cancelled=false
    const stop=()=>{cancelled=true}
    const align=()=>{
     if(cancelled||!f.isConnected)return
     const rect=f.getBoundingClientRect()
     if(rect.top < -1 || rect.bottom > innerHeight+1)
      window.scrollBy(0,rect.top+(rect.height-innerHeight)/2)
    }
    if(returnTo===url(b,i))window.scrollTo(0,saveY)
    f.querySelector('button').focus({preventScroll:true})
    align()
    addEventListener('touchstart',stop,{once:true,passive:true})
    addEventListener('wheel',stop,{once:true,passive:true})
    requestAnimationFrame(()=>requestAnimationFrame(align))
    setTimeout(()=>{
     align()
     removeEventListener('touchstart',stop)
     removeEventListener('wheel',stop)
    },320)
   }
  }else window.scrollTo(0,0)
 }
 last=url(b,i)
 app.onclick=e=>{
  const target=e.target.closest('[data-study]')
  if(target)openStudy(b,i,+target.dataset.study)
 }
 const t=document.getElementById('toggle')
 t.onclick=()=>{clean=!clean;app.classList.toggle('clean',clean);t.textContent=clean?'显示笔记':'只看画面';t.setAttribute('aria-pressed',String(clean))}
}
app.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const a=e.target.closest('[data-go]')
 if(a)advance(a.dataset.go)
 const nav=e.target.closest('.screen a')
 if(nav){e.preventDefault();advance(nav.hash)}
})
window.addEventListener('keydown',e=>{
 if(window.ShotStudy?.active||!current||e.altKey||e.ctrlKey||e.metaKey)return
 const key={ArrowLeft:current.prev,ArrowRight:current.next,Escape:current.close}[e.key]
 if(key){e.preventDefault();advance(key)}
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.addEventListener('hashchange',render)
render()
