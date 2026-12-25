# Angular — Cheat Sheet

A component owns a piece of the screen. Its template shows data and sends user actions back to the component.

## Components and templates

A component combines a TypeScript class with an HTML template. The selector is the tag a parent uses to display it.

```ts
@Component({
  selector: 'app-greeting',
  standalone: true,
  template: '<h1>Hello {{ name }}</h1>'
})
export class Greeting {
  name = 'Mira';
}
```

- A standalone component imports the components, directives and pipes its template needs.
- A directive adds behavior to an element. A pipe formats a value for display.

> **Example** The parent places `<app-greeting />` in its template. The browser shows “Hello Mira”.

## Data binding and events

Interpolation displays text. Property binding sets an element's value. Event binding runs code when a user acts.

```html
<button [disabled]="count >= 5" (click)="count = count + 1">
  Add one
</button>
<p>Quantity {{ count }}</p>
```

- `[disabled]` reads from the component. `(click)` updates the component.
- Two-way binding such as `[(ngModel)]` keeps an editable field and a property in sync when FormsModule is imported.

> **Example** Start with `count = 4`. One click shows 5 and disables the button. The server must still enforce any purchase limit.

## Inputs, outputs and shared state

An input passes data from a parent to a child. An output tells the parent that something happened.

```ts
// Inside ProductCard
name = input.required<string>();
selected = output<string>();

choose() {
  this.selected.emit(this.name());
}
```

```html
<product-card [name]="product.name" (selected)="add($event)" />
```

- The child reads `name()` and emits a value. The parent decides how to handle it.
- Existing apps may use `@Input` and `@Output` with `EventEmitter`. Unrelated components can share a service.

> **Example** A product card emits “Notebook”. The parent updates the cart, so the same card can also work on a wish list page.

## Services and dependency injection

A service groups reusable work. Angular's injector finds or creates the requested service for a component.

```ts
@Injectable({ providedIn: 'root' })
export class Orders {
  private http = inject(HttpClient);

  find(id: number) {
    return this.http.get<Order>('/api/orders/' + id);
  }
}
```

- Provide `HttpClient` with `provideHttpClient()` at app setup. `Order` describes the response in this app.
- A root provider is shared. A provider declared on a component can give each instance its own service.

> **Example** The order history and receipt screens both call `find(7)`. Keeping the URL in one service makes an API change easier.

## Signals and computed values

A writable signal holds a current value. A computed signal derives a value from other signals.

```ts
quantity = signal(2);
total = computed(() => this.quantity() * 20);

addOne() {
  this.quantity.update(n => n + 1);
}
```

- Read a signal by calling it, as in `{{ total() }}`. Update the source value and Angular tracks what depends on it.

> **Example** A ticket costs 20 credits. Adding one ticket changes the quantity from 2 to 3 and the displayed total from 40 to 60.

## Change detection and OnPush

Change detection checks whether the rendered screen needs updating. OnPush lets Angular skip eligible component subtrees.

```ts
// Give the child a new input reference.
this.profile = { ...this.profile, name: 'Mira' };
```

- A new input, an event in the subtree or a change to a signal read in the template can trigger a check.
- Mutating a nested property keeps the same object reference, so a child relying on an input change may show stale data.

> **Example** A profile editor saves a new name. Passing the updated object to the header lets its OnPush component show the change.

## Lifecycle hooks and cleanup

Hooks let code run at specific moments in a component's life.

- `ngOnChanges` reacts to input changes. The first call precedes `ngOnInit` when Angular sets initial inputs.
- `ngOnInit` runs once after initial inputs are set. `ngAfterViewInit` runs after the view is ready.
- Clean up timers, listeners and long-lived subscriptions on destruction. The `async` pipe manages its own subscription.

> **Example** A live scores page starts a timer on initialization. Stop it in `ngOnDestroy` so leaving and reopening the page does not create a second timer.

## HttpClient, RxJS and switchMap

An Observable emits values over time. `switchMap` unsubscribes from the previous inner Observable when a newer search arrives.

```ts
results$ = this.terms$.pipe(
  debounceTime(250),
  distinctUntilChanged(),
  switchMap(term => this.http.get<string[]>('/api/search', {
    params: { q: term }
  }))
);
```

- `terms$` is a stream of search text. Subscribe with the `async` pipe to display results.
- Use an HTTP interceptor to handle shared request concerns, such as adding a correlation ID.

> **Example** The user types “ca” and then “cat”. Once the second search starts, a slow response for “ca” cannot overwrite the latest results. Use a different strategy for writes that must finish.

## Reactive and template-driven forms

A reactive form keeps fields and validation rules in TypeScript. A template-driven form declares most of them in HTML.

```ts
email = new FormControl('', [
  Validators.required,
  Validators.email
]);
```

```html
<input type="email" [formControl]="email">
@if (email.touched && email.invalid) {
  <p>Enter a valid email address.</p>
}
```

> **Example** Import `ReactiveFormsModule` for this signup form. After the user leaves an invalid field, the message appears. Validate the data again on the server.

## Routing, guards and lazy loading

The router matches a URL to a component and renders it in a router outlet.

```ts
const routes: Routes = [{
  path: 'orders/:id',
  loadComponent: () => import('./order-page').then(m => m.OrderPage)
}];
```

- `:id` captures the order number. `loadComponent` allows the page code to load on demand.
- A route guard can redirect a signed-out user. The API must also check access to the requested order.

> **Example** Opening `/orders/7` loads the order page. The page reads ID 7 from the route and asks the service for that order.

## Template control flow and list tracking

Use `@if` for conditional content and `@for` for repeated content. A stable tracking key helps Angular match each item to its rendered element.

```html
@for (item of items; track item.id) {
  <p>{{ item.name }}</p>
} @empty {
  <p>Your cart is empty.</p>
}
```

> **Example** When sorting a list of products, each ID stays the same even if its position changes. Angular can reuse existing elements. Use `@defer` for an expensive panel needed later.
