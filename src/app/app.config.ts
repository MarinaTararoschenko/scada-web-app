import { ApplicationConfig, inject, NgZone, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { SCADA_TRANSPORT } from '@core/tokens/scada-transport.token';
import { WebSocketTransport } from '@core/services/websocket-transport.service';
import { SCADA_URL } from '@core/tokens/scada-url.token';
import { ScadaDataService } from '@services/scada-data.service';

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter(routes),
        {
            provide: SCADA_URL,
            useValue: 'ws://localhost:8081'
        },
        {
            provide: SCADA_TRANSPORT,
            useFactory: () => new WebSocketTransport(inject(NgZone), 'ws://localhost:8081')
        },
        provideAppInitializer(() => {
            inject(ScadaDataService)
        }),
    ]
};
