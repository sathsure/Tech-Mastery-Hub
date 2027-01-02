import { orders } from "./orders.js";
import { caching, bloom, retrieval } from "./data.js";
import { identity, composition, balancing, incident } from "./services.js";
import { delivery, transfer, memory } from "./recovery.js";
import { messaging, deployment } from "./platform.js";
export const scenarios = [orders, caching, identity, composition, bloom, balancing, delivery, transfer, memory, incident, retrieval, messaging, deployment];
