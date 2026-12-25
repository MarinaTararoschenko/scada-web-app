import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@core/services/auth.service';

const PUBLIC_AUTH_PATHS = ['/api/auth/login', '/api/auth/refresh'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(AuthService);
    const token = auth.accessToken();

    // Login/refresh endpoints don't need a token yet
    const isPublicAuth = PUBLIC_AUTH_PATHS.some(path => req.url.endsWith(path));
    if (!token || isPublicAuth) {
        return next(req);
    }

    const authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
    });
    return next(authReq);
};
