import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

interface Order {
  id: string;
  quantity: number;
  total: number;
  receiptReady: boolean;
}

@Component({
  selector: 'shop-root',
  template: `
    <header><b>Tech Mastery Hub</b><span>Checkout lab</span></header>
    <main>
      <section class="product">
        <div class="cover" aria-hidden="true"><b>&lt;/&gt;</b></div>
        <small>LOCAL DEMO · NO REAL PAYMENT</small>
        <h1>The developer’s notebook</h1>
        <p>20 credits each. Pick a quantity and watch what happens on the server.</p>
        <label>Quantity
          <select #count [disabled]="busy() || started()" (change)="quantity.set(+count.value)">
            @for (n of [1,2,3,4,5]; track n) { <option>{{ n }}</option> }
          </select>
        </label>
        <div class="total">Expected total <b>{{ quantity() * 20 }} credits</b></div>
        <button (click)="submit()" [disabled]="busy()">{{ started() ? 'Retry same order' : 'Place order' }}</button>
        @if (order()) {
          <button class="secondary" (click)="reset()" [disabled]="busy()">New order</button>
          <a href="#status">Order saved · View status</a>
        }
        <p role="alert">{{ error() }}</p>
      </section>
      <section class="trace">
        <small>UNDER THE HOOD</small>
        <h2>Follow your order</h2>
        <ol>
          <li class="active"><b>Angular</b> The browser calculates an estimate.</li>
          <li [class.active]="started()"><b>Spring Boot</b> The API checks the quantity and price.</li>
          <li [class.active]="order()"><b>Database</b> The order and message are saved together.</li>
          <li [class.active]="order()?.receiptReady"><b>Worker</b> A background task creates a receipt.</li>
        </ol>
        <div id="status" aria-live="polite">
          @if (order(); as item) {
            <output>Order {{ item.id }}<br>{{ item.total }} credits · {{ item.receiptReady ? 'Receipt ready' : 'Waiting for worker' }}</output>
            <button (click)="refresh()" [disabled]="busy()">Check receipt</button>
          } @else {
            <p>{{ busy() ? 'Waiting for the server…' : 'The server’s confirmation will appear here.' }}</p>
          }
        </div>
        <details><summary>What should I try?</summary>
          Retry in this tab and compare order IDs. A retry reuses the purchase key. A new order or a page reload starts a fresh key. After three seconds, check the receipt.
        </details>
      </section>
    </main>
  `
})
class Shop {
  quantity = signal(1);
  busy = signal(false);
  started = signal(false);
  error = signal('');
  order = signal<Order | null>(null);
  key = crypto.randomUUID();

  reset() {
    this.key = crypto.randomUUID();
    this.started.set(false);
    this.error.set('');
    this.order.set(null);
  }

  submit() {
    this.started.set(true);
    return this.request('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': this.key },
      body: JSON.stringify({quantity: this.quantity()})
    });
  }

  refresh() { return this.request('/orders/' + this.key); }

  async request(url: string, options?: RequestInit) {
    this.busy.set(true);
    this.error.set('');
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      this.order.set(await response.json());
    } catch {
      this.error.set('Could not confirm the result. Check the server and retry with the same key.');
    } finally {
      this.busy.set(false);
    }
  }
}

bootstrapApplication(Shop);
