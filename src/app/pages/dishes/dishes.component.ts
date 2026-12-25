import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { Dish } from '../../models/dish.model';
import { DishService } from '../../services/dish.service';

interface DishState {
  loading: boolean;
  error: string;
  dishes: Dish[];
}

@Component({
  selector: 'app-dishes',
  imports: [CurrencyPipe],
  templateUrl: './dishes.component.html',
  styleUrl: './dishes.component.css',
})
export class DishesComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(DishService);
  readonly dishState = toSignal(
    this.service.getDishes().pipe(
      map((dishes) => ({ loading: false, error: '', dishes })),
      startWith({ loading: true, error: '', dishes: [] as Dish[] }),
      catchError(() =>
        of({
          loading: false,
          error: 'Could not load dishes. Please try again.',
          dishes: [] as Dish[],
        }),
      ),
    ),
    { initialValue: { loading: true, error: '', dishes: [] as Dish[] } },
  );

  constructor() {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: null, q: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  openDish(dish: Dish): void {
    void this.router.navigate(['/dish-details'], {
      queryParams: { id: dish.id },
    });
  }

  imageUrl(dish: Dish): string {
    return this.service.imageUrl(dish);
  }
}
