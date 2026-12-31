const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch()
 try{
 await Promise.all([360,1440].map(async width=>{
 const p=await b.newPage({viewport:{width,height:800},deviceScaleFactor:width===360?.75:.36})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 for(const [i,selector] of ['.intro','.parts','.finish','.intro'].entries()){
 await p.waitForFunction(s=>getComputedStyle(document.querySelector(s)).opacity==='1',selector,{timeout:7500})
 assert.equal(await p.evaluate(()=>scrollY),0)
 if(i<3)await p.screenshot({path:'docs/motion'+width+i+'.png'})
 }
 await p.locator('.intro a').click({timeout:2000})
 assert(p.url().endsWith('#menu'))
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('.parts',{state:'hidden'})
 console.log(width,'autoplay, return, menu, reduced motion OK')
 }))
 }finally{await b.close()}
})()

