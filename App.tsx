
import React, { useState, useEffect } from 'react';
import { AppStatus, InvoiceData } from './types';
import { processInvoice } from './services/geminiService';
import ReportCard from './components/ReportCard';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isKeyRequired, setIsKeyRequired] = useState<boolean>(false);

  // Helper to check if a valid key is currently in the environment
  const isKeyAvailable = () => {
    const key = process.env.API_KEY;
    return !!key && key !== "undefined" && key !== "null" && key !== "" && key.length > 10;
  };

  useEffect(() => {
    const checkInitialKey = async () => {
      // If no env key, check if user already selected one in this session
      if (!isKeyAvailable()) {
        const aistudio = (window as any).aistudio;
        if (aistudio) {
          const hasKey = await aistudio.hasSelectedApiKey();
          if (!hasKey) {
            setIsKeyRequired(true);
          }
        } else {
          setIsKeyRequired(true);
        }
      }
    };
    checkInitialKey();
  }, []);

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      try {
        await aistudio.openSelectKey();
        // Assume success as per platform instructions to bypass race conditions
        setIsKeyRequired(false);
        setError(null);
        setStatus(AppStatus.IDLE);
      } catch (err) {
        console.error("Key selection dialog failed to open:", err);
      }
    } else {
      alert("This tool requires a Gemini API key. Please use a supported environment or configure your environment variables.");
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Safety check before processing
    if (!isKeyAvailable()) {
      setIsKeyRequired(true);
      return;
    }

    setStatus(AppStatus.LOADING);
    setError(null);
    setInvoiceData(null);

    // Create a preview for the UI
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve((r.result as string).split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
      });

      const data = await processInvoice(base64String, file.type);
      setInvoiceData(data);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error("Analysis Error:", err);
      if (err.message === "KEY_NOT_FOUND") {
        setIsKeyRequired(true);
        setError("A valid API Key is required. Please check your billing settings.");
      } else {
        setError(err.message || 'Processing failed. Please ensure the document is clear and try again.');
      }
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      <nav className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setStatus(AppStatus.IDLE)}>
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center group-hover:rotate-12 transition-transform">
            <i className="fas fa-receipt text-white text-sm"></i>
          </div>
          <span className="font-extrabold text-xl tracking-tighter">InvoiceHelper</span>
        </div>
        {!isKeyRequired && (
          <button 
            onClick={handleSelectKey}
            className="text-[10px] font-black text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]"
          >
            Switch API Key
          </button>
        )}
      </nav>

      <main className="flex-1 flex flex-col px-4 pt-12 pb-24">
        {isKeyRequired ? (
          <div className="max-w-xl mx-auto bg-white border border-amber-100 p-12 rounded-[32px] text-center shadow-2xl animate-slide-up">
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl">
              <i className="fas fa-key"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">API Key Required</h2>
            <p className="text-slate-500 font-medium mb-6 leading-relaxed">
              To process invoices with Gemini 2.5, you must select a valid API key from a paid project.
            </p>
            <div className="bg-slate-50 rounded-2xl p-5 mb-10 text-left border border-slate-100">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Instructions:</p>
              <ul className="text-xs text-slate-500 space-y-2 font-medium">
                <li>1. Use a key from a project with billing enabled.</li>
                <li>2. Ensure the Gemini API is enabled in GCP.</li>
                <li>3. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">Review Billing Docs</a></li>
              </ul>
            </div>
            <button 
              onClick={handleSelectKey}
              className="w-full px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98]"
            >
              Select / Configure Key
            </button>
          </div>
        ) : (
          <>
            {status === AppStatus.IDLE && (
              <div className="max-w-3xl mx-auto text-center animate-slide-up">
                <h1 className="text-5xl md:text-7xl font-[900] text-slate-900 tracking-tight mb-6 leading-[1.1]">
                  Invoice <br/><span className="text-indigo-600">Reviewer</span>
                </h1>
                <p className="text-xl text-slate-500 font-medium mb-12 max-w-xl mx-auto leading-relaxed">
                  Fast, accurate receipt extraction with automated ledger mapping using <span className="text-slate-900 font-bold">Gemini 2.5</span>.
                </p>

                <div className="relative group max-w-xl mx-auto">
                  <label className="block cursor-pointer">
                    <div className="relative bg-white border-2 border-dashed border-slate-200 group-hover:border-indigo-400 group-hover:bg-indigo-50/30 transition-all rounded-[32px] p-16 flex flex-col items-center shadow-sm">
                      <div className="w-20 h-20 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-200 group-hover:scale-105 transition-transform">
                        <i className="fas fa-cloud-upload-alt text-3xl"></i>
                      </div>
                      <div className="mt-8 text-center">
                        <p className="text-2xl font-black text-slate-900">Process Invoice</p>
                        <p className="text-sm text-slate-400 font-medium mt-2">Upload a scan, photo, or PDF</p>
                      </div>
                      <input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        accept="image/*,application/pdf" 
                        onChange={handleFileUpload} 
                      />
                    </div>
                  </label>
                </div>
              </div>
            )}

            {status === AppStatus.LOADING && (
              <div className="flex-1 flex flex-col items-center justify-center py-12 animate-slide-up">
                <div className="relative w-24 h-24 mb-10">
                  <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Analyzing Document</h3>
                <p className="text-slate-500 font-medium">Gemini 2.5 is extracting line items and mapping codes...</p>
              </div>
            )}

            {status === AppStatus.SUCCESS && invoiceData && (
              <ReportCard data={invoiceData} imageUrl={previewUrl} />
            )}

            {status === AppStatus.ERROR && (
              <div className="max-w-xl mx-auto bg-white border border-red-100 p-12 rounded-[32px] text-center shadow-2xl animate-slide-up">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl">
                  <i className="fas fa-exclamation-circle"></i>
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">Processing Error</h2>
                <p className="text-slate-500 font-medium mb-10 leading-relaxed">{error}</p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => setStatus(AppStatus.IDLE)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={handleSelectKey}
                    className="text-indigo-600 font-bold hover:underline text-sm"
                  >
                    Troubleshoot API Key
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      
      <footer className="py-12 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Powered by Gemini 2.5 Flash Technology</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
