const $=id=>document.getElementById(id), money=n=>n.toLocaleString('ru-RU')+' ₸'
const box=$('box'), form=$('order'), key='bro-cart-v1'
let cart={}
function parse(k){
 const [i,...opts]=k.split('-').map(Number)
 const [name,,price,g]=items[i]
 if([i,...opts].join('-')!==k||opts.some((v,j)=>g||(items[i][4]&&v===2)||!extras[v]||j&&v<=opts[j-1]))throw Error()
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
 a.innerHTML='<img width=380 height=336 src="images/dish-'+i+'.webp" alt="'+name+'"><h3>'+name+'</h3><p>'+desc+'</p>'+(g?'':'<details><summary>Добавки</summary>'+extras.map(([label,p],j)=>items[i][4]&&j===2?'':`<label><input type="checkbox" value="${j}">${label} · ${money(p)}</label>`).join('')+'</details>')+'<div><b></b><button>Добавить +</button></div>'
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


function syncMode(){
 $('deliver').setAttribute('aria-pressed',delivery())
 $('pickup').setAttribute('aria-pressed',!delivery())
 $('destination').hidden=!delivery()
 $('point').hidden=delivery()
 $('street').value=$('address').value
}
function setMode(index){
 $('method').selectedIndex=index
 $('method').onchange()
 syncMode()
 clearStatus()
}
$('deliver').onclick=()=>setMode(1)
$('pickup').onclick=()=>setMode(0)
$('street').oninput=()=>{$('address').value=$('street').value;clearStatus()}
$('method').addEventListener('change',syncMode)
$('address').addEventListener('input',syncMode)
setMode(1)
for(const i of [13,4,9,16,12,6,10]){
 const card=document.createElement('button')
 const [name,,price,g]=items[i]
 card.innerHTML='<span>'+name+'<small>'+money(price)+'</small></span><img src="images/dish-'+i+'.webp" alt="">'
 card.onclick=()=>{
  menu(g)
  const row=Array.from($('food').children).find(el=>el.querySelector('h3').textContent===name)
  row.scrollIntoView({block:'center'})
  row.querySelector('button').focus({preventScroll:true})
 }
 $('stories').append(card)
}
;(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=$('film').querySelector('canvas'),ctx=canvas.getContext('2d')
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



 const ready=Promise.all(layers.map(im=>im.decode())).then(()=>true,()=>false)
 const stage=$('stage'),replay=$('again')
 let frame,sequence=0
 async function play(manual=false){
  const id=++sequence
  cancelAnimationFrame(frame)
  stage.style.opacity=0
  replay.textContent='Повторить'
  if(!await ready){replay.hidden=true;return}
  if(sequence!==id||motion.matches&&!manual)return
  replay.textContent='Пропустить'
  const start=performance.now()+(manual?0:450)
  function draw(now){
   const t=Math.max(0,(now-start)/7350)
   const ease=(a,b)=>{const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n)}
   stage.style.opacity=ease(.015,.16)-ease(.818,.89)
   assemble(ease,t)
   if(t<.89)frame=requestAnimationFrame(draw)
   else replay.textContent='Повторить'
  }
  frame=requestAnimationFrame(draw)
 }
 replay.onclick=()=>{
  if(replay.textContent==='Повторить')return play(true)
  cancelAnimationFrame(frame)
  stage.style.opacity=0
  replay.textContent='Повторить'
 }
 motion.addEventListener('change',()=>play())
 play()
})()

const rail=$('stories')
function updateRail(){
 $('prev').disabled=rail.scrollLeft<2
 $('next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2
}
for(const [id,dir] of [['prev',-1],['next',1]]){
 $(id).onclick=()=>rail.scrollBy({left:dir*(rail.firstElementChild.offsetWidth+12),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
rail.addEventListener('scroll',updateRail)
addEventListener('resize',updateRail)
updateRail()

