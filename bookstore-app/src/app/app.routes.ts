import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/login/login').then((m) => m.Login) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: 'books', loadComponent: () => import('./features/books/book-list').then((m) => m.BookList) },
      { path: 'books/:id', loadComponent: () => import('./features/books/book-detail').then((m) => m.BookDetail) },
      { path: 'cart', loadComponent: () => import('./features/cart/cart').then((m) => m.CartPage) },
      { path: 'checkout', loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout) },
      { path: 'orders', loadComponent: () => import('./features/orders/orders').then((m) => m.Orders) },
      { path: '', pathMatch: 'full', redirectTo: 'books' },
    ],
  },
  { path: '**', redirectTo: '' },
];
