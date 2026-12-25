# TypeScript — Cheat Sheet

> **In one line:** JavaScript with types. Mistakes are caught while you write code; the types are removed when it runs.

## Primitive types, arrays and unions

- `string`, `number`, `boolean`, arrays `number[]`, tuples `[string, number]`.
- **`any`** — turns checking off. Avoid it.
- **`unknown`** — "could be anything"; you must check it before use. The safe `any`.
- **`never`** — a value that can't happen (a function that always throws).
- **`void`** — a function returns nothing.

```ts
let id: number = 5;
let names: string[] = ["A", "B"];
function log(msg: string): void { console.log(msg); }
```

> **Example** `type Status = 'pending' | 'paid'` makes `'payed'` a compile-time error.

## Interfaces and type aliases

- **`interface`** — describes an object's shape. Can be extended and merged.
- **`type`** — can also describe unions, tuples and primitives.
- Simple rule: `interface` for objects, `type` for unions.

```ts
interface User { id: number; name: string; email?: string }   // ? = optional
type Status = "loading" | "success" | "error";                  // union of fixed values
```

> **Example** Use an interface for a product with an ID and a name. A type alias can describe the possible payment states.

## Type narrowing

Checking a value so TypeScript knows its exact type.
- `typeof x === "string"`, `x instanceof Date`, `"email" in user`.
- **Discriminated union** — a shared field (like `kind`) tells the cases apart.

```ts
type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };
function area(s: Shape) {
  return s.kind === "circle" ? Math.PI * s.r ** 2 : s.side ** 2;
}
```

> **Example** For `id: number | string`, test `typeof id === 'string'` before calling `id.trim()`.

## Generics

Write once, keep the type.
```ts
function first<T>(items: T[]): T { return items[0]; }
first([1, 2]);      // TypeScript knows it's a number
```

> **Example** `function first<T>(xs: T[]): T | undefined { return xs[0]; }` keeps the element type and handles an empty list.

## Utility types

- `Partial<T>` — all fields optional.
- `Required<T>` — all fields required.
- `Readonly<T>` — nothing can change.
- `Pick<T, "a">` — keep some fields. `Omit<T, "a">` — drop some fields.
- `Record<K, V>` — an object with keys `K` and values `V`.
- `ReturnType<typeof fn>` — the type a function returns.

```ts
type UserUpdate = Partial<User>;          // for PATCH requests
type Public = Omit<User, "email">;
```

> **Example** `Pick<User, 'id' | 'name'>` describes just the fields a user badge needs. The API must still omit private fields from its response.

## Classes

- `public`, `private`, `protected`, `readonly`, `abstract`.
- Short constructor: `constructor(private http: HttpClient) {}` (common in Angular).

> **Example** A constructor can receive an HTTP client. A method can reuse it for every request made by that service.

## Type checking and runtime validation

- **Structural typing** — types match by shape, not by name.
- **Type assertion** `x as User` — you tell the compiler to trust you (no runtime check).
- **`as const`** — makes values fixed and read-only.
- **Enums** — named constants; a union of strings is often simpler.
- **`.d.ts` files** — types for JavaScript libraries (`@types/...`).
- **`tsconfig.json`** — compiler settings; turn on `"strict": true`.

> **Example** `response as Order` does not check a response from another server. Validate the required fields when reading the JSON.
