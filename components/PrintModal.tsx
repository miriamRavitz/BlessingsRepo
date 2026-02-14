
import React, { useState, useRef } from 'react';
import { Greeting } from '../types';

interface PrintModalProps {
  greeting: Greeting;
  onClose: () => void;
}

const THEMES = {
  classic: "bg-white border-4 border-double border-slate-300",
  elegant: "bg-gradient-to-br from-rose-50 to-white border-2 border-rose-200",
  modern: "bg-slate-900 text-white border-l-8 border-rose-500",
  floral: "bg-white border-[12px] border-slate-100 ring-1 ring-slate-200",
};

const PrintModal: React.FC<PrintModalProps> = ({ greeting, onClose }) => {
  const [theme, setTheme] = useState<keyof typeof THEMES>('classic');
  const [fontSize, setFontSize] = useState('text-2xl');
  const [alignment, setAlignment] = useState('text-center');
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col md:flex-row bg-slate-900/90 backdrop-blur-md">
      {/* Settings Panel */}
      <div className="w-full md:w-80 bg-white p-6 overflow-y-auto print:hidden">
        <h2 className="text-xl font-bold mb-6 text-slate-800">עיצוב להדפסה</h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-600 mb-3">בחירת סגנון</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(THEMES).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t as any)}
                  className={`px-3 py-2 rounded-lg border text-sm capitalize transition ${theme === t ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 border-slate-200 hover:border-rose-300'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-600 mb-3">גודל גופן</label>
            <select 
              value={fontSize} 
              onChange={(e) => setFontSize(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-200"
            >
              <option value="text-lg">קטן</option>
              <option value="text-2xl">בינוני</option>
              <option value="text-4xl">גדול</option>
              <option value="text-6xl">ענק</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-600 mb-3">יישור טקסט</label>
            <div className="flex gap-2">
              {['text-right', 'text-center', 'text-left'].map((align) => (
                <button
                  key={align}
                  onClick={() => setAlignment(align)}
                  className={`flex-1 py-2 rounded-lg border transition ${alignment === align ? 'bg-slate-800 text-white' : 'bg-slate-50 border-slate-200'}`}
                >
                  {align === 'text-right' ? 'ימין' : align === 'text-center' ? 'מרכז' : 'שמאל'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-3">
          <button
            onClick={handlePrint}
            className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-rose-200 hover:bg-rose-700 transition"
          >
            הדפס עכשיו
          </button>
          <button
            onClick={onClose}
            className="w-full bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition"
          >
            חזור למאגר
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-12 overflow-auto bg-slate-800 print:p-0 print:bg-white">
        <div 
          id="printable-area"
          ref={printRef}
          className={`w-full max-w-[210mm] min-h-[148mm] p-12 md:p-20 shadow-2xl transition-all duration-300 ${THEMES[theme]} ${alignment} print:shadow-none print:w-full print:h-full`}
        >
          <h1 className={`font-bold mb-10 opacity-80 ${fontSize === 'text-6xl' ? 'text-2xl' : 'text-xl'}`}>
            {greeting.title}
          </h1>
          <p className={`${fontSize} leading-relaxed whitespace-pre-line font-serif`}>
            {greeting.content}
          </p>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area, #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0;
            width: 100% !important;
            height: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PrintModal;
