# JavaScript — Cheat Sheet

> **In one line:** the language of the web. It runs one thing at a time and handles waiting (network, timers) with callbacks and promises.

## Values, types and variable scope

- **`let`** — can change, lives inside its `{ }` block.
- **`const`** — can't be re-assigned (but an object's insides can still change).
- **`var`** — old way; lives in the whole function. Avoid it.
- **Primitive types** — `string, number, boolean, null, undefined, bigint, symbol`. Everything else is an **object** (arrays and functions too).
- **`===`** — compares type and value. Always use it instead of `==`.
- **Falsy values** — `false, 0, "", null, undefined, NaN`. Everything else is truthy (even `[]` and `{}`).

> **Example** A form returns `"2"` as text. `Number("2") + 1` gives 3, while `"2" + 1` gives the text “21”.

## Functions, scope and closures

- **Scope** — where a variable can be seen: global, function, or block.
- **Hoisting** — bindings are set up before statements execute. Accessing a `let` or `const` binding before initialization raises a ReferenceError.
- **Closure** — a function remembers the variables around it, even later.

```js
function counter() {
  let count = 0;
  return () => ++count;   // remembers count
}
const next = counter();
next(); next();           // 2
```

- **Arrow function** — short syntax `(a) => a * 2`; it has no own `this`.
- **Higher-order function** — takes or returns a function (`map`, `filter`).
- **Debounce** — wait until the user stops (search box). **Throttle** — at most once per N ms (scroll).

> **Example** `const addTax = rate => amount => amount * (1 + rate)` creates a function that remembers its rate. `addTax(0.2)(100)` returns 120.

## How this is bound

- `obj.fn()` → `this` is `obj`.
- Plain `fn()` → `undefined` (strict mode).
- `new Fn()` → the new object.
- Arrow function → `this` of the code around it.
- `call` / `apply` run a function with a chosen `this`; `bind` returns a new function with it fixed.

> **Example** `cart.total()` receives `cart` as the receiver. Passing `cart.total.bind(cart)` as a callback keeps that receiver.

## Objects and prototypes

- **Prototype** — objects inherit from another object; missing properties are looked up there.
- **`class`** — nicer syntax over prototypes. `extends` to inherit.
- **Copy** — `{...obj}` copies one level; `structuredClone(obj)` copies everything.

> **Example** Two shopping carts can each own an items array and share a single `add` method on the prototype.

## Array transformations

- `map` → new array, each item changed. `filter` → new array, some items. `reduce` → one value.
- `find` → first match. `some` / `every` → true/false.
- `slice` copies part (safe). `splice` and `sort` change the original.

```js
[1, 2, 3].map(n => n * 2);              // [2, 4, 6]
[1, 2, 3].reduce((sum, n) => sum + n, 0); // 6
```

> **Example** `[5, 12, 18].filter(n => n >= 10).map(n => n * 2)` returns `[24, 36]`. Only eligible purchases earn double points.

## Destructuring and optional chaining

- Destructuring `const { name } = user`, spread `[...a, ...b]`, template strings `` `Hi ${name}` ``.
- `user?.address?.city` — safe access. `x ?? "default"` — fallback only for `null`/`undefined`.
- `Map` (any key type), `Set` (unique values).
- Modules: `import` / `export`.

> **Example** `user.address?.city ?? "Unknown"` keeps a profile page readable when a new customer has no saved address.

## Promises, async/await and the event loop

- **Event loop** — runs your code, then all **microtasks** (promises), then one **task** (timers, clicks), and repeats.
- **Promise** — a value that arrives later: pending → fulfilled or rejected.
- **async/await** — write async code like normal code; use `try/catch` for errors.
- `Promise.all` — wait for all (fails on the first error). `Promise.allSettled` — wait for all, never fails.

```js
console.log(1);
setTimeout(() => console.log(2));
Promise.resolve().then(() => console.log(3));
console.log(4);          // prints 1 4 3 2
```

> **Example** A click handler shows a loading message, awaits an API response, then displays the receipt. While it waits, the browser can handle another click.

## DOM events and browser storage

- **Event bubbling** — an event goes from the clicked element up to its parents.
- **Event delegation** — one listener on the parent handles all children.
- **Storage** — `localStorage` (stays), `sessionStorage` (one tab), cookies (sent to the server).
- **`defer`** script — runs after the page is parsed, in order. **`async`** — runs as soon as it loads.
- **Garbage collection** — memory that nothing points to is freed automatically.

> **Example** One listener on a list can handle clicks on rows loaded later. Find the row with `event.target.closest('li')`.
