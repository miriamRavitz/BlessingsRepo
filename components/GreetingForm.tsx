
import React, { useState, useEffect } from 'react';
import { Greeting, GreetingCategory, UserRole, GREETING_THEMES } from '../types';
import { geminiService } from '../services/geminiService';
import { Icons } from '../constants';

interface GreetingFormProps {
  initialGreeting?: Greeting | null;
  onSave: (greeting: Omit<Greeting, 'id' | 'createdAt'> & { id?: string }) => void;
  onCancel: () => void;
  role: UserRole;
  isPersonalizing?: boolean;
}

const GreetingForm: React.FC<GreetingFormProps> = ({ initialGreeting, onSave, onCancel, role, isPersonalizing = false }) => {
  const [title, setTitle] = useState(initialGreeting?.title || '');
  const [content, setContent] = useState(initialGreeting?.content || '');
  const [category, setCategory] = useState(initialGreeting?.category || GreetingCategory.GENERAL);
  const [background, setBackground] = useState(initialGreeting?.background || 'classic');
  const [tags, setTags] = useState(initialGreeting?.tags.join(', ') || '');
  const [isRefining, setIsRefining] = useState(false);

  const canSavePermanently = role === 'ADMIN' && !isPersonalizing;

  useEffect(() => {
    if (initialGreeting) {
      setTitle(initialGreeting.title);
      setContent(initialGreeting.content);
      setCategory(initialGreeting.category);
      setBackground(initialGreeting.background || 'classic');
      setTags(initialGreeting.tags.join(', '));
    }
  }, [initialGreeting]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialGreeting?.id,
      title,
      content,
      category,
      background,
      tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
    });
  };

  const handleRefine = async () => {
    if (!content) return;
    setIsRefining(true);
    const refined = await geminiService.refineGreeting(content, title);
    setContent(refined);
    setIsRefining(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-xl border border-slate-200">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-slate-800">
          {isPersonalizing ? 'התאמה אישית' : (initialGreeting ? 'עריכת ברכה' : 'הוספת ברכה חדשה')}
        </h2>
        {isPersonalizing && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
            <Icons.Lock />
            שינויים זמניים
          </span>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">כותרת הברכה</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          readOnly={isPersonalizing}
          className={`w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none transition ${isPersonalizing ? 'bg-slate-50 cursor-not-allowed' : ''}`}
          placeholder="למשל: יום הולדת לאמא"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">קטגוריה</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={isPersonalizing}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none transition"
          >
            {Object.values(GreetingCategory).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">עיצוב רקע</label>
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            {Object.keys(GREETING_THEMES).map((themeKey) => (
              <button
                key={themeKey}
                type="button"
                onClick={() => setBackground(themeKey)}
                title={themeKey}
                className={`w-6 h-6 rounded-full border-2 transition ${background === themeKey ? 'border-rose-600 scale-110' : 'border-transparent'} ${
                  themeKey === 'classic' ? 'bg-white' : 
                  themeKey === 'romantic' ? 'bg-rose-200' : 
                  themeKey === 'modern' ? 'bg-slate-800' : 
                  themeKey === 'festive' ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-sm font-medium text-slate-700">תוכן הברכה</label>
          <button
            type="button"
            onClick={handleRefine}
            disabled={isRefining || !content}
            className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 disabled:opacity-50"
          >
            <Icons.Sparkles />
            {isRefining ? 'משפר...' : 'שפר עם AI'}
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-500 outline-none transition resize-none"
          placeholder="כתוב כאן את הברכה..."
          required
        />
      </div>

      {!isPersonalizing && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">תגיות (מופרדות בפסיקים)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none transition"
            placeholder="מרגש, קצר, משפחה"
          />
        </div>
      )}

      <div className="flex gap-3 pt-4">
        {canSavePermanently ? (
          <button
            type="submit"
            className="flex-1 bg-rose-600 text-white py-2 rounded-lg font-bold hover:bg-rose-700 transition"
          >
            שמירה במאגר
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
               navigator.clipboard.writeText(content);
               alert('הברכה המותאמת הועתקה!');
               onCancel();
            }}
            className="flex-1 bg-rose-600 text-white py-2 rounded-lg font-bold hover:bg-rose-700 transition"
          >
            העתק ברכה מותאמת
          </button>
        )}
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg font-bold hover:bg-slate-200 transition"
        >
          ביטול
        </button>
      </div>
    </form>
  );
};

export default GreetingForm;
