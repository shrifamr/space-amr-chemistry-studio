const assert = require('assert');
const WS = require('../js/labs/v2-polish.js');

function mockDoc(theme) {
  const els = {
    flF: { id: 'flF', type: 'number', value: '10', events: [], dispatchEvent(e){ this.events.push(e.type); } },
    chk: { id: 'chk', type: 'checkbox', checked: true, events: [], dispatchEvent(e){ this.events.push(e.type); } },
    pw:  { id: 'pw',  type: 'password', value: 'secret', events: [], dispatchEvent(e){ this.events.push(e.type); } }
  };
  const classes = new Set(theme === 'light' ? ['light-theme'] : []);
  return {
    body: { classList: { contains: c => classes.has(c), add: c => classes.add(c), remove: c => classes.delete(c) } },
    querySelectorAll: () => Object.values(els),
    getElementById: id => els[id] || null
  };
}

const d1 = mockDoc('light');
const saved = WS.serializeState(d1);
assert.strictEqual(saved.version, '2.1.0');
assert.strictEqual(saved.theme, 'light');
assert.strictEqual(saved.inputs.flF, '10');
assert.strictEqual(saved.inputs.chk, true);
assert.strictEqual('pw' in saved.inputs, false, 'Passwords must never be serialized');

const d2 = mockDoc('dark');
const count = WS.applyState(d2, saved);
assert.strictEqual(count, 2);
assert.strictEqual(d2.body.classList.contains('light-theme'), true);
console.log('PASS: 6 / 6 Workspace Save/Load v2.1 security & round-trip tests verified.');
