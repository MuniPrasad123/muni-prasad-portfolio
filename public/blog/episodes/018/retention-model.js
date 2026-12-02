/* Deterministic entry-count teaching model, not a JVM or Caffeine implementation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CartRetention=api})(globalThis,function(){
 const phases=['Morning: Asha adds two products','Unique carts arrive','Customers leave; copies stay','GC follows the references','Bound copies, keep original carts','Asha returns to her cart'];
 function state(step,scenario='retention'){
  if(!Number.isInteger(step)||step<0||step>5)throw Error('Invalid step');
  if(!['retention','failure','healthy','expiry'].includes(scenario))throw Error('Unknown scenario');
  const healthy=scenario==='healthy',store=[2,18,30,30,30,30][step];
  let cached=healthy?[2,8,8,8,8,8][step]:[2,18,30,30,8,8][step];
  const expired=scenario==='expiry'&&step>=4;
  if(expired)cached=step===4?0:1;
  const miss=step===5&&!healthy,failed=miss&&scenario==='failure';
  const title=healthy?['Morning: a useful cache','The cache warms to its limit','The useful live set stabilizes','Reachable useful copies remain','A bounded cache is not automatically a leak','Asha uses a cached copy'][step]:expired&&step===4?'Idle expiry removes cached copies':phases[step];
  const explanations=[
   'Asha has two products. Two shoppers have cached cart snapshots, with separate authoritative cart records. Products per cart and cached cart count are different quantities.',
   healthy?'New arrivals warm a cache already limited to eight entries. Its live set stabilizes rather than growing forever.':'Eighteen distinct cart IDs create eighteen snapshots. Replacing one key repeatedly would not itself create eighteen map entries.',
   healthy?'A stable bounded population may be useful retention. A growing heap chart alone cannot prove a leak.':'Thirty unique carts were cached. Shoppers left, but a live singleton still references the map, which references their snapshots.',
   healthy?'GC preserves the useful reachable copies. Compare post-GC trends and reference owners under similar workloads.':'GC sees singleton → map → snapshots. All thirty remain reachable, so this modeled collection removes none of those entries.',
   expired?'The teaching cache has advanced beyond its idle lifetime. Its cached copies expire; all thirty original carts remain in the modeled authoritative store.':healthy?'Keep measuring allocation, CPU, RSS and tail latency. No leak or speedup has been proved by this diagram.':'A bounded policy keeps eight recent copies and releases references to twenty-two others. They become eligible for collection if no other live references exist; this is not a measured heap reduction.',
   failed?'Asha misses the cache, but the store request fails. Show a controlled retryable error. Do not return a fabricated empty cart or delete the stored record.':healthy?'Asha receives a useful cached snapshot. At critical operations, validate current price, stock and ownership using authoritative rules.':'Asha misses the cache. After authorization, load her saved two-product cart from the authoritative store and cache a fresh copy. Eviction never deleted her cart.',
  ];
  return {step,scenario,title,detail:explanations[step],cached,store,capacity:8,eligible:!healthy&&step>=4?30-cached:0,active:step===0?0:step<4?2:step===4?2:3,miss,failed,customer:failed?'Please retry loading your saved cart.':step===5?'Asha sees her two saved products.':step===2||step===3?healthy?'Cart works; a stable cache is not proof of a leak.':'Cart may feel slow. These counts do not predict latency.':'Asha has two products in her cart.'};
 }
 function capacity(unique,limit){if(!Number.isInteger(unique)||!Number.isInteger(limit)||unique<1||limit<1)throw Error('Invalid capacity inputs');return {unbounded:unique,bounded:Math.min(unique,limit),originals:unique}}
 return {state,capacity};
});
