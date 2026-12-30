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

