
import React, { useState, useCallback } from 'react';
import { extractTransactions } from './services/geminiService';
import { StatementData, ProcessingStatus } from './types';
import TransactionTable from './components/TransactionTable';
import SpendingChart from './components/SpendingChart';

const App: React.FC = () => {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [data, setData] = useState<StatementData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus(ProcessingStatus.UPLOADING);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64Data = (event.target?.result as string).split(',')[1];
        setStatus(ProcessingStatus.EXTRACTING);
        
        const result = await extractTransactions(base64Data, file.type);
        setData(result);
        setStatus(ProcessingStatus.SUCCESS);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'An unexpected error occurred during processing.');
        setStatus(ProcessingStatus.ERROR);
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setStatus(ProcessingStatus.IDLE);
    setData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">StatementSense OCR</h1>
          </div>
          {data && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
            >
              Upload New Statement
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-8">
        {status === ProcessingStatus.IDLE && (
          <div className="max-w-2xl mx-auto text-center mt-12">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Turn your bank statements into insights</h2>
            <p className="text-slate-500 text-lg mb-8">
              Upload an image or PDF of your bank statement. We'll extract transactions, categorize your spending, and generate a clean report in seconds.
            </p>
            
            <div className="relative group">
              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-slate-300 border-dashed rounded-2xl cursor-pointer bg-white hover:bg-slate-50 hover:border-indigo-400 transition-all group-hover:shadow-md">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="bg-indigo-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="mb-2 text-sm text-slate-700 font-semibold">Click to upload statement</p>
                  <p className="text-xs text-slate-400">PDF, PNG, JPG up to 10MB</p>
                </div>
                <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
              </label>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {[
                { title: 'AI OCR', desc: 'Powered by Gemini 3 Flash for maximum accuracy.' },
                { title: 'Auto-Category', desc: 'Expenses are automatically sorted for you.' },
                { title: 'Private', desc: 'Data is processed securely and never stored.' }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-900 mb-1">{feature.title}</h4>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(status === ProcessingStatus.UPLOADING || status === ProcessingStatus.EXTRACTING) && (
          <div className="max-w-xl mx-auto text-center mt-20 p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
            <div className="inline-block w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              {status === ProcessingStatus.UPLOADING ? 'Uploading file...' : 'Analyzing Statement...'}
            </h2>
            <p className="text-slate-500">
              Gemini is identifying transactions and categories. This may take a few moments.
            </p>
          </div>
        )}

        {status === ProcessingStatus.ERROR && (
          <div className="max-w-xl mx-auto mt-12 p-6 bg-rose-50 border border-rose-200 rounded-xl text-center">
            <div className="text-rose-600 mb-4 flex justify-center">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-rose-900 mb-2">Processing Failed</h3>
            <p className="text-rose-700 mb-6">{error}</p>
            <button 
              onClick={reset}
              className="px-6 py-2 bg-rose-600 text-white rounded-lg font-medium hover:bg-rose-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {status === ProcessingStatus.SUCCESS && data && (
          <div className="animate-in fade-in duration-700">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-400 mb-1">Account Holder</p>
                <p className="text-xl font-bold text-slate-900 truncate">{data.summary.accountHolder || 'N/A'}</p>
                <p className="text-xs text-slate-400 mt-2">{data.summary.period || 'Statement Period'}</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-400 mb-1">Total Deposits</p>
                <p className="text-xl font-bold text-emerald-600">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: data.summary.currency }).format(data.summary.totalDeposits)}
                </p>
                <div className="h-1 bg-emerald-100 rounded-full mt-4">
                  <div className="h-1 bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-400 mb-1">Total Expenses</p>
                <p className="text-xl font-bold text-rose-600">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: data.summary.currency }).format(data.summary.totalExpenses)}
                </p>
                <div className="h-1 bg-rose-100 rounded-full mt-4">
                  <div className="h-1 bg-rose-500 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <SpendingChart transactions={data.transactions} />

            {/* Transactions Table */}
            <TransactionTable transactions={data.transactions} currency={data.summary.currency} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
