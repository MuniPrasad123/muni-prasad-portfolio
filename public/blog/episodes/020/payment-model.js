// Deterministic teaching timeline. Seconds are simulated, not benchmark results.
(() => {
const defaults = Object.freeze({
  duration: 6, timeout: 2, outcome: 'success', retry: true,
  idempotency: true, reconciliation: true, cancel: false,
});

function timeline(input = {}, protectedPath = true) {
  const config = {...defaults, ...input};
  if (![config.duration, config.timeout].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Durations must be positive seconds');
  }
  const events = [{time: 0, kind: 'submit', operation: 0}];
  const attemptCount = config.retry && config.duration >= config.timeout ? 2 : 1;
  for (let index = 0; index < attemptCount; index++) {
    const start = index ? config.timeout + 0.5 : 0;
    if (index) events.push({time: start, kind: 'submit', operation: index});
    events.push({time: start + config.timeout, kind: 'deadline', operation: index});
    events.push({time: start + config.duration, kind: 'provider', operation: index});
    if (protectedPath && config.reconciliation) {
      events.push({time: start + config.duration + 1, kind: 'reconcile', operation: index});
    }
  }
  // At an exact deadline the teaching model processes the deadline first.
  events.sort((a, b) => a.time - b.time || ['submit','deadline','provider','reconcile'].indexOf(a.kind) -
    ['submit','deadline','provider','reconcile'].indexOf(b.kind));
  const state = {
    caller: 'Not submitted', worker: 'Not started', future: 'Incomplete',
    http: 'Not opened', gateway: 'Not started', database: 'No attempt',
    charges: 0, operations: 0, reconciliation: 'Not run', log: [], snapshots: [],
  };
  const operations = new Map();
  const calls = new Map();
  const snapshot = () => ({...state, log: [...state.log], snapshots: undefined});
  for (const event of events) {
    const {operation: callId, time, kind} = event;
    if (kind === 'submit') {
      const key = protectedPath && config.idempotency ? 'payment-A' : 'payment-' + callId;
      if (operations.has(key)) {
        state.caller = 'Retry reads saved attempt A';
        state.log.push({time, message: 'Retry reuses operation A; no new provider execution.'});
        state.snapshots.push({time, ...snapshot()});
        continue;
      }
      operations.set(key, {terminal: false, charged: false});
      calls.set(callId, {key, future: 'Incomplete'});
      state.operations++;
      if (!callId) {
        state.worker = 'payment-worker executing blocking HTTP call';
        state.http = 'Request in flight; awaiting response';
        state.gateway = 'Processing';
        state.caller = 'Request submitted; caller can return pending';
        if (protectedPath) state.database = 'PENDING — saved before provider call';
      }
      state.log.push({time, message: 'Executor accepts work; gateway starts operation ' + key + '.'});
    } else {
      const call = calls.get(callId);
      if (!call) continue;
      const payment = operations.get(call.key);
      if (kind === 'deadline' && call.future === 'Incomplete') {
        call.future = config.cancel ? 'Cancelled' : 'TimeoutException';
        if (!callId) {
          state.future = call.future;
          state.caller = protectedPath ? 'Payment pending; HTTP 202' : 'Payment failed; invites retry';
          state.database = protectedPath ? 'UNKNOWN — reconciliation required' : 'FAILED (incorrect inference)';
        }
        state.log.push({time, message: 'Local ' + call.future + '; supplier and gateway continue.'});
      }
      if (kind === 'provider') {
        payment.terminal = config.outcome !== 'uncertain';
        let gateway;
        if (config.outcome === 'success' || config.outcome === 'lost') {
          payment.terminal = true;
          if (!payment.charged) {state.charges++; payment.charged = true;}
          gateway = 'SUCCEEDED';
        } else {
          gateway = config.outcome === 'decline' ? 'DECLINED' : 'UNRESOLVED';
        }
        const responseKnown = ['success','decline'].includes(config.outcome);
        if (!callId) {
          state.gateway = gateway;
          state.http = responseKnown ? 'Response received' : 'Response unavailable; transport deadline required';
          state.worker = responseKnown ? 'Supplier finished' : 'Waiting until independent HTTP deadline';
        }
        if (call.future === 'Incomplete' && responseKnown) {
          call.future = 'Completed with ' + gateway;
          if (!callId) {
            state.future = call.future;
            state.database = gateway;
            state.caller = gateway === 'SUCCEEDED' ? 'Payment confirmed' : 'Payment declined';
          }
        } else if (call.future === 'Incomplete') {
          state.log.push({time, message: 'No response establishes a local outcome.'});
        }
        if (!callId && protectedPath && responseKnown) {
          state.database = gateway;
          state.caller = gateway === 'SUCCEEDED' ? 'Payment confirmed from verified supplier result' : 'Payment declined';
        }
        state.log.push({time, message: 'Gateway operation ' + call.key + ': ' + gateway + '.'});
      }
      if (kind === 'reconcile') {
        if (callId) {
          state.log.push({time, message:'Separate retry operation requires its own verified reconciliation.'});
          state.snapshots.push({time, ...snapshot()});
          continue;
        }
        if (payment.terminal) {
          state.database = payment.charged ? 'SUCCEEDED + one outbox intent per operation' : 'DECLINED';
          state.reconciliation = 'Verified provider lookup; guarded database transition';
          state.caller = payment.charged ? 'Payment confirmed from verified evidence' : 'Payment declined from verified evidence';
        } else {
          state.database = 'UNKNOWN — retry with backoff; escalate at deadline';
          state.reconciliation = 'Provider unresolved; no terminal status invented';
        }
        state.log.push({time, message: state.reconciliation + '.'});
      }
    }
    state.snapshots.push({time, ...snapshot()});
  }
  return state.snapshots;
}

if (typeof module !== 'undefined') {
  module.exports = {defaults, timeline};
} else {
  window.PaymentLesson = {defaults, timeline};
}
})();
