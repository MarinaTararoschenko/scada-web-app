export interface HistoryPoint {
    value: number;
    quality: string;
    timestamp: number;
}

export interface HistorySeries {
    tagId: string;
    points: HistoryPoint[];
}

export interface HistoryResponse {
    series: HistorySeries[];
}
