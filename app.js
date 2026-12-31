const $=id=>document.getElementById(id), money=n=>n.toLocaleString('ru-RU')+' ₸'
const box=$('box'), form=$('order'), key='bro-cart-v1'
let cart={}
function parse(k){
 const [i,...opts]=k.split('-').map(Number)
 const [name,,price,g]=items[i]
 if([i,...opts].join('-')!==k||opts.some((v,j)=>g||!extras[v]||j&&v<=opts[j-1]))throw Error()
 return [name+(opts.length?' ('+opts.map(v=>extras[v][0]).join(', ')+')':''),price+opts.reduce((a,v)=>a+extras[v][1],0)]
}
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data.constructor===Object&&Object.entries(data).every(([k,n])=>parse(k)&&Number.isInteger(n)&&n>0&&n<=9999))cart=data
}catch{}
function menu(g){
 $('tabs').innerHTML=groups.map((name,i)=>`<button aria-pressed="${i===g}">${name}</button>`).join('')
 Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>menu(i))
 $('food').replaceChildren()
 items.forEach(([name,desc,price,group],i)=>{
 if(group!==g)return
 const a=document.createElement('article')
 a.innerHTML='<img width=380 height=336 src="images/dish-'+i+'.webp" alt="'+name+'"><h3>'+name+'</h3><p>'+desc+'</p>'+(g?'':'<details><summary>Добавки</summary>'+extras.map(([label,p],j)=>`<label><input type="checkbox" value="${j}">${label} · ${money(p)}</label>`).join('')+'</details>')+'<div><b></b><button>Добавить +</button></div>'
 const id=()=>[i,...Array.from(a.querySelectorAll(':checked'),el=>el.value)].join('-')
 a.onchange=()=>a.querySelector('b').textContent=money(parse(id())[1])
 a.onchange()
 a.querySelector('button').onclick=()=>change(id(),1)
 $('food').append(a)
 })
}
function change(k,d){
 const n=(cart[k]||0)+d
 if(n>9999)return
 if(n>0)cart[k]=n
 else delete cart[k]
 render()
}
let lines,total
function clearStatus(){$('status').textContent='';$('manual').hidden=true}
function render(){
 clearStatus()
 let count=0
 lines=[]; total=0
 $('lines').replaceChildren()
 for(const [k,n] of Object.entries(cart)){
 const [name,p]=parse(k)
 total+=n*p;count+=n
 lines.push(name+' × '+n+' = '+money(n*p))
 const row=document.createElement('section')
 row.innerHTML=`<strong>${name}</strong><div><button aria-label="Уменьшить">−</button> ${n} <button aria-label="Увеличить">+</button> <b>${money(n*p)}</b> <button>Удалить</button></div>`
 row.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>change(k,[-1,1,-n][i]))
 $('lines').append(row)
 }
 form.hidden=!count
 $('total').textContent=count?'Итого '+money(total):'Корзина пуста. Добавьте блюда из меню.'
 $('summary').textContent=count+' шт. · '+money(total)
 document.querySelector('nav button').textContent='Корзина · '+count+' · '+money(total)
 try{localStorage.setItem(key,JSON.stringify(cart))}catch{$('summary').textContent+=' (без сохранения)'}
}
document.querySelectorAll('.basket').forEach(b=>b.onclick=()=>{clearStatus();box.showModal()})
$('close').onclick=()=>box.close()
form.oninput=clearStatus
const delivery=()=>$('method').selectedIndex===1
$('method').onchange=()=>{$('where').hidden=!delivery();$('address').required=delivery()}
function message(){
 return ['Шаурма по-братски',...lines,'Итого: '+money(total),'Имя: '+$('person').value.trim(),$('method').value,delivery()?'Адрес: '+$('address').value.trim():'','Комментарий: '+($('note').value.trim()||'—')].filter(Boolean).join('\n')
}
form.onsubmit=e=>{
 e.preventDefault()
 if(!lines.length)return render()
 window.open('https://t.me/ilyaGrigorov2006?text='+encodeURIComponent(message()),'_blank','noopener')
 $('status').textContent='Нажмите «Отправить» в Telegram. Если текст обрезан, скопируйте заказ и вставьте его в чат.'
}
$('copy').onclick=async()=>{
 if(!lines.length||!form.reportValidity())return
 const msg=message()
 try{await navigator.clipboard.writeText(msg);$('status').textContent='Заказ скопирован. Вставьте его в Telegram.'}
 catch{$('manual').hidden=false;$('manual').value=msg;$('manual').select();$('status').textContent='Скопируйте выделенный текст вручную.'}
}
menu(0);render()


