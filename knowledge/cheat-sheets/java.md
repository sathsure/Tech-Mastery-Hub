# Java — Cheat Sheet

Java source compiles to bytecode. A compatible JVM runs that bytecode on each platform.

## JDK, JRE and JVM

- The **JDK** includes tools to build and run a program, including `javac`.
- The **JRE** is the runtime environment, including the JVM and libraries.
- The **JVM** executes bytecode. Its just-in-time compiler can turn frequently executed code into machine instructions.

```bash
javac Report.java
java Report
```

> **Example** A build server compiles `Report.java` into `Report.class`. A Linux server can run it if its Java runtime supports that class version and has the required dependencies.

## Encapsulation, abstraction and polymorphism

An object keeps related data and behavior together. An interface tells callers what they can ask for.

```java
interface Discount {
    int apply(int cents);
}

class MemberDiscount implements Discount {
    public int apply(int cents) {
        return cents - cents / 10;
    }
}
```

- **Abstraction** lets checkout use `Discount` without knowing how each offer works.
- **Encapsulation** keeps the calculation inside the implementing class.
- **Polymorphism** lets different implementations respond to the same method call. **Inheritance** lets a class extend a parent and override its methods.

> **Example** `new MemberDiscount().apply(5000)` returns `4500` cents. A seasonal discount can implement the same interface with a different calculation.

## Overloading and overriding

Overloading offers several parameter lists for one method name. Overriding replaces inherited behavior with an implementation in a subclass.

```java
class Printer {
    String print(int id) { return print("Order " + id); }
    String print(String text) { return text; }
}
class LabelPrinter extends Printer {
    @Override
    String print(String text) { return "[" + text + "]"; }
}
```

> **Example** `new LabelPrinter().print(7)` returns `[Order 7]`. The compiler selects the integer overload. Its call to `print(String)` uses the override on the actual object.

## Strings, immutability and equality

A `String` cannot change after creation. Its methods return a result that you can assign to a variable.

```java
String tag = "paid";
String label = tag.toUpperCase(Locale.ROOT);
System.out.println(tag);                  // paid
System.out.println(label.equals("PAID")); // true
```

- For objects, `==` compares references. `equals` can compare content.
- Use `StringBuilder` to assemble text in a loop.

> **Example** A status from a database and the literal `"PAID"` can hold the same text in separate objects. Compare the text with `"PAID".equals(status)`.

## List, Set and Map

Choose a collection by the question your program must answer.

```java
List<String> visits = List.of("A", "B", "A");
Set<String> users = new HashSet<>(visits);
Map<String, Integer> counts = new HashMap<>();
for (String id : visits) {
    counts.merge(id, 1, Integer::sum);
}
```

- A `List` preserves order and repeated values. A `Set` stores distinct values.
- A `Map` looks up a value by key. Generics such as `Map<String, Integer>` check the types at compile time.

> **Example** The activity log has three visits and two distinct users. `counts.get("A")` returns `2`.

## HashMap, equals and hashCode

A HashMap uses a hash to locate a bucket and equality to identify the matching key. Unequal keys may share a hash.

```java
record ProductId(String value) {}
Map<ProductId, Integer> stock = new HashMap<>();
stock.put(new ProductId("P7"), 12);
System.out.println(stock.get(new ProductId("P7"))); // 12
```

- Equal keys must have equal hash codes. Supply both methods when defining your own equality. A record derives them from its components.
- Keep the fields used for equality stable while the key is stored.

> **Example** A scanner creates a fresh ID object for each scan. Two scans of P7 still find the same stock record.

## Lambdas, streams and Optional

A lambda supplies behavior. A stream processes values through a sequence of operations. A terminal operation starts the work.

```java
List<Integer> prices = List.of(20, 5, 40);
int total = prices.stream()
    .filter(price -> price >= 10)
    .mapToInt(Integer::intValue)
    .sum();
```

- `filter` keeps matching values. `map` transforms each value. `flatMap` combines nested streams.
- `findFirst()` returns an `Optional`. Use `orElse` for a fallback when no value matches.

> **Example** Only items worth at least 10 credits earn points. The stream adds 20 and 40, so the eligible total is 60.

## Exceptions and resource cleanup

A checked exception must be caught or declared. Unchecked exceptions such as `IllegalArgumentException` can propagate without a declaration.

```java
String firstLine(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        return reader.readLine();
    }
}
```

- `throw` raises an exception. `throws` tells callers what a method might raise.
- Try-with-resources closes the reader even if reading fails.

> **Example** An import job cannot open today's file. The caller can report which file failed and stop the import before writing incomplete data.

## Threads, synchronization and atomic operations

Two threads can read the same old value and overwrite one another's updates. An atomic operation keeps a shared update indivisible.

```java
AtomicInteger completed = new AtomicInteger();
completed.incrementAndGet();
```

- `volatile` makes updates visible across threads. An increment still involves a read and a write.
- `synchronized` protects a group of operations using the same lock. `ConcurrentHashMap` supports concurrent key operations such as `merge`.

> **Example** Ten workers finish one file each. Incrementing one shared atomic counter once per file produces 10 even if two workers finish together.

## Executors, futures and virtual threads

An executor schedules tasks. A `CompletableFuture` represents a result that might arrive later.

```java
CompletableFuture<String> title =
    CompletableFuture.supplyAsync(() -> "receipt.pdf")
        .thenApply(name -> name.toUpperCase(Locale.ROOT));
System.out.println(title.join()); // RECEIPT.PDF
```

- `thenApply` transforms a result. `join` waits for completion and can report a failure.
- Virtual threads in Java 21 help with many tasks that spend time waiting for I/O. Database connections still need limits.

> **Example** A dashboard can request stock and delivery estimates independently, then combine the results when both are available.

## Stack, heap and garbage collection

Each thread uses a stack to track method calls and local values. The heap holds objects. Garbage collection can reclaim objects once they are unreachable.

- A long chain of recursive calls can exhaust the stack.
- A growing collection of referenced objects can exhaust the heap. Use a heap dump to see what retains them.

> **Example** An application stores every search result in a static map. The collector cannot reclaim those entries while the map still references them. Bound the cache and expire old entries.

## While loops

A `while` loop checks a condition before each pass. If the condition starts false, the body runs zero times.

```java
int boxes = 2;
while (boxes > 0) {
    System.out.println("Pack one box");
    boxes--;
}
```

> **Example** With two boxes left, the loop prints twice. The counter goes from 2 to 1 to 0. Without the decrement, the condition would stay true forever.
