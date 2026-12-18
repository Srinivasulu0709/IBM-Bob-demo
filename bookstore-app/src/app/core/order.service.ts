import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Order } from './models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  place(shippingAddress: string) {
    return this.http.post<Order>('/api/orders', { shippingAddress });
  }

  list() {
    return this.http.get<Order[]>('/api/orders');
  }
}
