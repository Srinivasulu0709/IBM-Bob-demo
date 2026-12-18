import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1>Checkout</h1>
    @if (cart.cart().items.length) {
      <div class="card">
        <h3>Order summary</h3>
        <ul>
          @for (i of cart.cart().items; track i.book.id) {
            <li>{{ i.quantity }} x {{ i.book.title }} - {{ i.subtotal.toFixed(2) }}</li>
          }
        </ul>
        <p><strong>Total: {{ cart.cart().total.toFixed(2) }} USD</strong></p>

        @if (error()) {
          <div class="alert error" role="alert">{{ error() }}</div>
        }
        <form [formGroup]="form" (ngSubmit)="place()" novalidate>
          <label for="addr">Shipping address</label>
          <textarea id="addr" rows="3" formControlName="address"></textarea>
          @if (form.controls.address.invalid && form.controls.address.touched) {
            <small class="field-error">Enter a shipping address (at least 5 characters).</small>
          }
          <p class="muted">Payment is simulated in this demo; no card details are collected.</p>
          <button class="btn primary" type="submit" [disabled]="loading()">Place order</button>
        </form>
      </div>
    } @else {
      <p>Your cart is empty. <a routerLink="/books">Browse books</a></p>
    }
  `,
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartService);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
  });

  place(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.orders.place(this.form.getRawValue().address).subscribe({
      next: () => {
        this.cart.reset();
        this.router.navigateByUrl('/orders');
      },
      error: (e) => {
        this.loading.set(false);
        this.error.set(e?.error?.error ?? 'Could not place order.');
      },
    });
  }
}
