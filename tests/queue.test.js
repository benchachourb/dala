import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pack, unpack } from '../assets/pack.js';
import { ahead, chain, checkTicket, cleanTicket, compare, newLog, replay, seal, ticketFor } from '../src/queue.js';

test('numbers, roll calls, leaving and coming back', () => {
  const log = [...newLog('abcdef0123', 'x', 2, 1), ['j', 2, 'a'], ['j', 3, 'b'], ['j', 4, 'c'], ['r', 5, [2]], ['r', 6, [2, 3]], ['s', 7, 1]];
  const q = replay(log);
  assert.deepEqual(q.people.map((p) => p.status), ['served', 'absent', 'waiting']);
  assert.equal(ahead(q, 3), 0);
  assert.equal(ahead(replay([...log, ['b', 8, 2]]), 3), 1);
  assert.equal(replay([...log, ['r', 8, []]]).people[2].misses, 0);
});
test('impossible or hostile lists are refused', () => {
  const g = newLog('abcdef0123', 'x', 2, 1), j = ['j', 2, 'a'];
  for (const bad of [[], {}, [j], [...g, ...g], [...g, ['j', 2, ' ']], [...g, ['j', 2, 'a'.repeat(41)]], [...g, ['s', 2, 1]], [...g, j, ['s', 3, 1], ['s', 4, 1]], [...g, j, ['r', 3, [1, 1]]], [...g, j, ['b', 3, 1]], [...g, ['z', 2, 1]], [...g, ['j', 2, 'a', 1]], [['g', 1, '<b>', 'x', 2]]]) assert.throws(() => replay(bad));
  assert.equal(cleanTicket({ id: 'abcdef0123' }), null);
});
test('any change before a person breaks their seal, later events do not', async () => {
  const log = [...newLog('abcdef0123', 'x', 2, 1), ...[...'abcdefgh'].map((name, i) => ['j', i + 2, name])];
  const hashes = await chain(log), ticket = ticketFor(replay(log), hashes, 5);
  assert.deepEqual(cleanTicket(ticket), ticket);
  assert.equal(checkTicket(ticket, await chain([...log, ['j', 99, 'z'], ['s', 100, 1]])), 'same');
  assert.equal(checkTicket(ticket, hashes.slice(0, 3)), 'older');
  const forged = [log.toSpliced(2, 0, ['j', 2, 'friend']), log.toSpliced(2, 1), log.with(2, log[3]).with(3, log[2]), log.with(1, ['j', 2, 'friend']), log.with(5, ['j', 6, 'E'])];
  for (const f of forged) assert.equal(checkTicket(ticket, await chain(f)), 'changed');
  // The seal written on paper changes for the forged list too.
  assert.notEqual(seal((await chain(forged[0]))[5]), seal(ticket.hash));
  assert.match(seal(ticket.hash), /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  assert.deepEqual(compare(hashes, await chain(forged[0])), { result: 'changed', at: 2 });
  assert.equal(compare(hashes, hashes.slice(0, 4)).result, 'older');
});
test('links survive the round trip, and oversized data is refused', async () => {
  const log = [...newLog('abcdef0123', 'القنصلية', 2, 1766570000000), ...Array.from({ length: 200 }, (_, i) => ['j', 1766570000000 + i * 60000, `محمد ${i}`])];
  const text = await pack(log);
  assert.match(text, /^[01][\w-]+$/);
  assert.deepEqual(await unpack(text), log);
  await assert.rejects(async () => unpack(await pack('a'.repeat(2e6))));
  await assert.rejects(() => unpack('9abc'));
});

