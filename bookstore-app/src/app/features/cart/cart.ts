import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  template: `
    <h1>Your cart</h1>
    @if (cart.cart().items.length) {
      <div class="card">
        <table>
          <thead>
            <tr><th>Book</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
          </thead>
          <tbody>
            @for (i of cart.cart().items; track i.book.id) {
              <tr>
                <td>{{ i.book.title }}<br /><small class="muted">{{ i.book.author }}</small></td>
                <td>{{ i.book.price.toFixed(2) }}</td>
                <td>
                  <input type="number" min="1" [max]="i.book.stock" [value]="i.quantity" class="qty"
                    (change)="setQty(i.book.id, $any($event.target).valueAsNumber)" />
                </td>
                <td>{{ i.subtotal.toFixed(2) }}</td>
                <td><button class="btn" (click)="remove(i.book.id)">Remove</button></td>
              </tr>
            }
          </tbody>
        </table>
        <div class="row-between total">
          <strong>Total: {{ cart.cart().total.toFixed(2) }} USD</strong>
          <a routerLink="/checkout" class="btn primary">Checkout</a>
        </div>
      </div>
    } @else {
      <p>Your cart is empty. <a routerLink="/books">Browse books</a></p>
    }
  `,
  styles: `
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: .7rem; border-bottom: 1px solid #e5e7eb; }
    .qty { width: 70px; }
    .total { margin-top: 1rem; }
  `,
})
export class CartPage {
  protected readonly cart = inject(CartService);

  setQty(bookId: number, qty: number): void {
    if (Number.isInteger(qty) && qty >= 1) this.cart.update(bookId, qty).subscribe({ error: () => this.cart.load().subscribe() });
    else this.cart.load().subscribe();
  }

  remove(bookId: number): void {
    this.cart.remove(bookId).subscribe();
  }
}