// Однократное вступление без прокрутки страницы.
;(()=>{
 const story=document.querySelector('.story'),hero=story.firstElementChild
 const [intro,wrap,parts,finish]=hero.children
 const canvas=parts.querySelector('canvas'),ctx=canvas.getContext('2d')
 const bread=document.createElement('canvas')
 bread.width=bread.height=600
 const dough=bread.getContext('2d')
 const layers=Array.from({length:9},(_,i)=>{
  const img=new Image()
  img.src='images/fill-'+i+'.webp'
  return img
 })
 // Сначала подгибаем низ, затем закрываем начинку боковыми краями.
 function tortilla(bottom,left,right,filled){
  dough.clearRect(0,0,600,600)
  dough.drawImage(layers[0],0,0,600,600)
  dough.clearRect(0,450,600,150)
  if(filled)for(const [id,x,y,w,h] of filling)dough.drawImage(layers[id],300+x-w/2,300+y-h/2,w,h)
  // Каждый клапан рисуется целиком. Под сгибом остаётся небольшой запас текстуры.
  const angle=bottom*Math.PI
  dough.save()
  dough.translate(0,449)
  dough.scale(1,Math.cos(angle))
  dough.drawImage(layers[0],0,layers[0].height*.75,layers[0].width,layers[0].height*.25,0,0,600,150)
  dough.restore()
  if(!left&&!right){ctx.drawImage(bread,-300,-300);return}
  ctx.drawImage(bread,192,0,216,600,-108,-300,216,600)
  for(const [sign,amount] of [[-1,left],[1,right]]){
   const angle=amount*Math.PI
   const reach=Math.cos(angle),lift=Math.sin(angle)
   ctx.save()
   ctx.translate(sign*106,0)
   // Поворот вокруг линии сгиба с небольшим подъёмом свободного края.
   ctx.transform(reach,-sign*.23*lift,0,1,0,0)
   if(Math.abs(reach)>.001){
    ctx.drawImage(bread,sign<0?0:406,0,194,600,sign<0?-194:0,-300,194,600)
   }
   ctx.restore()
   if(amount>0){
    ctx.save()
    ctx.scale(sign,1)
    const shade=ctx.createLinearGradient(66,0,108,0)
    shade.addColorStop(0,'rgba(85,39,8,0)')
    shade.addColorStop(.6,'rgba(142,69,18,.15)')
    shade.addColorStop(1,'rgba(60,24,4,.56)')
    ctx.globalCompositeOperation='source-atop'
    ctx.globalAlpha=amount
    ctx.fillStyle=shade
    ctx.fillRect(66,-320,42,640)
    ctx.restore()
   }
  }
 }
 // Положение и размер каждой порции в центре лаваша.
 const filling=[[1,0,-16,192,316],[5,-14,-42,153,275],[2,27,-99,118,128],[3,-26,56,117,139],[4,-27,-55,111,129],[6,34,75,102,106],[8,35,-20,79,88],[7,0,-12,110,269]]
 function assemble(ease,t){
  ctx.clearRect(0,0,1000,1000)
  if(t<=.05||t>=.89)return
  const open=ease(.06,.25),zoom=ease(.29,.52),turn=ease(.79,.9)
  const bottom=ease(.61,.68),left=ease(.66,.743),right=ease(.72,.802)
  ctx.save()
  ctx.translate(500,500+bottom*44)
  ctx.rotate(-.3*(1-open)+turn*.94)
  const size=(.55+.45*open+.31*zoom+turn*.28)
  ctx.scale(size,size)
  ctx.globalAlpha=open*(1-ease(.831,.89))
  tortilla(bottom,left,right,t>=.61)
  ctx.restore()

  if(t>=.61)return
  filling.forEach(([id,x,y,w,h],i)=>{
   const a=i*Math.PI/4-Math.PI/2
   const appear=ease(.055+i*.007,.19+i*.007)
   const land=ease(.256+i*.027,.417+i*.027)
   const radius=(365*appear)*(1-land)
   const spin=a+(1-appear)*.72+land*.42
   const width=appear*(155+(w*size-155)*land)
   const height=appear*(155+(h*size-155)*land)
   ctx.save()
   ctx.translate(500+Math.cos(spin)*radius+x*size*land,500+Math.sin(spin)*radius+y*size*land+bottom*44)
   ctx.rotate((1-land)*(.4*Math.sin(a)+1-appear))
   ctx.globalAlpha=appear
   ctx.drawImage(layers[id],-width/2,-height/2,width,height)
   ctx.restore()
  })
 }

 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let frame=0,geometry,start
 function measure(){
  story.classList.add('active')
  for(const el of [intro,wrap,parts,finish])el.removeAttribute('style')
  geometry=null;intro.inert=false;finish.inert=true
  if(getComputedStyle(parts).display==='none'||motion.matches||intro.offsetHeight+30>hero.clientHeight){
   story.classList.remove('active')
   return
  }
  const mobile=innerWidth<760
  geometry={
   x:hero.clientWidth/2-wrap.offsetLeft-wrap.offsetWidth/2,
   y:hero.clientHeight*(mobile?.47:.51)-wrap.offsetTop-wrap.offsetHeight/2,
   scale:Math.min(1,hero.clientHeight*.46/Math.min(wrap.offsetHeight,wrap.offsetWidth/1.5)),mobile}
  if(start!==undefined && !frame)frame=requestAnimationFrame(draw)
 }
 function draw(now){
  frame=0
  if(!geometry)return
  const {x,y,scale,mobile}=geometry
  const elapsed=Math.max(0,now-start)
  const t=Math.min(1,elapsed/6500)
  const back=Math.min(1,Math.max(0,(elapsed-7300)/700))
  const reset=back*back*(3-2*back)
  const ease=(a,b)=>{const n=Math.min(1,Math.max(0,(t-a)/(b-a)));return n*n*(3-2*n)}
  const enter=ease(0,.21)*(1-reset),spread=ease(0,.21)-ease(.79,.94)
  intro.style.opacity=1-ease(0,.16)+reset
  intro.style.transform='translateY('+(-85*enter)+'px)'
  intro.inert=t>.08 && reset<.65
  wrap.style.transform='translate('+x*enter+'px,'+y*enter+'px) rotate('+(-16*spread)+'deg) scale('+(1+(scale-1)*enter-.35*spread)+')'
  wrap.style.opacity=1-ease(.04,.17)+ease(.855,.943)
  parts.style.opacity=ease(.01,.16)-ease(.85,.93)
  assemble(ease,t)
  parts.firstElementChild.textContent=t<.32?'Что внутри?':t<.56?'Собираем':'Заворачиваем'
  parts.firstElementChild.style.opacity=1-ease(.29,.32)+ease(.32,.35)-ease(.53,.56)+ease(.56,.59)
  finish.style.opacity=ease(.89,.96)*(1-reset)
  finish.inert=t<.9 || reset>.1
  finish.lastElementChild.style.pointerEvents=!finish.inert?'auto':'none'
  if(back<1)frame=requestAnimationFrame(draw)
  else start=undefined
 }
 addEventListener('resize',measure)
 motion.addEventListener('change',()=>{start=undefined;measure()})
 measure()
 addEventListener('load',async()=>{
  await document.fonts.ready
  try{await Promise.all(layers.map(img=>img.decode()))}catch{return}
  measure()
  if(!geometry||scrollY>0||hero.contains(document.activeElement))return
  start=performance.now()+650
  frame=requestAnimationFrame(draw)
 },{once:true})
})()







