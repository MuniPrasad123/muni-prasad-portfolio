/* eslint-disable @typescript-eslint/no-require-imports -- Local preview regression. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {openBrowser}=require('@remotion/renderer');
const base=process.env.SERIES_PREVIEW_URL || 'http://localhost:3004';

async function main(){
  const browser=await openBrowser('chrome');
  const report=[];
  try{
    const page=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
    for(const width of [1440,390]){
      await page.setViewport({width,height:1100,deviceScaleFactor:1});
      await page.goto({url:base+'/blog/episodes/020/lab.html',timeout:60000});
      const result=await page.evaluate(()=>{
        const get=id=>document.getElementById(id);
        get('next').click();
        const deadline={time:get('time').textContent,improved:get('improved').textContent};
        get('next').click();
        while(!get('next').disabled)get('next').click();
        const final=get('improved').textContent;
        const unsafe=get('traditional').textContent;
        const log=get('improved-log').children.length;
        get('previous').click();
        const previous=!get('next').disabled;
        get('reset').click();
        const reset=get('previous').disabled;
        get('play').click();
        const play=get('play').getAttribute('aria-pressed');
        get('play').click();
        const paused=get('play').getAttribute('aria-pressed');
        get('outcome').value='uncertain';
        get('outcome').dispatchEvent(new Event('input'));
        while(!get('next').disabled)get('next').click();
        const unresolved=get('improved').textContent;
        return {deadline,final,unsafe,log,previous,reset,play,paused,unresolved,overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert.match(result.deadline.time,/2 seconds/);
      assert.match(result.deadline.improved,/TimeoutException/);
      assert.match(result.deadline.improved,/Processing/);
      assert.match(result.deadline.improved,/UNKNOWN/);
      assert.match(result.final,/SUCCEEDED/);
      assert.match(result.unsafe,/Simulated charges2/);
      assert.ok(result.log>=4&&result.previous&&result.reset);
      assert.equal(result.play,'true');assert.equal(result.paused,'false');
      assert.match(result.unresolved,/UNKNOWN/);assert.ok(result.overflow<=1);
      const shot=await page._client().send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync('.cache/episodes-022-041/future-lab-'+width+'.png',Buffer.from(shot.value.data,'base64'));
      report.push({width,...result});
    }
    await page.goto({url:base+'/blog/completablefuture-timeouts-payment-reconciliation',timeout:90000});
    const article=await page.evaluate(()=>({
      title:document.querySelector('h1').textContent,
      text:document.querySelector('.article-main').textContent,
      canonical:document.querySelector('link[rel=canonical]').href,
      lab:document.querySelector('#interactive-lab iframe').getAttribute('src'),
    }));
    assert.match(article.text,/Java 8/);assert.match(article.text,/Java 9/);
    assert.match(article.text,/get\(timeout\)/);
    assert.ok(article.canonical.endsWith('/blog/completablefuture-timeouts-payment-reconciliation'));
    assert.equal(article.lab,'/blog/episodes/020/lab.html');
    let embedded;
    for(let attempt=0;attempt<40;attempt++){
      const frame=page.mainFrame().childFrames().find(frame=>frame.url().includes('/020/lab.html'));
      if(frame){
        embedded=await frame.evaluate(()=>{
          const next=document.getElementById('next');
          if(!next || !document.getElementById('improved').textContent) return null;
          next.click();
          return document.getElementById('improved').textContent;
        });
        if(embedded)break;
      }
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    assert.match(embedded,/TimeoutException/,'The sandboxed embedded lab must execute its scripts');
    const media=await page.evaluate(async()=>{
      const video=document.querySelector('#lesson-video video');
      const captions=video.textTracks[0];
      captions.mode='hidden';
      video.muted=true;
      await video.play();
      for(let n=0;n<40&&(!video.currentTime||!captions.cues?.length);n++){
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      video.pause();
      return {src:video.currentSrc,played:video.currentTime,duration:video.duration,
        cues:captions.cues?.length,width:video.videoWidth,height:video.videoHeight};
    });
    assert.match(media.src,/\/020\/enhanced\/lesson.mp4$/);
    assert.ok(media.played>0&&media.duration>=45&&media.duration<=90);
    assert.equal(media.cues,28);
    assert.deepEqual([media.width,media.height],[1080,1920]);
    fs.writeFileSync('.cache/episodes-022-041/future-browser.json',JSON.stringify({report,article:{title:article.title,canonical:article.canonical}},null,2));
    console.log('PASS: independent execution states, replay, controls and responsive article.');
  }finally{await browser.close({silent:true});}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
