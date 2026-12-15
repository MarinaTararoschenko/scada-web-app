import { InjectionToken } from '@angular/core';
import { ITransport } from '@core/models/transport.interface';

export const SCADA_TRANSPORT = new InjectionToken<ITransport>('SCADA_TRANSPORT');
