import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../public/blog/episodes/020/payment-model.js';
const {timeline} = model;

test('a Java deadline leaves provider processing and the worker waiting', () => {
  const state = timeline().find(state => state.time === 2);
  assert.equal(state.future, 'TimeoutException');
  assert.equal(state.gateway, 'Processing');
  assert.match(state.worker, /executing/);
  assert.match(state.database, /UNKNOWN/);
});
test('cancel(true) changes the future without undoing payment', () => {
  const states = timeline({cancel:true});
  assert.equal(states.find(state => state.time===2).future, 'Cancelled');
  assert.equal(states.at(-1).charges, 1);
  assert.match(states.at(-1).database, /SUCCEEDED/);
});
test('traditional retry can create two charges; protected replay reuses identity', () => {
  assert.equal(timeline({},false).at(-1).charges,2);
  assert.equal(timeline().at(-1).operations,1);
  assert.equal(timeline({idempotency:false}).at(-1).charges,2);
});
for (const outcome of ['success','decline','lost','uncertain']) {
  test('reconciliation handles '+outcome, () => {
    const final=timeline({outcome}).at(-1);
    assert.equal(final.charges,['success','lost'].includes(outcome)?1:0);
    assert.match(final.database,outcome==='decline'?/DECLINED/:outcome==='uncertain'?/UNKNOWN/:/SUCCEEDED/);
  });
}
test('a known result before deadline remains terminal', () => {
  const final=timeline({duration:1}).at(-1);
  assert.equal(final.operations,1);
  assert.match(final.future,/Completed/);
  assert.match(final.database,/SUCCEEDED/);
});
test('disabled reconciliation leaves an uncertain local outcome', () => {
  const final=timeline({reconciliation:false,outcome:'lost'}).at(-1);
  assert.match(final.database,/UNKNOWN/);
  assert.equal(final.charges,1);
});
test('a verified late supplier response can resolve UNKNOWN without lookup', () => {
  const final=timeline({reconciliation:false}).at(-1);
  assert.equal(final.future,'TimeoutException');
  assert.equal(final.database,'SUCCEEDED');
});
