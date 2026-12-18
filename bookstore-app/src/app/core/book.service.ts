import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Book } from './models';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly http = inject(HttpClient);

  list(q = '', category = '') {
    let params = new HttpParams();
    if (q) params = params.set('q', q);
    if (category) params = params.set('category', category);
    return this.http.get<Book[]>('/api/books', { params });
  }

  get(id: number) {
    return this.http.get<Book>(`/api/books/${id}`);
  }

  categories() {
    return this.http.get<string[]>('/api/categories');
  }
}
