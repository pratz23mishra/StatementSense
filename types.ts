
export interface Transaction {
  date: string;
  description: string;
  amount: number;
  category: string;
  note: string;
}

export interface StatementData {
  transactions: Transaction[];
  summary: {
    totalDeposits: number;
    totalExpenses: number;
    currency: string;
    accountHolder?: string;
    period?: string;
  };
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  EXTRACTING = 'EXTRACTING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
