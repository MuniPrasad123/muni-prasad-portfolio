import assert from 'node:assert/strict';

const transitions = {
  PENDING: {DEBIT_CONFIRMED: 'DEBIT_CONFIRMED'},
  DEBIT_CONFIRMED: {CREDIT_CONFIRMED: 'CREDIT_CONFIRMED', CREDIT_REJECTED: 'COMPENSATION_PENDING'},
  COMPENSATION_PENDING: {REVERSAL_CONFIRMED: 'REVERSED'},
};

function apply(transfer, event) {
  if (transfer.events.has(event.id)) return transfer;
  const next = transitions[transfer.state]?.[event.type];
  if (!next) return transfer;
  return {state: next, events: new Set([...transfer.events, event.id])};
}

const start = {state: 'PENDING', events: new Set()};
const debit = {id: 'debit-1', type: 'DEBIT_CONFIRMED'};
const reject = {id: 'credit-1', type: 'CREDIT_REJECTED'};
const reverse = {id: 'reverse-1', type: 'REVERSAL_CONFIRMED'};
assert.equal(apply(start, reject), start);
const debited = apply(start, debit);
assert.equal(apply(debited, debit), debited);
const pending = apply(debited, reject);
assert.equal(pending.state, 'COMPENSATION_PENDING');
assert.equal(apply(pending, {id: 'timeout-1', type: 'REVERSAL_TIMEOUT'}), pending);
assert.equal(apply(pending, reverse).state, 'REVERSED');
assert.equal(apply(debited, {id: 'credit-2', type: 'CREDIT_CONFIRMED'}).state, 'CREDIT_CONFIRMED');
console.log('PASS: duplicate, out-of-order, rejected credit, unresolved reversal, and success cases.');
