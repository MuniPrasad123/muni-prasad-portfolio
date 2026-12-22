import assert from 'node:assert/strict';

const instances = [
  {id: 'old', ready: true, draining: true},
  {id: 'starting', ready: false, draining: false},
  {id: 'healthy', ready: true, draining: false},
];
const eligibleForNewRequests = instances =>
  instances.filter(instance => instance.ready && !instance.draining);

assert.deepEqual(eligibleForNewRequests(instances).map(instance => instance.id), ['healthy']);
assert.deepEqual(eligibleForNewRequests(instances.slice(0, 2)), []);
assert.equal(instances.find(instance => instance.id === 'old').draining, true);
console.log('PASS: fresh requests avoid starting and draining instances; no eligible instance is explicit.');
