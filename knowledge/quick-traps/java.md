# Java — Quick Traps

### 1. Why does == fail on matching strings?
- ❌ `new String("PAID") == "PAID"` returns `false` even though the letters match.
- **Why** `==` checks whether both references point to one object. Interned literals can make this appear to work.
- ✅ Use `"PAID".equals(status)` to compare the text, even if `status` is null.

### 2. Why does == work for 127 but sometimes fail for 128?
- ❌ `Integer a = 128, b = 128;` looks like two equal values, yet `a == b` can return `false`.
- **Why** Boxed constants from -128 through 127 share instances. A JVM may cache more values. `==` still checks object identity here.
- ✅ Use `Objects.equals(a, b)` for numeric equality of two `Integer` values.

### 3. Why can a HashSet miss an equal object?
- ❌ Two customers share an ID. `customers.contains(copy)` unexpectedly returns `false`.
- **Why** If `equals` compares IDs but `hashCode` differs, the set can search in the wrong bucket.
- ✅ Build both methods from the same stable fields. A `record CustomerId(long id) {}` supplies both.

### 4. Why does changing a map key break lookup?
- ❌ After `prices.put(item, 20)`, editing the item name can make `prices.get(item)` return `null`.
- **Why** If the name contributes to the hash, the lookup may search a different bucket. The entry is still in the map.
- ✅ Use a stable key such as `pricesById.put(item.id(), 20)`.

### 5. Why does removing a list item skip the next one?
- ❌ Calling `list.remove(s)` inside a for-each loop can skip an element or throw `ConcurrentModificationException`.
- **Why** The loop uses an iterator. Changing the list behind its back invalidates its position.
- ✅ On a mutable list, use `list.removeIf(String::isEmpty)` or remove through the iterator.

### 6. Why can I replace an item but not add one?
- ❌ `Arrays.asList(1, 2).add(3)` throws `UnsupportedOperationException`.
- **Why** The list wraps a fixed-length array. `set` replaces a slot, but adding would require another slot.
- ✅ Use `new ArrayList<>(Arrays.asList(1, 2))` when the size needs to change.

### 7. Why does a shared HashMap lose counts?
- ❌ Two requests read 4 and both write 5. You expected 6.
- **Why** A read followed by a write is two operations, even on a thread-safe map.
- ✅ Use `ConcurrentHashMap` with `counts.merge(id, 1, Integer::sum)` for one atomic update per key.

### 8. Why does volatile still lose increments?
- ❌ Two threads increment `volatile int count` from 0. The result can be 1.
- **Why** Visibility lets threads see changes. It does not combine the read, addition and write in `count++`.
- ✅ Use `counter.incrementAndGet()` on a shared `AtomicInteger` or protect the update with a lock.

### 9. Why does finally change the return value?
- ❌ `try { return 1; } finally { return 2; }` returns 2.
- **Why** The second return replaces the pending result. It can also hide an exception.
- ✅ Keep cleanup in `finally` and return from the main method body.

### 10. Can a method replace the caller’s object?
- ❌ A method runs `cart = new Cart()` but the caller still sees the old cart.
- **Why** Java copies the reference into a local parameter. `cart.clear()` changes the shared object. Reassigning the local parameter changes only that copy.
- ✅ Return a replacement and assign it in the caller, as in `cart = reset(cart)`.

### 11. Why is building a long string in a loop slow?
- ❌ `text += line` repeatedly copies a growing result.
- **Why** Strings are immutable. Rebuilding long prefixes wastes time and memory.
- ✅ Append each line to a `StringBuilder` and call `toString()` once.

### 12. What if Optional is empty?
- ❌ `findUser(id).get()` throws `NoSuchElementException` for an unknown ID.
- **Why** An `Optional` represents either a value or its absence. Calling `get()` assumes a value exists.
- ✅ For display, use `findUser(id).map(User::getName).orElse("Guest")`.

### 13. Why can’t a stream run twice?
- ❌ Calling `stream.toList()` after `stream.count()` can throw `IllegalStateException`.
- **Why** The terminal operation consumes the pipeline. A stream does not hold a reusable copy of the data.
- ✅ Collect once and call `list.size()`, or create another stream from the source.

### 14. Can static methods be overridden?
- ❌ `Parent p = new Child(); p.label();` calls the parent version if `label` is static.
- **Why** Static methods belong to the declared type. A child can hide the method, but runtime dispatch applies only to instance methods.
- ✅ Write `Parent.label()` for a static method. Use an instance method for behavior that varies by object.

### 15. Why does 5 divided by 2 give 2?
- ❌ `double result = 5 / 2;` stores `2.0`.
- **Why** Both operands are integers. Java discards the fractional part before converting the result to double.
- ✅ Use `5 / 2.0` to get `2.5`.
