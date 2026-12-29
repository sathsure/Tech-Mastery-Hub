import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const port = process.argv[2] ?? '8788';
assert.match(port, /^\d{1,5}$/);
assert.ok(Number(port)>0 && Number(port)<=65535);
const url = 'http://127.0.0.1:' + Number(port) + '/orders';
const id = randomUUID();
const place = (quantity, key = id) => fetch(url, {
  method: 'POST', redirect: 'error',
  headers: {'Content-Type':'application/json','Idempotency-Key':key},
  body: JSON.stringify({quantity})
});

const invalid = randomUUID();
assert.equal((await place(6, invalid)).status, 400);
assert.equal((await fetch(url + '/' + invalid, {redirect:'error'})).status, 404);
const replies = await Promise.all([place(2), place(2)]);
for (const reply of replies) {
  assert.equal(reply.status, 200);
  const order = await reply.json();
  assert.equal(order.id, id);
  assert.equal(order.total, 40);
}
assert.equal((await place(1)).status, 409);
let ready = false;
for (let n = 0; n < 20 && !ready; n++) {
  await new Promise(resolve => setTimeout(resolve, 500));
  ready = (await (await fetch(url + '/' + id, {redirect:'error'})).json()).receiptReady;
}
assert.equal(ready, true, 'worker did not issue a receipt');
console.log('Passed validation, concurrent retry, total, conflict and receipt checks.');
