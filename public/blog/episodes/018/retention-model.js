/* Deterministic entry-count teaching model, not a JVM or Caffeine implementation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CartRetention=api})(globalThis,function(){
 const phases=['Asha changes quantity from 1 to 2','First, the normal cart-save and read flow','Customers leave; copies stay','GC follows the references','Bound copies, keep original carts','Asha returns to her cart'];
 function state(step,scenario='retention'){
  if(!Number.isInteger(step)||step<0||step>5)throw Error('Invalid step');
  if(!['retention','failure','healthy','expiry'].includes(scenario))throw Error('Unknown scenario');
  const healthy=scenario==='healthy',store=(healthy?[2,18,30,30,30,30]:[2,2,30,30,30,30])[step];
  let cached=healthy?[2,8,8,8,8,8][step]:[2,2,30,30,8,8][step];
  const expired=scenario==='expiry'&&step>=4;
  if(expired)cached=step===4?0:1;
  const miss=step===5&&!healthy,failed=miss&&scenario==='failure';
  const title=healthy?['Morning: a useful cache','The cache warms to its limit','The useful live set stabilizes','Reachable useful copies remain','A bounded cache is not automatically a leak','Asha uses a cached copy'][step]:expired&&step===4?'Idle expiry removes cached copies':phases[step];
  const explanations=[
   healthy?'Asha changes quantity from 1 to 2 and receives the refreshed cart normally. This control shows useful temporary copies without claiming a memory leak.':'Asha changes quantity from 1 to 2. She expects a refreshed quantity and total, but sees Loading. The counters count different shoppers’ cached cart copies, not product quantities or prices.',
   healthy?'New arrivals warm a cache already limited to eight entries. Its retained population stabilizes rather than growing forever.':'Normally, the API saves the cart in the database, then invalidates an old cached copy after commit. Later reads can reuse a valid copy or reload the saved cart on a miss. A cache is temporary; the database holds the original.',
   healthy?'A stable, size-limited population can be useful. A growing Java memory chart alone cannot prove a leak.':'Many shoppers visited and left. Thirty distinct cart copies remain in the map. A reference is a live link to an object; the service still holds these links. Asha’s small request shares memory with those old copies.',
   healthy?'Garbage collection keeps useful copies that still have live links. Compare memory remaining after collection under similar workloads.':'Garbage collection follows live links: singleton → map → snapshots. The map still points to all thirty copies, so GC keeps them. Business expiry is not the same as being unreachable.',
   expired?'The teaching cache has advanced beyond its idle lifetime. Its cached copies expire; all thirty original carts remain in the modeled authoritative store.':healthy?'Keep measuring memory, processor use, response times and errors. This diagram has not proved a leak or a speedup.':'A bounded policy keeps eight recent copies and releases references to twenty-two others. They become eligible for collection if no other live references exist; this is not a measured heap reduction.',
   failed?'Asha misses the cache, but the store request fails. Show a controlled retryable error. Do not return a fabricated empty cart or delete the stored record.':healthy?'Asha receives a useful cached snapshot. At critical operations, validate current price, stock and ownership using authoritative rules.':'Asha misses the cache. After authorization, load her saved cart from the database (the authoritative store) and cache a fresh copy. Eviction never deleted her cart.',
  ];
  return {step,scenario,title,detail:explanations[step],cached,store,capacity:8,eligible:!healthy&&step>=4?30-cached:0,active:step===0?0:step===1?1:step<5?2:3,miss,failed,customer:healthy?'Healthy control: quantity and total refresh normally.':failed?'Please retry loading your saved cart.':step===5?'Saved cart reloaded. Show the confirmed quantity and total.':step===2||step===3?healthy?'Cart works; a stable cache is not proof of a leak.':'The cart keeps loading; she cannot confirm the updated total.':'Expected: quantity 2 and a refreshed total. Observed: Loading.'};
 }
 function capacity(unique,limit){if(!Number.isInteger(unique)||!Number.isInteger(limit)||unique<1||limit<1)throw Error('Invalid capacity inputs');return {unbounded:unique,bounded:Math.min(unique,limit),originals:unique}}
 return {state,capacity};
});
