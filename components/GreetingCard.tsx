
import React, { useState } from 'react';
import { Greeting, UserRole, GREETING_THEMES } from '../types';
import { Icons } from '../constants';
import { geminiService } from '../services/geminiService';

interface GreetingCardProps {
  greeting: Greeting;
  role: UserRole;
  onEdit: (greeting: Greeting) => void;
  onPersonalize: (greeting: Greeting) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, newContent: string) => void;
  onPrint: (greeting: Greeting) => void;
}

const GreetingCard: React.FC<GreetingCardProps> = ({ greeting, role, onEdit, onPersonalize, onDelete, onUpdate, onPrint }) => {
  const [isRefining, setIsRefining] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const isAdmin = role === 'ADMIN';

  const theme = GREETING_THEMES[greeting.background || 'classic'];

  const copyToClipboard = () => {
    navigator.clipboard.writeText(greeting.content);
    alert('הברכה הועתקה ללוח!');
  };

  const handleAIRefine = async () => {
    if (!isAdmin) return;
    setIsRefining(true);
    const refined = await geminiService.refineGreeting(greeting.content, greeting.title);
    onUpdate(greeting.id, refined);
    setIsRefining(false);
  };

  const handleShareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: greeting.title,
          text: greeting.content,
        });
      } catch (err) { console.debug('Share cancelled', err); }
    } else {
      setShowShareOptions(!showShareOptions);
    }
  };

  const shareViaWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${greeting.title}\n\n${greeting.content}`)}`;
    window.open(url, '_blank');
    setShowShareOptions(false);
  };

  const shareViaEmail = () => {
    const url = `mailto:?subject=${encodeURIComponent(greeting.title)}&body=${encodeURIComponent(greeting.content)}`;
    window.location.href = url;
    setShowShareOptions(false);
  };

  return (
    <div className={`group relative p-6 rounded-2xl shadow-sm border transition-all duration-300 flex flex-col h-full ${theme.card} ${isRefining ? 'opacity-70 animate-pulse' : ''}`}>
      <div className="flex justify-between items-start mb-3">
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${theme.badge}`}>
          {greeting.category}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isAdmin ? (
            <>
              <button onClick={handleAIRefine} disabled={isRefining} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="שדרג עם AI"><Icons.Sparkles /></button>
              <button onClick={() => onEdit(greeting)} className="p-1.5 text-slate-400 hover:text-blue-500 transition" title="ערוך"><Icons.Edit /></button>
              <button onClick={() => onDelete(greeting.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition" title="מחק"><Icons.Delete /></button>
            </>
          ) : (
             <button onClick={() => onPersonalize(greeting)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition" title="התאם אישית"><Icons.Customize /></button>
          )}
          <button onClick={() => onPrint(greeting)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition" title="עיצוב והדפסה"><Icons.Print /></button>
          <button onClick={handleShareNative} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="שתף"><Icons.Share /></button>
        </div>
      </div>
      
      <h3 className={`text-lg font-bold mb-2 leading-tight ${theme.text === 'text-slate-600' ? 'text-slate-800' : ''}`}>
        {greeting.title}
      </h3>
      
      <p className={`text-sm flex-grow whitespace-pre-line overflow-hidden line-clamp-4 mb-4 italic transition-all duration-500 ${theme.text} ${isRefining ? 'blur-[1px]' : ''}`}>
        "{greeting.content}"
      </p>

      <div className="flex flex-wrap gap-1 mb-4">
        {greeting.tags.map((tag, idx) => (
          <span key={idx} className="text-[10px] font-medium opacity-60 bg-black/5 px-1.5 py-0.5 rounded">
            #{tag}
          </span>
        ))}
      </div>

      <div className="relative flex gap-2 mt-auto">
        <button
          onClick={copyToClipboard}
          disabled={isRefining}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 border ${theme.button}`}
        >
          העתק
        </button>
        
        <button onClick={handleShareNative} className={`px-3 py-2 rounded-lg border transition ${theme.button}`} title="שתף"><Icons.Share /></button>
        <button onClick={() => onPrint(greeting)} className={`px-3 py-2 rounded-lg border transition ${theme.button}`} title="הדפס"><Icons.Print /></button>

        {showShareOptions && (
          <div className="absolute bottom-full mb-2 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-2xl p-2 flex justify-around animate-in slide-in-from-bottom-2 z-10">
            <button onClick={shareViaWhatsApp} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"><Icons.WhatsApp /></button>
            <button onClick={shareViaEmail} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"><Icons.Mail /></button>
            <button onClick={() => { copyToClipboard(); setShowShareOptions(false); }} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"><Icons.Edit /></button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GreetingCard;
