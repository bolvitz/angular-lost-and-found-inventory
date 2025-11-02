import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { UserRole } from './core/models/user.model';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./core/layout/layout.component').then((m) => m.LayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'items',
        loadComponent: () =>
          import('./features/items/items-list/items-list.component').then(
            (m) => m.ItemsListComponent
          ),
      },
      {
        path: 'items/new',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.STAFF])],
        loadComponent: () =>
          import('./features/items/item-form/item-form.component').then((m) => m.ItemFormComponent),
      },
      {
        path: 'items/:id',
        loadComponent: () =>
          import('./features/items/item-detail/item-detail.component').then(
            (m) => m.ItemDetailComponent
          ),
      },
      {
        path: 'items/:id/edit',
        canActivate: [roleGuard([UserRole.ADMIN, UserRole.STAFF])],
        loadComponent: () =>
          import('./features/items/item-form/item-form.component').then((m) => m.ItemFormComponent),
      },
      {
        path: 'users',
        canActivate: [roleGuard([UserRole.ADMIN])],
        loadComponent: () =>
          import('./features/users/users-list/users-list.component').then(
            (m) => m.UsersListComponent
          ),
      },
    ],
  },
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/auth/unauthorized/unauthorized.component').then(
        (m) => m.UnauthorizedComponent
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
