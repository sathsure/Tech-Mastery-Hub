# RxJS — Cheat Sheet

> **In one line:** RxJS treats async data (clicks, HTTP, timers) as a **stream** you can filter, change and combine, like an array that arrives over time.

## Observables, subscriptions and operators

- **Observable** — a stream of values. Subscribing starts listening. The producer may already be running.
- **Subscribe** — start listening: `next` (a value), `error`, `complete`.
- **Subscription** — call `unsubscribe()` to stop.
- **Operator** — a function inside `pipe()` that changes the stream.

```ts
interval(1000).pipe(
  map(n => n * 2),
  take(3),
).subscribe(v => console.log(v));   // 0, 2, 4
```

> **Example** A live bus tracker receives updated positions. One operator can keep only the selected route before the screen renders it.

## Observable vs Promise

| | Promise | Observable |
|---|---|---|
| Values | one | many |
| Start | executor runs on construction | cold sources start on subscription |
| Stop listening | no built-in cancellation | `unsubscribe()` can also trigger cleanup |

> **Example** A single file upload can return a Promise for the final URL. An Observable can also report progress from 0% to 100%.

## Cold and hot streams

- **Cold** — each subscriber gets its own run (each subscribe = new HTTP call).
- **Hot** — everyone shares one stream (mouse clicks).
- `shareReplay(1)` — share one result with many subscribers.

> **Example** Two subscribers to a cold HTTP Observable can trigger two requests. A shared live score feed can deliver the same update to both.

## Subject, BehaviorSubject and ReplaySubject

- **Subject** — new subscribers get only future values.
- **BehaviorSubject** — has a starting value; new subscribers get the latest one. Good for "current state".
- **ReplaySubject(n)** — new subscribers get the last `n` values.

> **Example** A new sidebar needs the latest selected account immediately. A BehaviorSubject supplies that current value as soon as the sidebar subscribes.

## switchMap, mergeMap, concatMap and exhaustMap

When each value starts another async call (like HTTP):
- **switchMap** — unsubscribe from the previous stream and follow the newest. → search box.
- **mergeMap** — run all calls at the same time. → independent uploads.
- **concatMap** — run calls one after another, in order. → ordered saves.
- **exhaustMap** — ignore new clicks while busy. → login button.

```ts
searchInput$.pipe(
  debounceTime(300),            // wait until typing pauses
  distinctUntilChanged(),       // skip if text is the same
  switchMap(q => this.http.get('/api', { params: { q } })),
);
```

> **Example** Use `concatMap` to save edits in order. Use `switchMap` for a search where only the latest term matters.

## Combining streams and handling errors

- **Change:** `map`, `scan` (running total).
- **Filter:** `filter`, `take`, `first`, `debounceTime`, `distinctUntilChanged`, `takeUntil`.
- **Combine:** `combineLatest` (latest of each), `forkJoin` (wait for all to finish, like `Promise.all`), `merge`, `withLatestFrom`.
- **Errors:** `catchError` (return a fallback), `retry(3)`.
- **Side effects:** `tap` (logging), `finalize` (like `finally`).
- **Create:** `of`, `from`, `interval`, `timer`, `fromEvent`.

> **Example** `combineLatest` can update a fare each time the route or travel date changes, once both have emitted.

## Subscription cleanup

- Single-response HTTP streams usually complete. Long-running timers and events need cleanup.
- Ways: the `async` pipe, `takeUntilDestroyed()`, `take(1)`, `takeUntil(destroy$)`, or `unsubscribe()`.

> **Example** Stop a dashboard timer when its component is destroyed. Opening the dashboard again should start one timer.
