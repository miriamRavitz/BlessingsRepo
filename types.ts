
export type UserRole = 'ADMIN' | 'GUEST';

export interface User {
  email: string;
  role: UserRole;
}

export interface Greeting {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  background: string; // New field for theme
  createdAt: number;
}

export enum GreetingCategory {
  BIRTHDAY = 'יום הולדת',
  WEDDING = 'חתונה',
  HOLIDAY = 'חגים',
  SUCCESS = 'הצלחה',
  GRATITUDE = 'תודה',
  GENERAL = 'כללי',
  ANNIVERSARY = 'יום נישואין',
  NEW_BORN = 'לידה'
}

export const GREETING_THEMES: Record<string, { card: string; badge: string; text: string; button: string }> = {
  classic: { 
    card: 'bg-white border-slate-200 hover:border-rose-200', 
    badge: 'bg-slate-100 text-slate-600', 
    text: 'text-slate-600',
    button: 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
  },
  romantic: { 
    card: 'bg-rose-50 border-rose-100 hover:border-rose-300', 
    badge: 'bg-rose-200 text-rose-700', 
    text: 'text-rose-800',
    button: 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200'
  },
  modern: { 
    card: 'bg-slate-900 border-slate-700 hover:border-indigo-500 text-white', 
    badge: 'bg-indigo-500 text-white', 
    text: 'text-slate-300',
    button: 'bg-slate-800 text-indigo-300 border-slate-700 hover:bg-slate-700'
  },
  festive: { 
    card: 'bg-amber-50 border-amber-200 hover:border-amber-400', 
    badge: 'bg-amber-500 text-white', 
    text: 'text-amber-900',
    button: 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200'
  },
  nature: { 
    card: 'bg-emerald-50 border-emerald-100 hover:border-emerald-300', 
    badge: 'bg-emerald-600 text-white', 
    text: 'text-emerald-900',
    button: 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
  }
};
