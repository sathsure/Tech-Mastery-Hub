# React — Cheat Sheet

> **In one line:** a library for building UIs from components. When data (state) changes, React updates the screen for you.

## Components, props and state

- **Component** — a function that returns JSX (HTML-like code).
- **Props** — inputs from the parent. Read-only.
- **State** — data the component owns. Changing it re-renders the component.
- **One-way data flow** — data goes down through props; events go up through callbacks.

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

> **Example** A product card receives a name through props. Its local count increases on each click. Two instances can display different counts.

## Rendering and list keys

- **Virtual DOM** — React builds a light copy of the page, compares it with the last one, and changes only what's different.
- **Keys** — give list items a stable unique `key` so React can track them.
- **A component re-renders when** its state changes, its parent re-renders, or a context it uses changes.

> **Example** After sorting a table, `key={row.id}` keeps the edited value attached to the same user. A position-based key could attach it to a different row.

## Choosing a hook

- `useState` — local state.
- `useEffect` — run code after render (fetch data, subscriptions).
- `useRef` — keep a value or DOM element without re-rendering.
- `useMemo` — remember a calculated value.
- `useCallback` — remember a function.
- `useContext` — read shared data (theme, logged-in user).
- `useReducer` — state with many actions (like a mini Redux).
- **Rules** — call hooks at the top level only, never inside `if` or loops.

> **Example** Use `useState` to show a timer value and `useRef` to remember its interval ID. Changing the ID alone does not require a render.

## Effects and cleanup

```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);   // cleanup
}, []);                              // no reactive dependencies
```
- No array → runs after every render.
- `[]` runs on mount. Development Strict Mode can repeat setup and cleanup.
- `[userId]` → runs on mount and when `userId` changes.

> **Example** A live scoreboard starts a timer on mount. Cleanup stops it when the user leaves the page, so returning creates only one active timer.

## State updates

- Updates are batched; use `setCount(c => c + 1)` when the new value depends on the old one.
- Never change state directly — make a copy: `setItems([...items, x])`.
- **Lifting state up** — move shared state to the nearest common parent.
- **Controlled input** — React holds the value (`value` + `onChange`).

> **Example** Two calls to `setCount(c => c + 1)` increase the count from 3 to 5 because each update receives the previous result.

## Lifting state and context

- **Context** — pass data deep without passing props through every level.
- **Redux Toolkit / Zustand** — global app state.
- **React Query / SWR** — cache data from APIs (loading, refetch, errors).

> **Example** A filter and results table need the same search term. Put the value in their common parent and pass it down.

## Render performance

- `React.memo` — skip re-render if props didn't change.
- `useMemo` / `useCallback` — keep values stable for memoized children.
- **Code splitting** — `lazy(() => import('./Page'))` + `<Suspense>`.
- Long lists → virtualization (render only visible rows).

> **Example** Use the profiler to see whether filtering 10,000 rows is slow. Memoize the filtered list only if its inputs often stay the same.

## Server rendering and hydration

- **CSR** — built in the browser. **SSR** — built on the server per request. **SSG** — built once at build time.
- **Server Components** — run only on the server and send no JS to the browser; `"use client"` marks interactive ones.

> **Example** A shop can send product details as HTML. Hydration then attaches the behavior for interactive controls such as Add to cart.
