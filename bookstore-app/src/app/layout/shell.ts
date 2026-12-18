import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CartService } from '../core/cart.service';
import { Navbar } from './navbar';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Navbar],
  template: `
    <app-navbar />
    <main class="container"><router-outlet /></main>
    <footer class="footer">&copy; 2026 BookNest - sample bookstore demo</footer>
  `,
  styles: `
    .footer { text-align: center; padding: 1.5rem; color: #57606a; font-size: .85rem; border-top: 1px solid #e5e7eb; margin-top: 2rem; }
  `,
})
export class Shell {
  constructor() {
    inject(CartService).load().subscribe();
  }
}
