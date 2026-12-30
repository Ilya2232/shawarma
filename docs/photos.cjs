const fs=require('fs')
;(async()=>{const b=await require('playwright').chromium.launch(),p=await b.newPage()
if(process.argv[2]){
const arr=await p.evaluate(async src=>{let im=new Image;im.src=src;await im.decode();let c=document.createElement('canvas');c.width=380;c.height=336;return Array.from({length:12},(_,i)=>{c.getContext('2d').drawImage(im,i%4*384+2,Math.round(Math.floor(i/4)*1024/3)+3,380,336,0,0,380,336);return c.toDataURL('image/webp',.87).split(',')[1]})},'data:image/png;base64,'+fs.readFileSync(process.argv[2]).toString('base64'))
arr.forEach((a,i)=>fs.writeFileSync('images/dish-'+i+'.webp',Buffer.from(a,'base64')))}
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
for(let width of [360,1440]){
await p.setViewportSize({width,height:800})
for(let i of [0,1,2]){
await p.locator('#tabs button').nth(i).click()
await p.locator('article img').evaluateAll(async imgs=>{if(imgs.length!==4||document.documentElement.scrollWidth>innerWidth)throw Error();await Promise.all(imgs.map(im=>im.decode()))})
if(!i)await p.locator('article').first().screenshot({path:'docs/card'+width+'.png'})
}}
await b.close();console.log('12 photos OK at 360 and 1440')})()
