import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dishes' },
  {
    path: 'dishes',
    loadComponent: () =>
      import('./pages/dishes/dishes.component').then((m) => m.DishesComponent),
  },
  {
    path: 'dish-details',
    loadComponent: () =>
      import('./pages/dish-details/dish-details.component').then(
        (m) => m.DishDetailsComponent,
      ),
  },
  { path: '**', redirectTo: 'dishes' },
];
