# Node.js — Cheat Sheet

> **In one line:** JavaScript running on the server. One main thread handles many requests at once by never waiting on I/O.

## Node.js and asynchronous I/O

- **V8** runs your JavaScript; **libuv** handles files, network and timers.
- **Event loop** — your code runs on one thread; slow I/O happens in the background and its callback runs when done.
- A small **thread pool** (4 by default) does file system, DNS and crypto work.
- **Great for:** APIs, chat, streaming. **Not for:** heavy CPU work on the main thread.

> **Example** While one request waits for a database response, the event loop can process the next request. A large synchronous calculation can block both.

## Callbacks, promises and timers

Timer callbacks run when eligible. Node also processes promise reactions and next-tick callbacks. At the top level of a CommonJS module, the following example prints `nextTick` first. ES module evaluation can change that order.

```js
setTimeout(() => console.log('timeout'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
// nextTick → promise → timeout
```

> **Example** A resolved Promise can update the request state before a zero-delay timer runs. Avoid depending on timer precision for ordering.

## CommonJS and ES modules

- **CommonJS** — `require()` / `module.exports` (older default).
- **ES Modules** — `import` / `export`; turn on with `"type": "module"`.

> **Example** In a package configured for ES modules, expose `export function total() {}` and consume it with `import { total } from './total.js'`.

## Async/await and Promise.all

- Callbacks → Promises → **async/await** (use this).
- Run things in parallel: `await Promise.all([a(), b()])`.
- Always handle errors (`try/catch`, `.catch`).

> **Example** A profile and a list of regions can load concurrently. Wait for the profile before loading information that depends on its ID.

## Streams and backpressure

Handle big data piece by piece instead of all at once.
- Types: **Readable**, **Writable**, **Duplex**, **Transform**.
- `pipeline()` connects them and handles **backpressure** (slow receiver).
```js
await pipeline(fs.createReadStream('big.log'), zlib.createGzip(), fs.createWriteStream('big.log.gz'));
```

> **Example** A server streams a large report in chunks. When the client reads slowly, backpressure limits how much data builds up in memory.

## Worker threads and processes

- **cluster** / **PM2** — several Node processes share one port.
- **worker_threads** — run CPU-heavy JS on other threads.
- **child_process** — run other programs.

> **Example** Move a CPU-heavy image resize into a worker so the main event loop remains available for other HTTP requests.

## Express routes and middleware

```js
const app = express();
app.use(express.json());                         // middleware: parse JSON
app.get('/users/:id', async (req, res, next) => {
  try { res.json(await findUser(req.params.id)); }
  catch (err) { next(err); }                      // send to the error handler
});
app.use((err, req, res, next) => res.status(500).json({ error: 'Something went wrong' }));
```
- **Middleware** — `(req, res, next)` functions that run in order.
- Alternatives: **Fastify** (faster), **NestJS** (structured, Angular-like).

> **Example** Request logging runs before `GET /orders/:id`. The handler reads the ID and returns the result as JSON.

## Dependencies and lockfiles

- `dependencies` (needed to run) vs `devDependencies` (needed to build/test).
- `package-lock.json` locks exact versions; use `npm ci` in CI.
- `^1.2.3` → allows 1.x updates; `~1.2.3` → allows 1.2.x only.

> **Example** A CI job uses `npm ci` with a committed lockfile to install the tested dependency versions.
