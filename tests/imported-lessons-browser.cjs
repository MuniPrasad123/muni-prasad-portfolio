/* eslint-disable @typescript-eslint/no-require-imports -- Local review browser. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const {openBrowser} = require('@remotion/renderer');

const origin = process.env.SERIES_PREVIEW_URL || 'http://localhost:3004';
const filter = new Set(process.argv.slice(2));
const lessons = Array.from({length:20}, (_, index) => {
  const episode = String(index+22).padStart(3,'0');
  const folder = path.join('content/lessons','episode-'+episode);
  const file = fs.readdirSync(folder).find(name=>name.endsWith('.md'));
  return {episode,...matter(fs.readFileSync(path.join(folder,file),'utf8')).data};
}).filter(lesson=>!filter.size || filter.has(lesson.episode));

async function ready(page, read) {
  for (let attempt=0; attempt<40; attempt++) {
    try {
      const result = await page.evaluate(read);
      if (result) return result;
    } catch (error) {
      if (!/context was destroyed|Cannot find context/i.test(String(error))) throw error;
    }
    await new Promise(resolve=>setTimeout(resolve,150));
  }
  throw new Error('The preview document did not finish loading');
}

async function checkWidth(browser, width) {
  const page = await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:width,onBrowserLog:null,onLog:()=>{}});
  await page.setViewport({width,height:960,deviceScaleFactor:1});
  const results = [];
  for (const lesson of lessons) {
    await page.goto({url:origin+'/blog/'+lesson.slug,timeout:90000});
    const article = await ready(page, () => document.querySelector('h1') && ({
      title:document.querySelector('h1')?.textContent,
      lab:document.querySelector('#interactive-lab iframe')?.getAttribute('src'),
      overflow:document.documentElement.scrollWidth-innerWidth,
      robots:document.querySelector('meta[name=robots]')?.content,
    }));
    assert.equal(article.title,lesson.title);
    assert.equal(article.lab,lesson.lab);
    assert.match(article.robots,/noindex/);
    assert.ok(article.overflow<=1);
    if (lesson.video) {
      const video = await page.evaluate(async () => {
        const player = document.querySelector('#lesson-video video');
        const captions = player.textTracks[0];
        const audio = new AudioContext();
        const source = audio.createMediaElementSource(player);
        const meter = audio.createAnalyser();
        source.connect(meter);
        meter.connect(audio.destination);
        player.volume = 0.5;
        captions.mode = 'hidden';
        await audio.resume();
        await player.play();
        const samples = new Float32Array(meter.fftSize);
        let peak = 0;
        for (let attempt=0; attempt<45 && (!captions.cues?.length || peak<0.01); attempt++) {
          await new Promise(resolve=>setTimeout(resolve,100));
          meter.getFloatTimeDomainData(samples);
          for (const sample of samples) peak = Math.max(peak,Math.abs(sample));
        }
        player.pause();
        const played = player.currentTime;
        const sought = new Promise(resolve=>player.addEventListener('seeked',resolve,{once:true}));
        player.currentTime = 10;
        await Promise.race([sought,new Promise(resolve=>setTimeout(resolve,4000))]);
        await audio.close();
        return {played, peak, seek:player.currentTime, volume:player.volume, cues:captions.cues?.length,
          duration:player.duration, size:[player.videoWidth,player.videoHeight]};
      });
      assert.ok(video.played>0 && video.cues>0 && video.duration>=45 && video.duration<=90);
      assert.ok(video.peak>=0.01 && video.seek>=9.9 && video.volume===0.5);
      assert.deepEqual(video.size,[1080,1920]);
    }
    const {compare} = await import('../blogs/episodes/'+lesson.episode+'/release-source/code/model.mjs');

    await page.goto({url:origin+lesson.lab,timeout:30000});
    const initial = await ready(page, () => {
      const slider = document.querySelector('input[type=range]');
      if (!slider || !document.querySelector('#a')?.textContent) return null;
      slider.focus();
      return {value:slider.value, pair:['#a','#b'].map(id=>Number(document.querySelector(id).textContent.replace(/[^0-9]/g,''))),
        overflow:document.documentElement.scrollWidth-innerWidth};
    });
    await page._client().send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    await page._client().send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    const changed = await page.evaluate(() => {
      const slider = document.querySelector('input[type=range]');
      const value = slider.value;
      const pair = ['#a','#b'].map(id=>Number(document.querySelector(id).textContent.replace(/[^0-9]/g,'')));
      document.querySelector('#reset').click();
      return {value,pair,reset:slider.value};
    });
    assert.ok(initial.overflow<=1);
    assert.notEqual(changed.value,initial.value);
    assert.deepEqual(initial.pair,compare(Number(initial.value)),lesson.episode);
    assert.deepEqual(changed.pair,compare(Number(changed.value)),lesson.episode);
    assert.equal(changed.reset,initial.value);
    results.push({episode:lesson.episode,width,title:article.title});
  }
  return results;
}

async function main() {
  const browser = await openBrowser('chrome');
  try {
    const results = [...await checkWidth(browser,1440),...await checkWidth(browser,390)];
    const report = filter.size ? 'media-browser.json' : 'browser.json';
    fs.writeFileSync('.cache/episodes-022-041/'+report,JSON.stringify(results,null,2));
    console.log('Verified '+results.length+' article and lab views, including keyboard adjustment and reset.');
  } finally {
    await browser.close({silent:true});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
