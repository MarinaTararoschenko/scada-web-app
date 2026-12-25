import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'engineer-console', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () =>
            import('./features/login/login.component').then(
                (m) => m.LoginComponent
            ),
    },
    {
        path: 'engineer-console',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./features/engineer-console/engineer-console.component').then(
                (m) => m.EngineerConsoleComponent
            ),
    },
    {
        path: 'trends',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./features/trends/trends.component').then(
                (m) => m.TrendsComponent
            ),
    },
];
