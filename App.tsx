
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

  useEffect(() => {
    // Initial check: if no process key is found, we might need the selector
    if (!process.env.API_KEY) {
      checkKeyStatus();
    }
  }, []);

  const checkKeyStatus = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const selected = await aistudio.hasSelectedApiKey();
      if (!selected) {
        setIsKeyRequired(true);
      }
    }
  };

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      await aistudio.openSelectKey();
      setIsKeyRequired(false);
      setError(null);
      setStatus(AppStatus.IDLE);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus(AppStatus.LOADING);
    setError(null);
    setInvoiceData(null);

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
        setError("Your API key could not be verified. Please select a valid key.");
      } else if (err.message?.includes("API key must be set")) {
        setIsKeyRequired(true);
        setError("API Key is missing from the environment.");
      } else {
        setError(err.message || 'Processing failed. Please ensure the file is a valid image.');
      }
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Subtle Nav */}
      <nav className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setStatus(AppStatus.IDLE)}>
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center group-hover:rotate-12 transition-transform">
            <i className="fas fa-receipt text-white text-sm"></i>
          </div>
          <span className="font-extrabold text-xl tracking-tighter">InvoiceHelper</span>
        </div>
      </nav>

      <main className="flex-1 flex flex-col px-4 pt-12 pb-24">
        {isKeyRequired ? (
          <div className="max-w-xl mx-auto bg-white border border-amber-100 p-12 rounded-[32px] text-center shadow-2xl animate-slide-up">
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl">
              <i className="fas fa-key"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">API Key Required</h2>
            <p className="text-slate-500 font-medium mb-6 leading-relaxed">
              To proceed with the analysis, a valid Gemini API key is required. 
            </p>
            <div className="bg-slate-50 rounded-2xl p-4 mb-10 text-xs text-slate-400 font-medium border border-slate-100">
              <i className="fas fa-info-circle mr-2"></i>
              Check the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">billing documentation</a> for details on key setup.
            </div>
            <button 
              onClick={handleSelectKey}
              className="w-full px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              Configure API Key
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
                  Fast, accurate receipt extraction with automated ledger mapping.
                </p>

                <div className="relative group max-w-xl mx-auto">
                  <label className="block cursor-pointer">
                    <div className="relative bg-white border-2 border-dashed border-slate-200 group-hover:border-indigo-400 group-hover:bg-indigo-50/30 transition-all rounded-[32px] p-16 flex flex-col items-center shadow-sm">
                      <div className="w-20 h-20 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-2xl shadow-indigo-200 group-hover:scale-110 transition-transform duration-500">
                        <i className="fas fa-file-invoice"></i>
                      </div>
                      <h3 className="text-2xl font-extrabold text-slate-800 mb-2">Upload Invoice</h3>
                      <p className="text-slate-400 font-medium italic">Click to browse or drag and drop</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              </div>
            )}

            {status === AppStatus.LOADING && (
              <div className="flex-1 flex flex-col items-center justify-center py-20 animate-slide-up">
                <div className="relative w-24 h-24 mb-10">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Extracting Data</h2>
                <p className="text-slate-500 font-medium">Running multimodal OCR and ledger mapping...</p>
              </div>
            )}

            {status === AppStatus.ERROR && (
              <div className="max-w-xl mx-auto bg-white border border-red-100 p-12 rounded-[32px] text-center shadow-2xl animate-slide-up">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl">
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">Analysis Error</h2>
                <p className="text-slate-500 font-medium mb-10 leading-relaxed">{error}</p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => setStatus(AppStatus.IDLE)}
                    className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all"
                  >
                    Try Another File
                  </button>
                  <button 
                    onClick={handleSelectKey}
                    className="text-indigo-600 font-bold hover:underline text-sm"
                  >
                    Change API Key Settings
                  </button>
                </div>
              </div>
            )}

            {status === AppStatus.SUCCESS && invoiceData && (
              <ReportCard data={invoiceData} imageUrl={previewUrl} />
            )}
          </>
        )}
      </main>

      <footer className="py-12 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2 opacity-40">
                <i className="fas fa-receipt"></i>
                <span className="font-bold tracking-tighter">InvoiceHelper</span>
            </div>
            <p className="text-slate-400 text-xs font-medium">Powered by Gemini Flash Lite</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
