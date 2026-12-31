export const films = {
  dsa: ["binary-search","Find 7 by eliminating half the list"],
  javascript: ["event-loop","See why the console prints A, B, C, D",
    `const log = console.log;
log("A");
setTimeout(() => log("D"), 0);
Promise.resolve()
  .then(() => log("C"));
log("B");`],
  "database/sql": ["left-join","Watch how a left join keeps a customer with zero orders",
    `SELECT c.name, COUNT(o.id)
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
GROUP BY c.id, c.name;`]
};

