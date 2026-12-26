// Common comparison and shot finder. Hosts own navigation and their URL schemes.
window.ShotStudy=(()=>{
'use strict'
const data=window.ShotPairs
const pad=n=>String(n).padStart(2,'0')
const normalize=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'')
function matches(s,q,chapter){
 if(!q||normalize(s.title)===q)return true
 const code=normalize(s.code)
 if(/^\d+$/.test(q))return (!chapter||s.chapter===chapter)&&(s.localNo??Number(code.match(/\d+$/)?.[0]))===Number(q)
 if(code===q)return true
 const parts=q.match(/^(\d{1,2})[.\-/](\d{1,3})$/)
 if(parts)return code===pad(+parts[1])+'.'+pad(+parts[2])
 const id=q.match(/^([a-z])(\d{1,3})$/)
 if(id)return code===id[1]+id[2].padStart(3,'0')
 return normalize(s.title+' '+(s.keywords||'')).includes(q)
}
function launch(book,items,here,select,find=false){
 const shots=items.map(s=>({...s,seq:s.code}))
 const groups=data[book]
 const ref=shots.find(s=>s.code===here)||shots[0]
 const distances=groups.map(([, , ...ids])=>Math.min(...ids.map(id=>Math.abs(shots.findIndex(s=>s.code===id)-shots.indexOf(ref)))))
 const group=distances.indexOf(Math.min(...distances))
 open({shots,groups,group,here:ref.code,select,find,book,chapter:ref.chapter,
  label:({rama:'与罗摩相会',dune:'沙丘',hyperion:'海伯利安',fall:'海伯利安的陨落'})[book]})
}
const mark=(path,w=18)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="'+path+'"/></svg>'
const right=mark('M3 12H20M13 5l7 7-7 7'), left=mark('M21 12H4M11 5l-7 7 7 7')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let studyDialog=null
function open({shots,groups,here,group,select,find,book,chapter,label}){
 if(studyDialog?.open||!shots.length)return
 const oldBook=book==='exhalation'
 const byCode=new Map(shots.map(s=>[String(s.seq),s]))
 const source=groups.filter(([, , ...ids])=>ids.every(id=>byCode.has(String(id))))
 if(source.length!==groups.length){groups=source;group=0}
 if(!groups.length)find=true
 if(group<0)group=Math.max(0,groups.findIndex(([, , ...ids])=>ids.includes(here)))
 const dlg=document.createElement('dialog')
 dlg.className=oldBook?'study':'study collection'
 dlg.setAttribute('aria-label',label+' · 镜头手记')
 dlg.innerHTML='<div class="study-tabs"><button data-tab="compare">镜头对照</button><button data-tab="index">找镜头</button><button class="dismiss" aria-label="关闭">'+mark('M5 5L19 19M19 5L5 19',20)+'</button></div><div class="study-body"></div>'
 const body=dlg.querySelector('.study-body')
 const tabs=dlg.querySelectorAll('[data-tab]')
 if(!groups.length)tabs[0].hidden=true
 let one=false, active=-1, tab=-1, query='', resultTop=0
 function choose(){
  const [title,hint,...ids]=groups[group]
  const options=groups.map(([name,,first],k)=>'<option value="'+k+'">'+(oldBook?'':first+'　')+esc(name)+'</option>').join('')
  body.innerHTML='<div class="study-method">'+(groups.length>1?'<select aria-label="对照组">'+options+'</select>':'<b>'+esc(title)+'</b>')+'<button class="flip" aria-pressed="'+one+'">'+(one?'并排看':'切换看')+'</button></div>'+
    '<p class="prompt">'+esc(hint)+'</p><div class="cuts" style="--count:'+ids.length+'"></div><div class="alternate"></div>'
  const menu=body.querySelector('select')
  if(menu){
   menu.value=group
   menu.onchange=()=>{group=+menu.value;active=-1;choose();body.querySelector('select').focus()}
  }
  if(active<0)active=Math.max(0,ids.indexOf(here))
  const flip=body.querySelector('.flip')
  flip.onclick=()=>{
   one=!one
   flip.setAttribute('aria-pressed',String(one))
   flip.textContent=one?'并排看':'切换看'
   display()
  }
  const cuts=body.querySelector('.cuts'), keys=body.querySelector('.alternate')
  const frames=ids.map(n=>byCode.get(String(n)))
  cuts.innerHTML=frames.map(s=>'<button data-shot="'+s.seq+'" aria-label="阅读 '+s.code+' '+esc(s.title)+'"><img src="'+s.file+'" alt="'+esc(s.title)+'"><span><b>'+s.code+'</b>'+esc(s.title)+right+'</span></button>').join('')
  for(const [k,img] of Array.from(cuts.querySelectorAll('img')).entries()){
   img.style.setProperty('--ratio',frames[k].ratio||1.5)
   const fallback=frames[k].original
   if(fallback && fallback!==frames[k].file)img.onerror=()=>{img.onerror=null;img.src=fallback}
  }
  keys.innerHTML=frames.map((s,k)=>'<button data-cut="'+k+'">'+s.code+'</button>').join('')
  function display(){
   cuts.classList.toggle('one',one)
   keys.hidden=!one
   frames.forEach((s,k)=>{
    cuts.children[k].hidden=one && k!==active
    keys.children[k].setAttribute('aria-pressed',String(k===active))
   })
  }
  keys.onclick=e=>{if(e.target.matches('[data-cut]')){active=+e.target.dataset.cut;display()}}
  // WebKit can keep focus on the dialog after clicking the shot buttons.
  dlg.onkeydown=e=>{
   if(!one || e.target===menu || !['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   active=(active+(e.key==='ArrowRight'?1:-1)+ids.length)%ids.length
   display();keys.children[active].focus()
  }
  display()
 }
 // Safari moves and shrinks the visual viewport when its keyboard opens.
 // Fit the finder to the visible area without chasing every input event.
 const viewport=window.visualViewport
 let pending=0
 function syncBounds(){
  pending=0
  if(!dlg.open || !dlg.classList.contains('finding'))return
  const available=viewport?.height || innerHeight
  // With tabs and the keyboard open, Safari can report less than one line.
  const height=Math.max(26,Math.min(596,Math.floor(available*.94)))
  dlg.style.setProperty('--find-height',height+'px')
  dlg.style.setProperty('--find-top',Math.round((viewport?.offsetTop || 0)+Math.max(0,(available-height)/2))+'px')
  dlg.classList.toggle('short',height<188)
  dlg.classList.toggle('low-strip',height<92)
  dlg.classList.toggle('line',height<46)
 }
 function fitFinder(){
  if(!pending)pending=requestAnimationFrame(syncBounds)
 }
 let listObserver
 function stopFinder(){
  listObserver?.disconnect()
  cancelAnimationFrame(pending)
  pending=0
  viewport?.removeEventListener('resize',fitFinder)
  viewport?.removeEventListener('scroll',fitFinder)
  window.removeEventListener('resize',fitFinder)
 }
 function index(){
  dlg.onkeydown=null
  body.innerHTML='<input type="search" enterkeyhint="search" aria-label="按镜号或标题查找" placeholder="本篇镜号或标题" autocomplete="off"><div class="shot-list">'+
   shots.map(s=>'<button data-shot="'+s.seq+'" '+(s.seq===here?'aria-current="true"':'')+'><b>'+s.code+'</b>'+esc(s.title)+right+'</button>').join('')+'</div><p class="empty" hidden>本篇没有匹配的镜头</p>'
  const field=body.querySelector('input'), list=body.querySelector('.shot-list')
  if(!oldBook){
   field.placeholder=chapter?'本章序号、全书镜号或标题':'画面编号或标题'
   body.querySelector('.empty').textContent='没有匹配的镜头'
  }
  // In landscape, jump by number without bringing up the system keyboard.
  const digits=document.createElement('div')
  digits.className='shot-digits'
  digits.innerHTML=Array.from('1234567890',n=>'<button aria-label="镜号键 '+n+'">'+n+'</button>').join('')+
   '<button aria-label="删除末位">'+mark('M9 5H22V19H9L2 12ZM12 9L18 15M18 9L12 15',20)+'</button>'
  field.after(digits)
  digits.onclick=e=>{
   const key=e.target.closest('button')
   if(!key)return
   const n=key.textContent
   const q=field.value
   field.value=n?(/^[0-9]+$/.test(q)?q+n:n):Array.from(q).slice(0,-1).join('')
   field.dispatchEvent(new Event('input'))
  }
  const view=()=>{
   const row=list.querySelector('[aria-current]')
   if(!row||field.value.trim()||!list.clientHeight)return
   list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2
  }
  listObserver=new ResizeObserver(view)
  listObserver.observe(list)
  viewport?.addEventListener('resize',fitFinder)
  viewport?.addEventListener('scroll',fitFinder)
  window.addEventListener('resize',fitFinder)
  if(dlg.open)syncBounds()
  field.oninput=()=>{
   const q=normalize(field.value)
   shots.forEach((s,k)=>{
    list.children[k].hidden=!matches(s,q,chapter)
   })
   const empty=!list.querySelector('button:not([hidden])')
   body.querySelector('.empty').hidden=!empty
   list.hidden=empty
   if(!q)view()
   // Wait until a number cannot be extended to another valid shot.
   if(!empty && dlg.classList.contains('low-strip') && /^[0-9]+$/.test(q) &&
      +q*10>(chapter?shots.filter(s=>s.chapter===chapter).length:shots.length) && document.activeElement===field)field.blur()
  }
  if(query){
   field.value=query
   field.oninput()
   list.scrollTop=resultTop
  }
  field.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault()
    const matches=list.querySelectorAll('button:not([hidden])')
    if(matches.length===1)matches[0].click()
    else field.blur()
   }
  }
 }
 function switchTab(idx){
  if(idx===tab)return
  if(tab===1){
   query=body.querySelector('input').value
   resultTop=body.querySelector('.shot-list').scrollTop
  }
  tab=idx
  stopFinder()
  tabs.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===idx)))
  dlg.classList.toggle('finding',idx===1)
  if(idx)index();else choose()
  body.scrollTop=0
 }
 tabs.forEach((t,k)=>t.onclick=()=>switchTab(k))
 dlg.addEventListener('click',e=>{
  const target=e.target.closest('[data-shot]')
  if(target){
   const n=byCode.get(target.dataset.shot).seq
   dlg.close()
   select(n)
  }else if(e.target===dlg || e.target.closest('.dismiss'))dlg.close()
 })
 dlg.onclose=()=>{stopFinder();dlg.remove();if(studyDialog===dlg)studyDialog=null}
 studyDialog=dlg
 document.body.append(dlg)
 switchTab(find?1:0)
 dlg.showModal()
 syncBounds()
}

function close(){if(studyDialog?.open)studyDialog.close()}
window.addEventListener('hashchange',close)
window.addEventListener('popstate',close)
return {launch,open,close,get active(){return !!studyDialog?.open}}
})()
