export interface Sale {
  "Data Compra": string;
  "Nome": string;
  "Email": string;
  "Telefone": string;
  "Utm_source": string;
  "Utm_campaign": string;
  "Utm_medium": string;
  "Utm_term": string;
  "Utm_content": string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface TimeSeriesDataPoint {
  date: string;
  sales: number;
  originalDateObj: Date;
}
