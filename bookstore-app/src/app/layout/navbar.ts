import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <a routerLink="/books" class="brand">BookNest</a>
      <nav>
        <a routerLink="/books" routerLinkActive="active">Books</a>
        <a routerLink="/orders" routerLinkActive="active">My orders</a>
        <a routerLink="/cart" routerLinkActive="active">Cart ({{ cart.count() }})</a>
      </nav>
      <div class="user">
        <span>{{ auth.user()?.name }}</span>
        <button class="btn" (click)="logout()">Sign out</button>
      </div>
    </header>
  `,
  styles: `
    .navbar { display: flex; align-items: center; gap: 2rem; padding: .8rem 2rem; background: #1e3a5f; color: #fff; }
    .brand { font-size: 1.4rem; font-weight: 700; color: #fff; text-decoration: none; }
    nav { display: flex; gap: 1.2rem; flex: 1; }
    nav a { color: #cfe0f5; text-decoration: none; padding: .3rem 0; border-bottom: 2px solid transparent; }
    nav a.active, nav a:hover { color: #fff; border-color: #fff; }
    .user { display: flex; align-items: center; gap: .8rem; }
  `,
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);

  logout(): void {
    this.cart.reset();
    this.auth.logout();
  }
}
