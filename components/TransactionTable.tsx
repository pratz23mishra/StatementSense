
import React, { useState } from 'react';
import { Transaction } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
  currency: string;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, currency }) => {
  const [copyStatus, setCopyStatus] = useState<'none' | 'csv' | 'sheets'>('none');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  /**
   * Generates data for export or clipboard.
   * @param delimiter The character to separate columns
   * @param isTSV If true, we strip internal delimiters and newlines instead of quoting
   */
  const generateData = (delimiter: string, isTSV: boolean = false) => {
    const headers = ['Date', 'Description', 'Amount', 'Category', 'Note'];
    
    const rows = transactions.map(t => {
      const clean = (val: string | number) => {
        let str = String(val ?? '');
        
        if (isTSV) {
          // For Sheets (TSV), we MUST remove tabs and newlines to prevent row/column breaking
          // We don't use quotes for TSV as Sheets handles raw tabs best for clipboard
          return str.replace(/\t/g, ' ').replace(/\n/g, ' ').trim();
        } else {
          // For standard CSV, we use RFC 4180 quoting
          if (str.includes(delimiter) || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        }
      };

      return [
        t.date,
        clean(t.description),
        t.amount, // Export as raw number for spreadsheet calculations
        clean(t.category),
        clean(t.note)
      ];
    });

    return [headers, ...rows].map(e => e.join(delimiter)).join("\n");
  };

  const downloadCSV = () => {
    const csvContent = generateData(",", false);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `statement_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = async (type: 'csv' | 'sheets') => {
    const delimiter = type === 'csv' ? ',' : '\t';
    const content = generateData(delimiter, type === 'sheets');
    try {
      await navigator.clipboard.writeText(content);
      setCopyStatus(type);
      setTimeout(() => setCopyStatus('none'), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center bg-slate-50/50 gap-4">
        <div>
          <h3 className="font-semibold text-slate-800">Transactions ({transactions.length})</h3>
          <p className="text-xs text-slate-500 mt-1 italic">Use "Copy for Sheets" for the best paste experience in Google Sheets.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button 
            onClick={() => copyToClipboard('sheets')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 border shadow-sm ${
              copyStatus === 'sheets' 
                ? 'bg-emerald-600 border-emerald-600 text-white' 
                : 'bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {copyStatus === 'sheets' 
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              }
            </svg>
            {copyStatus === 'sheets' ? 'Pasting ready!' : 'Copy for Sheets'}
          </button>

          <button 
            onClick={() => copyToClipboard('csv')}
            className={`flex-1 sm:flex-none px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 border ${
              copyStatus === 'csv' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2" />
            </svg>
            CSV String
          </button>

          <button 
            onClick={downloadCSV}
            className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-tight">
            <tr>
              <th className="px-6 py-4 border-b border-slate-200">Date</th>
              <th className="px-6 py-4 border-b border-slate-200">Description</th>
              <th className="px-6 py-4 border-b border-slate-200">Category</th>
              <th className="px-6 py-4 border-b border-slate-200 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx, idx) => (
              <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-mono text-xs">{tx.date}</td>
                <td className="px-6 py-4">
                  <div className="text-slate-900 font-medium leading-snug">{tx.description}</div>
                  {tx.note && <div className="text-xs text-slate-400 mt-1 font-normal">{tx.note}</div>}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
                    {tx.category}
                  </span>
                </td>
                <td className={`px-6 py-4 text-right font-bold font-mono ${tx.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {formatCurrency(tx.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;
