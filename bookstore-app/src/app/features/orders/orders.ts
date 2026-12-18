import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { OrderService } from '../../core/order.service';
import { Order } from '../../core/models';

@Component({
  selector: 'app-orders',
  imports: [DatePipe],
  template: `
    <h1>My orders</h1>
    @for (o of orders(); track o.id) {
      <div class="card order">
        <div class="row-between">
          <strong>Order #{{ o.id }}</strong>
          <span class="badge">{{ o.status }}</span>
        </div>
        <p class="muted">{{ o.createdAt | date: 'medium' }} | Ship to: {{ o.shippingAddress }}</p>
        <ul>
          @for (i of o.items; track i.bookId) {
            <li>{{ i.quantity }} x {{ i.title }} - {{ i.price.toFixed(2) }}</li>
          }
        </ul>
        <strong>Total: {{ o.total.toFixed(2) }} USD</strong>
      </div>
    } @empty {
      <p>You have no orders yet.</p>
    }
  `,
  styles: `
    .order { margin-bottom: 1rem; }
    .badge { background: #dcfce7; color: #166534; padding: .15rem .6rem; border-radius: 999px; font-size: .8rem; }
  `,
})
export class Orders implements OnInit {
  private readonly svc = inject(OrderService);
  readonly orders = signal<Order[]>([]);

  ngOnInit(): void {
    this.svc.list().subscribe((o) => this.orders.set(o));
  }
}
