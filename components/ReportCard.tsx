
import React, { useState } from 'react';
import { InvoiceData } from '../types';

interface ReportCardProps {
  data: InvoiceData;
  imageUrl: string | null;
}

const ReportCard: React.FC<ReportCardProps> = ({ data, imageUrl }) => {
  const [copied, setCopied] = useState(false);

  const plainTextSummary = `
Invoice Number: ${data.invoiceNumber}
Company Name: ${data.companyName}
Invoice Date: ${data.invoiceDate}
Total Amount: ${data.currency} ${data.invoiceAmount.toFixed(2)}
Description: ${data.productServiceDescription}
Billing Code: ${data.suggestedBillingCode}
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(plainTextSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto animate-slide-up space-y-8">
      <div className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Left: Document View */}
          <div className="lg:w-1/2 bg-slate-50 p-8 flex items-center justify-center min-h-[400px]">
            {imageUrl ? (
              <div className="relative group">
                <img 
                  src={imageUrl} 
                  alt="Invoice" 
                  className="max-h-[600px] rounded-xl shadow-2xl border border-white transition-transform duration-500 group-hover:scale-[1.01]" 
                />
                <div className="absolute inset-0 rounded-xl ring-1 ring-black/5 pointer-events-none"></div>
              </div>
            ) : (
              <div className="text-slate-300 flex flex-col items-center">
                <i className="fas fa-image text-6xl mb-4 opacity-20"></i>
                <p className="font-medium">Document Preview Unavailable</p>
              </div>
            )}
          </div>

          {/* Right: Analysis */}
          <div className="lg:w-1/2 p-10 lg:p-12">
            <div className="flex items-center justify-between mb-8">
              <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-widest rounded-full border border-indigo-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
                AI Verified Extraction
              </span>
              <button onClick={() => window.print()} className="text-slate-400 hover:text-indigo-600 transition-colors">
                <i className="fas fa-print text-lg"></i>
              </button>
            </div>

            <div className="mb-10">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none mb-2">
                {data.companyName}
              </h2>
              <p className="text-slate-500 font-medium">Invoice Reference: <span className="text-slate-800">#{data.invoiceNumber}</span></p>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-10 pb-10 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Issue Date</p>
                <p className="text-lg font-semibold text-slate-800">{data.invoiceDate}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
                <p className="text-2xl font-black text-indigo-600">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: data.currency || 'USD' }).format(data.invoiceAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <section>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Service Description</p>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <p className="text-slate-700 leading-relaxed font-medium">
                    {data.productServiceDescription}
                  </p>
                </div>
              </section>

              <section>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Institutional Ledger Mapping</p>
                <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-100">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-md shrink-0">
                      <i className="fas fa-barcode"></i>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">33-Digit Billing Code</h4>
                      <p className="text-xl font-mono font-bold break-all leading-tight mt-1">{data.suggestedBillingCode}</p>
                    </div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                    <p className="text-sm leading-relaxed text-indigo-50 font-medium">
                      <span className="text-white/60 font-bold block text-[10px] uppercase tracking-wider mb-1 italic">Mapping Reasoning</span>
                      {data.billingCodeReasoning}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <button 
              onClick={() => window.location.reload()}
              className="mt-12 w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all hover:shadow-xl active:scale-[0.98]"
            >
              Analyze Another Document
            </button>
          </div>
        </div>
      </div>

      {/* Simple Text-Based Output for Copy-Paste */}
      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8 lg:p-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Plain Text Summary</h3>
            <p className="text-sm text-slate-500 font-medium">Use this for quick copy-pasting into other systems.</p>
          </div>
          <button 
            onClick={handleCopy}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
              copied ? 'bg-green-100 text-green-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`}></i>
            {copied ? 'Copied!' : 'Copy Summary'}
          </button>
        </div>
        <div className="relative">
          <textarea
            readOnly
            value={plainTextSummary}
            className="w-full h-48 bg-slate-50 border border-slate-100 rounded-2xl p-6 font-mono text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
          />
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
