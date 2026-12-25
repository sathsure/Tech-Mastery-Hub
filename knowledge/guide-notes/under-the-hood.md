## Source code, bytecode and machine code

A compiler translates source into another form. A runtime can interpret instructions or compile them into instructions for the CPU. Ahead-of-time compilation runs before execution. Just-in-time compilation runs during execution.

> **Example** `javac Cart.java` creates bytecode. The JVM loads the class and can compile a frequently used calculation into machine code.

## Processes, threads and CPU scheduling

A process owns resources and a memory address space. Threads in that process share memory and run separate sequences of instructions. The operating system schedules them on available CPU cores.

> **Example** One thread waits for an order lookup. A second thread can handle another request. If they update a shared counter, coordinate the updates.

## Stack, heap and garbage collection

Method calls use stack frames. In Java, objects are normally described as living on the heap. The garbage collector can recover space when objects become unreachable.

> **Example** A report creates a large list. Once all references to the list are gone, it can be reclaimed. A static cache retaining that list prevents collection.

## Memory, disk and durable storage

RAM provides quick access to active data. Durable storage keeps data after the process stops. Databases use logging and recovery to preserve committed changes.

> **Example** A restart clears an in-memory search cache. The service can rebuild it from saved product records.

## Arrays and hash tables

An array uses a position to locate a value. A hash table uses a key's hash to narrow down the candidates and compares keys to identify the entry.

> **Example** An array looks up the third seat in a row. A hash table finds a passenger by booking reference without checking every seat.

## Browser rendering and the event loop

The browser builds a document tree from HTML, applies CSS, calculates positions and paints pixels. JavaScript handles events on the main thread.

> **Example** A long synchronous filter can delay the next paint. Split the calculation or use a worker to keep typing responsive.

## DNS, ports and HTTPS

DNS finds an address for a host. A port identifies the listening service. TLS protects the HTTP exchange and lets the client verify the server's identity.

> **Example** Opening a secure order page normally connects on port 443. A reverse proxy can pass the request to the app on a different port.

## Requests, connection pools and database indexes

A controller accepts the request. Application code borrows a connection. The database planner chooses a way to locate rows, then the app returns the connection to the pool.

> **Example** An indexed order ID can speed up one lookup. If all connections are already in use, the request may still spend most of its time waiting.

## Containers, replicas and load balancing

Containers package applications and their dependencies. A load balancer directs requests to healthy instances. Store shared state where any replica can reach it.

> **Example** A shopper adds an item through server A. A later request reaches server B and retrieves the same cart from shared storage.

## Failure handling and observability

Set time limits on remote calls. Only retry operations that can safely repeat. Metrics show impact, traces locate delays and logs give details.

> **Example** Live tracking stops responding. A timeout lets checkout finish while a trace records which dependency failed.
