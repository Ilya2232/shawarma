const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs')
;(async()=>{
const b=await chromium.launch(),p=await b.newPage({viewport:{width:360,height:800}})
p.setDefaultTimeout(2500)
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
const run=f=>p.evaluate(f)
for(let width of [1440,360]){
await p.setViewportSize({width,height:800})
assert(await run(()=>document.documentElement.scrollWidth<=innerWidth))
await p.screenshot({path:'docs/'+width+'.png'})
}
const click=s=>p.locator(s).first().click(),open=()=>click('#bar button')
await open();assert(await p.isHidden('form'));await click('#close')
await run(()=>localStorage.setItem(key,'{broken'));await p.reload();assert(await run(()=>total===0))
await run(()=>{for(let i=0;i<20;i++)document.querySelector('article button').click()})
await p.reload();assert(await run(()=>total===30000&&cart[0]===20))
await open();await click('#lines button');assert(await run(()=>total===28500));await click('#lines button:last-child');await click('#close')
await click('summary')
for(let [j,t] of [[0,1700],[1,3500],[2,5900]]){
await p.locator('article input').nth(j).check();await click('article button');assert.equal(await run(()=>total),t)}
await open();await p.fill('#person','Илья');await p.selectOption('select',{index:1})
await run(()=>{window.open=u=>window.link=u})
await click('form button');assert(await run(()=>!window.link&&!address.validity.valid))
await p.fill('#address','Караганда 38')
let note='«привет» "&+ 🌯'.repeat(150)
await p.fill('#note',note);await click('form button')
let url=new URL(await run(()=>window.link)),msg=url.searchParams.get('text')
assert(msg.endsWith(note)&&msg.includes('Двойное мясо')&&msg.includes('Караганда 38')&&url.pathname==='/ilyaGrigorov2006')
console.log('PASS',msg.slice(0,250))
await click('#close')
for(const [id,n,sum] of [['0-0',2,3400],['1-1-3',1,2200],['2-0-2',3,7800]]){
assert(await p.evaluate(([id,n,sum])=>{cart={};change(id,n);return total===sum},[id,n,sum]))
console.log(id,sum)}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
