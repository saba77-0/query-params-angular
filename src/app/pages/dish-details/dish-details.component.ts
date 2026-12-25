import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { Dish } from '../../models/dish.model';
import { DishService } from '../../services/dish.service';

interface DetailState {
  loading: boolean;
  error: string;
  dish: Dish | null;
}

@Component({
  selector: 'app-dish-details',
  imports: [CurrencyPipe],
  templateUrl: './dish-details.component.html',
  styleUrl: './dish-details.component.css',
})
export class DishDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(DishService);

  readonly id = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('id'))),
    { initialValue: null as string | null },
  );

  readonly state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) => {
        if (!id) {
          return of({ loading: false, error: 'Dish not found.', dish: null });
        }
        const parsedId = Number(id);
        if (!Number.isFinite(parsedId)) {
          return of({ loading: false, error: 'Invalid dish id.', dish: null });
        }
        return this.service.getDishById(parsedId).pipe(
          switchMap((dish) =>
            dish
              ? of({ loading: false, error: '', dish })
              : this.service.search(id).pipe(
                  map((items) => {
                    const match = items.find((item) => item.id === parsedId) ?? null;
                    return {
                      loading: false,
                      error: match ? '' : 'Dish not found.',
                      dish: match,
                    };
                  }),
                ),
          ),
          catchError(() =>
            of({ loading: false, error: 'Could not load dish details.', dish: null }),
          ),
        );
      }),
    ),
    { initialValue: { loading: true, error: '', dish: null } },
  );

  back(): void {
    const state = history.state as { dishesQueryParams?: Record<string, string> } | undefined;
    void this.router.navigate(['/dishes'], {
      queryParams: state?.dishesQueryParams ?? {},
    });
  }

  imageUrl(dish: Dish): string {
    return this.service.imageUrl(dish);
  }
}
