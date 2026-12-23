import { InjectionToken } from '@angular/core';

export interface ScadaConfig {
    wsUrl: string;
    apiUrl: string;
}

export const SCADA_CONFIG = new InjectionToken<ScadaConfig>('SCADA_CONFIG');
