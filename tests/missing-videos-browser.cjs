/* eslint-disable @typescript-eslint/no-require-imports -- Local browser validation. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {openBrowser} = require('@remotion/renderer');

const base = process.env.SERIES_PREVIEW_URL || 'http://localhost:3004';
const lessons = [
  {episode:'014', slug:'cqrs-eventual-consistency-order-status', scenario:'Lag, recovery, and stale replay',
    steps:['Confirmed checkout; syncing account','No new payment request','My Orders becomes Paid','Older snapshot ignored']},
  {episode:'020', lab:'comparison-lab.html', slug:'completablefuture-timeouts-payment-reconciliation', scenario:'Timeout, late success, duplicate event',
    steps:['Stores the logical attempt','Persists UNKNOWN; returns pending','Reuses operation A','One confirmed attempt and outbox','No duplicate fulfillment intent']},
  {episode:'021', slug:'java21-sealed-events-safe-order-transitions', scenario:'Cancellation mistaken for paid event',
    steps:['Records cancellation pending','Requests a fulfillment hold','Blocks dispatch when cancellation wins','Displays the actual confirmed outcome']},
];

async function main() {
  const browser = await openBrowser('chrome');
  const report = [];
  try {
    const page = await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
    await page._client().send('Network.enable');
    await page._client().send('Network.setCacheDisabled',{cacheDisabled:true});
    for (const width of [1440,390]) {
      await page.setViewport({width,height:1050,deviceScaleFactor:1});
      for (const lesson of lessons) {
        await page.goto({url:base+'/blog/'+lesson.slug,timeout:60000});
        const media = await page.evaluate(async () => {
          const video = document.querySelector('#lesson-video video');
          const heading = document.querySelector('h1').textContent;
          const track = video.textTracks[0];
          track.mode = 'hidden';
          video.muted = true;
          await video.play();
          for (let n=0; n<40 && (!track.cues?.length || !video.currentTime); n++) {
            await new Promise(resolve=>setTimeout(resolve,100));
          }
          video.pause();
          return {
            heading, duration:video.duration, played:video.currentTime, source:video.getAttribute('src') || video.currentSrc,
            hasLab:!!document.querySelector('#interactive-lab iframe'), width:video.videoWidth,
            height:video.videoHeight, cues:track.cues?.length, overflow:document.documentElement.scrollWidth-innerWidth,
          };
        });
        assert.ok(media.heading && media.hasLab);
        assert.ok(media.duration>=45 && media.duration<=90 && media.played>0 && media.cues>=15);
        assert.match(media.source, new RegExp('/'+lesson.episode+'/redesign/lesson\\.mp4$'));
        assert.deepEqual([media.width,media.height],[1080,1920]);
        assert.ok(media.overflow<=1);
        await page.goto({url:base+'/blog/episodes/'+lesson.episode+'/'+(lesson.lab || 'lab.html'),timeout:60000});
        const simulation = await page.evaluate(() => {
          const get = id=>document.getElementById(id);
          const scenario = get('scenario').selectedOptions[0].text;
          const steps = [];
          while (!get('next').disabled && steps.length < 30) {
            get('next').click();
            steps.push(get('safe-state').textContent);
          }
          const traceCount = get('trace').children.length;
          get('previous').click();
          const canGoForward = !get('next').disabled;
          get('reset').click();
          const reset = get('previous').disabled;
          get('play').click();
          const autoplayAdvanced = !get('previous').disabled;
          get('play').click();
          const paused = get('play').getAttribute('aria-pressed') === 'false';
          return {scenario, steps, traceCount, canGoForward, reset, autoplayAdvanced, paused, overflow:document.documentElement.scrollWidth-innerWidth};
        });
        assert.equal(simulation.scenario,lesson.scenario);
        assert.deepEqual(simulation.steps,lesson.steps);
        assert.equal(simulation.traceCount,lesson.steps.length);
        assert.ok(simulation.canGoForward && simulation.reset && simulation.autoplayAdvanced && simulation.paused);
        assert.ok(simulation.overflow<=1);
        report.push({episode:lesson.episode, viewport:width, media, simulation});
      }
    }
  } finally {
    await browser.close({silent:true});
  }
  const directory = '.cache/episode019';
  fs.mkdirSync(directory,{recursive:true});
  fs.writeFileSync(directory+'/missing-videos-browser.json', JSON.stringify(report,null,2));
  console.log('Verified the videos, caption tracks, and matching simulator steps in all six desktop and mobile views.');
}

main().catch(error=>{console.error(error);process.exitCode=1;});
