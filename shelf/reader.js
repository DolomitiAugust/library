'use strict'
const app=document.getElementById('app'), solo=library.length===1
const mark=(path,w=18)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="'+path+'"/></svg>'
const right=mark('M3 12H20M13 5l7 7-7 7'), left=mark('M21 12H4M11 5l-7 7 7 7')
const logo=mark('M2 4Q7 3 12 7Q17 3 22 4V19Q17 18 12 21Q7 18 2 19ZM12 7V21',30)
const url=(book,i=1,n=0)=>'#'+book.id+'/'+i+(n?'/'+n:'')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const button=(go,label,attr='')=>go?'<a href="'+go+'" '+attr+'>'+label+'</a>':'<button type="button" disabled>'+label+'</button>'
let clean=false, current=null, returnTo='', last='', saveY=0
function notes(s){
 return '<figcaption><div class="info"><b>'+s.code+'</b><span class="angle">'+esc(s.angle)+'</span></div><div class="notes">'+
 (s.cue?'<p>'+esc(s.cue)+'</p>':'')+(s.vo?'<p class="vo"><small>旁白</small>'+esc(s.vo)+'</p>':'')+'</div></figcaption>'
}
function toggle(){
 return '<button id="toggle" aria-pressed="'+clean+'">'+(clean?'显示笔记':'只看画面')+'</button>'
}
function shelf(){
 document.title='分镜书架'
 app.className='home'
 app.innerHTML='<header class="top"><h1 class="brand">'+logo+'分镜书架</h1><a class="link" href="https://github.com/DolomitiAugust/library">GitHub '+mark('M6 18L18 6M6 6H18V18',16)+'</a></header>'+
 '<div class="shelf">'+library.map(b=>'<a class="volume" href="'+(b.id==='dune'?'dune/01-dune/':url(b))+'" aria-label="阅读'+b.title+'"><div class="cover" style="--jacket:'+b.color+'"><h2 class="'+(b.title.length<=2?'short':'')+'">'+b.title+'</h2><img src="'+b.cover+'" alt=""><span>'+b.author+'</span></div><div class="meta"><b data-title="'+b.title+'">'+b.label+'　·　'+b.shots.length+' 镜</b>'+right+'</div></a>').join('')+'</div>'
}
function chapter(b,i){
 const rs=b.shots.filter(s=>s.i===i)
 app.className=clean?'clean':''
 const edition=b.id==='exhalation'?'<a class="reading" href="ted-chiang/exhalation/read/'+String(i).padStart(2,'0')+'.html">读正文 '+right+'</a>':'<span class="footnote">'+b.author+'</span>'
 const choice='<label class="switch"><span>目录</span><select aria-label="选择篇目" id="pick">'+b.names.map((n,k)=>'<option value="'+(k+1)+'" '+(k+1===i?'selected':'')+'>'+('0'+(k+1)).slice(-2)+'　'+esc(n)+'</option>').join('')+'</select>'+mark('M5 9l7 7 7-7')+'</label>'
 const back=solo?'<span class="brand">'+b.title+'</span>':button('#home',left+'书架','class="link"')
 const links=b.links.map(t=>'<a href="'+t[1]+'" '+(t[1].endsWith('.epub')?'download':'')+'>'+t[0]+'</a>').join('')
 app.innerHTML='<header class="top">'+back+'<div class="actions">'+choice+toggle()+'</div></header>'+
 '<section class="essay"><h1>'+esc(b.names[i-1])+'</h1><span class="reading-meta"><span class="footnote">'+b.title+'</span>'+edition+'</span></section>'+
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
  focus.insertAdjacentHTML('beforeend',notes(s))
  if(!navigator.connection?.saveData) for(const a of neighbours)picture(a)
 }
 app.querySelector('.top .link').href=state.close
 app.querySelector('.pager').innerHTML=button(prev,left+'上一镜')+'<span>'+(idx+1)+' / '+b.shots.length+'</span>'+button(next,'下一镜'+right)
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
 let [id,sect,num]=location.hash.slice(1).split('/')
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
 if(!current||e.altKey||e.ctrlKey||e.metaKey)return
 const key={ArrowLeft:current.prev,ArrowRight:current.next,Escape:current.close}[e.key]
 if(key){e.preventDefault();advance(key)}
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.addEventListener('hashchange',render)
render()