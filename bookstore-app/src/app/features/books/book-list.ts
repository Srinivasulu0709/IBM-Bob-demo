import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/book.service';
import { CartService } from '../../core/cart.service';
import { Book } from '../../core/models';

@Component({
  selector: 'app-book-list',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="toolbar">
      <input type="search" placeholder="Search by title or author" [(ngModel)]="query" (ngModelChange)="load()" />
      <select [(ngModel)]="category" (ngModelChange)="load()">
        <option value="">All categories</option>
        @for (c of categories(); track c) {
          <option [value]="c">{{ c }}</option>
        }
      </select>
    </div>

    @if (message()) {
      <div class="alert info">{{ message() }}</div>
    }

    <div class="grid">
      @for (b of books(); track b.id) {
        <article class="card book">
          <a [routerLink]="['/books', b.id]"><img [src]="b.cover" [alt]="b.title" loading="lazy" /></a>
          <h3><a [routerLink]="['/books', b.id]">{{ b.title }}</a></h3>
          <p class="muted">{{ b.author }}</p>
          <p class="muted">Rating {{ b.rating }} / 5</p>
          <div class="row-between">
            <strong>{{ b.price.toFixed(2) }} USD</strong>
            <button class="btn primary" (click)="add(b)">Add to cart</button>
          </div>
        </article>
      } @empty {
        <p class="muted">No books found.</p>
      }
    </div>
  `,
  styles: `
    .toolbar { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
    .toolbar input { flex: 1; }
    .toolbar select { width: 220px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1.2rem; }
    .book { display: flex; flex-direction: column; gap: .3rem; padding: 1rem; }
    .book img { width: 100%; height: 240px; object-fit: contain; background: #f7f8fa; }
    .book h3 { margin: .4rem 0 0; font-size: 1rem; }
    .book h3 a { color: inherit; text-decoration: none; }
    .book p { margin: 0; font-size: .85rem; }
    .row-between { margin-top: auto; padding-top: .6rem; }
  `,
})
export class BookList implements OnInit {
  private readonly books$ = inject(BookService);
  private readonly cart = inject(CartService);

  readonly books = signal<Book[]>([]);
  readonly categories = signal<string[]>([]);
  readonly message = signal('');
  query = '';
  category = '';

  ngOnInit(): void {
    this.books$.categories().subscribe((c) => this.categories.set(c));
    this.load();
  }

  load(): void {
    this.books$.list(this.query.trim(), this.category).subscribe((b) => this.books.set(b));
  }

  add(book: Book): void {
    this.cart.add(book.id).subscribe({
      next: () => this.message.set(`"${book.title}" added to cart.`),
      error: (e) => this.message.set(e?.error?.error ?? 'Could not add to cart.'),
    });
  }
}
