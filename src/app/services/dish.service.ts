import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';
import { Category, Dish } from '../models/dish.model';

interface SearchResponse {
  query: string;
  count: number;
  items: Dish[];
}

@Injectable({ providedIn: 'root' })
export class DishService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://srmsapi.stepacademy.ge/api/v1/enterprise';
  private readonly dishCache = new Map<string, Dish[]>();

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getDishes(category = ''): Observable<Dish[]> {
    if (this.dishCache.has(category)) {
      return of(this.dishCache.get(category)!);
    }

    let params = new HttpParams();
    if (category) {
      params = params.set('category', category);
    }

    return this.http
      .get<Dish[]>(`${this.baseUrl}/dishes`, { params })
      .pipe(tap((dishes) => this.dishCache.set(category, dishes)));
  }

  getDishById(id: number): Observable<Dish | null> {
    for (const dishes of this.dishCache.values()) {
      const match = dishes.find((dish) => dish.id === id);
      if (match) return of(match);
    }

    return this.getDishes().pipe(
      map((dishes) => dishes.find((dish) => dish.id === id) ?? null),
      tap((dish) => {
        if (!dish) return;
      }),
    );
  }

  search(query: string): Observable<Dish[]> {
    const params = new HttpParams().set('q', query);
    return this.http
      .get<SearchResponse>(`${this.baseUrl}/search`, { params })
      .pipe(map((response) => response.items));
  }

  imageUrl(dish: Dish): string {
    return dish.imageUrl.startsWith('http')
      ? dish.imageUrl
      : `https://srmsapi.stepacademy.ge${dish.imageUrl}`;
  }
}
