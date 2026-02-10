
export interface InvoiceData {
  invoiceNumber: string;
  companyName: string;
  invoiceDate: string;
  invoiceAmount: number;
  currency: string;
  productServiceDescription: string;
  suggestedBillingCode: string;
  billingCodeReasoning: string;
}

export interface BillingCode {
  code: string;
  category: string;
  description: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
