import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { SCADA_TRANSPORT } from '@core/tokens/scada-transport.token';
import { WebSocketTransport } from '@core/services/websocket-transport.service';
import { ScadaDataService } from '@services/scada-data.service';
import { SCADA_CONFIG, ScadaConfig } from '@core/tokens/scada-config.token';
import { environment } from 'environments/environment';
import { authInterceptor } from '@core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter(routes),
        provideHttpClient(),
        {
            provide: SCADA_CONFIG,
            useValue: { wsUrl: environment.wsUrl, apiUrl: environment.apiUrl } as ScadaConfig,
        },
        {
            provide: SCADA_TRANSPORT,
            useFactory: () => new WebSocketTransport(),
        },
        provideAppInitializer(() => {
            inject(ScadaDataService)
        }),
        provideHttpClient(withInterceptors([authInterceptor])),
    ]
};
