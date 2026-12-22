/* eslint-disable @typescript-eslint/no-require-imports -- Local browser review. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const {openBrowser} = require('@remotion/renderer');

const base = process.env.SERIES_PREVIEW_URL || 'http://localhost:3004';
const report = '.cache/episode019/review';
const posts = fs.readdirSync('content/lessons', {recursive:true})
  .filter(file => file.endsWith('.md'))
  .map(file => matter(fs.readFileSync(path.join('content/lessons',file),'utf8')).data)
  .filter(post => post.slug && !post.draft);

async function main(){
  fs.mkdirSync(report,{recursive:true});
  const browser=await openBrowser('chrome');
  const results=[];
  try {
    const page=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
    await page._client().send('Network.enable');
    await page._client().send('Network.setCacheDisabled',{cacheDisabled:true});
    for (const width of [1440,390]) {
      await page.setViewport({width,height:1050,deviceScaleFactor:1});
      for (const post of posts) {
        try {
          await page.goto({url:`${base}/blog/${post.slug}`,timeout:60000});
          const result=await page.evaluate(()=>({title:document.querySelector('h1')?.textContent,overflow:document.documentElement.scrollWidth-innerWidth,video:!!document.querySelector('#lesson-video video'),lab:!!document.getElementById('interactive-lab')}));
          assert.equal(result.title,post.title);
          assert.ok(result.overflow<=1);
          results.push({slug:post.slug,width,...result});
          if(post.slug==='java-deadlocks-thread-dump-checkout'){
            assert.ok(result.video&&result.lab);
            const shot=await page._client().send('Page.captureScreenshot',{format:'png'});
            fs.writeFileSync(`${report}/article-${width}.png`,Buffer.from(shot.value.data,'base64'));
          }
        } catch(error) { results.push({slug:post.slug,width,error:String(error)}); }
      }
    }
    fs.writeFileSync(`${report}/series-browser.json`,JSON.stringify(results,null,2));
    await page.goto({url:`${base}/blog/episodes/019/lab.html`,timeout:30000});
    const lab=await page.evaluate(async()=>{
      const byId=id=>document.getElementById(id);
      const click=id=>byId(id).click();
      for(let i=0;i<4;i++)click('next');
      const deadlock=byId('status').textContent;
      const failedCount=byId('counts').textContent;
      click('previous');const previous=byId('status').textContent;
      byId('mode').value='good';byId('mode').dispatchEvent(new Event('change'));
      for(let i=0;i<5;i++)click('next');
      const orderedCount=byId('counts').textContent;
      const logCount=byId('log').children.length;
      click('reset');click('play');await new Promise(r=>setTimeout(r,1600));click('play');
      const paused=byId('play').getAttribute('aria-pressed');
      return {deadlock,failedCount,previous,orderedCount,logCount,paused,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert.match(lab.deadlock,/DEADLOCK/);assert.match(lab.failedCount,/0 \/ 2/);
    assert.match(lab.previous,/cannot acquire/);assert.match(lab.orderedCount,/2 \/ 2/);
    assert.equal(lab.logCount,6);assert.equal(lab.paused,'false');assert.ok(lab.overflow<=1);
    const labShot=await page._client().send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(`${report}/lab-390.png`,Buffer.from(labShot.value.data,'base64'));
    await page.goto({url:`${base}/blog/java-deadlocks-thread-dump-checkout`,timeout:30000});
    const media=await page.evaluate(async()=>{
      const video=document.querySelector('#lesson-video video');
      video.muted=true;
      const track=video.textTracks[0];track.mode='hidden';
      await video.play();await new Promise(r=>setTimeout(r,450));
      const progress=video.currentTime;video.pause();video.currentTime=20;
      for(let n=0;n<30&&!track.cues?.length;n++)await new Promise(r=>setTimeout(r,100));
      return {progress,duration:video.duration,cues:track.cues?.length,width:video.videoWidth,height:video.videoHeight,seek:video.currentTime};
    });
    assert.ok(media.progress>0&&media.seek>=19);assert.ok(media.duration>=45&&media.duration<=90);
    assert.equal(media.width,1080);assert.equal(media.height,1920);assert.ok(media.cues>0);
    fs.writeFileSync(`${report}/episode019-browser.json`,JSON.stringify({lab,media},null,2));
    const errors=results.filter(result=>result.error||result.overflow>1);
    console.log(JSON.stringify({pages:results.length,errors,lab,media},null,2));
    assert.equal(errors.length,0);
  } finally {await browser.close({silent:true});}
}
main().catch(error=>{console.error(error);process.exitCode=1});
