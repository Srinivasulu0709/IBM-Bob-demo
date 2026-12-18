import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Cart } from './models';

const EMPTY: Cart = { items: [], total: 0, count: 0 };

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);

  private readonly _cart = signal<Cart>(EMPTY);
  readonly cart = this._cart.asReadonly();
  readonly count = computed(() => this._cart().count);

  load() {
    return this.http.get<Cart>('/api/cart').pipe(tap((c) => this._cart.set(c)));
  }

  add(bookId: number, quantity = 1) {
    return this.http.post<Cart>('/api/cart', { bookId, quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  update(bookId: number, quantity: number) {
    return this.http.put<Cart>(`/api/cart/${bookId}`, { quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  remove(bookId: number) {
    return this.http.delete<Cart>(`/api/cart/${bookId}`).pipe(tap((c) => this._cart.set(c)));
  }

  reset(): void {
    this._cart.set(EMPTY);
  }
}
