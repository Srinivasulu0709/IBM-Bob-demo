import { Component, inject, input, numberAttribute, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/book.service';
import { CartService } from '../../core/cart.service';
import { Book } from '../../core/models';

@Component({
  selector: 'app-book-detail',
  imports: [RouterLink],
  template: `
    <a routerLink="/books">&larr; Back to books</a>
    @if (book(); as b) {
      <div class="card detail">
        <img [src]="b.cover" [alt]="b.title" />
        <div>
          <h1>{{ b.title }}</h1>
          <p class="muted">by {{ b.author }} | {{ b.category }}</p>
          <p>{{ b.description }}</p>
          <p>Rating {{ b.rating }} / 5</p>
          <p>{{ b.stock > 0 ? b.stock + ' in stock' : 'Out of stock' }}</p>
          <h2>{{ b.price.toFixed(2) }} USD</h2>
          @if (message()) {
            <div class="alert info">{{ message() }}</div>
          }
          <button class="btn primary" [disabled]="b.stock < 1" (click)="add(b)">Add to cart</button>
        </div>
      </div>
    } @else if (notFound()) {
      <p>Book not found.</p>
    }
  `,
  styles: `
    .detail { display: grid; grid-template-columns: 240px 1fr; gap: 2rem; margin-top: 1rem; }
    .detail img { width: 100%; background: #f7f8fa; }
    @media (max-width: 700px) { .detail { grid-template-columns: 1fr; } }
  `,
})
export class BookDetail {
  private readonly books = inject(BookService);
  private readonly cart = inject(CartService);

  readonly id = input.required({ transform: numberAttribute });
  readonly book = signal<Book | null>(null);
  readonly notFound = signal(false);
  readonly message = signal('');

  constructor() {
    effect(() => {
      this.notFound.set(false);
      this.books.get(this.id()).subscribe({
        next: (b) => this.book.set(b),
        error: () => {
          this.book.set(null);
          this.notFound.set(true);
        },
      });
    });
  }

  add(book: Book): void {
    this.cart.add(book.id).subscribe({
      next: () => this.message.set('Added to cart.'),
      error: (e) => this.message.set(e?.error?.error ?? 'Could not add to cart.'),
    });
  }
}
