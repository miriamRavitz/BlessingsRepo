
import React, { useState, useEffect, useMemo } from 'react';
import { Greeting, GreetingCategory, UserRole, User } from './types';
import { INITIAL_GREETINGS, Icons, ADMIN_EMAILS, AUTHORIZED_GUESTS } from './constants';
import GreetingCard from './components/GreetingCard';
import GreetingForm from './components/GreetingForm';
import PrintModal from './components/PrintModal';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('greeting-user');
    return saved ? JSON.parse(saved) : null;
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  const [viewMode, setViewMode] = useState<'gallery' | 'dashboard'>('gallery');
  const [dashboardTab, setDashboardTab] = useState<'greetings' | 'users'>('greetings');

  const [greetings, setGreetings] = useState<Greeting[]>(() => {
    const saved = localStorage.getItem('my-greetings');
    return saved ? JSON.parse(saved) : INITIAL_GREETINGS;
  });

  const [authorizedGuests, setAuthorizedGuests] = useState<string[]>(() => {
    const saved = localStorage.getItem('authorized-guests');
    return saved ? JSON.parse(saved) : AUTHORIZED_GUESTS;
  });

  const [newGuestEmail, setNewGuestEmail] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('הכל');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGreeting, setEditingGreeting] = useState<Greeting | null>(null);
  const [isPersonalizing, setIsPersonalizing] = useState(false);
  const [printingGreeting, setPrintingGreeting] = useState<Greeting | null>(null);

  useEffect(() => {
    localStorage.setItem('my-greetings', JSON.stringify(greetings));
  }, [greetings]);

  useEffect(() => {
    localStorage.setItem('authorized-guests', JSON.stringify(authorizedGuests));
  }, [authorizedGuests]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.toLowerCase().trim();
    setLoginError('');

    if (ADMIN_EMAILS.map(e => e.toLowerCase()).includes(email)) {
      const user = { email, role: 'ADMIN' as UserRole };
      setCurrentUser(user);
      localStorage.setItem('greeting-user', JSON.stringify(user));
    } else if (authorizedGuests.map(e => e.toLowerCase()).includes(email)) {
      const user = { email, role: 'GUEST' as UserRole };
      setCurrentUser(user);
      localStorage.setItem('greeting-user', JSON.stringify(user));
    } else {
      setLoginError('כתובת המייל אינה מזוהה במערכת. פנה למנהל לקבלת גישה.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('greeting-user');
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newGuestEmail.toLowerCase().trim();
    if (!email || !email.includes('@')) {
      alert('נא להזין אימייל תקין');
      return;
    }
    if (authorizedGuests.includes(email)) {
      alert('משתמש זה כבר קיים ברשימה');
      return;
    }
    setAuthorizedGuests(prev => [...prev, email]);
    setNewGuestEmail('');
  };

  const handleRemoveGuest = (email: string) => {
    if (confirm(`להסיר את ${email} מרשימת הגולשים המורשים?`)) {
      setAuthorizedGuests(prev => prev.filter(e => e !== email));
    }
  };

  const filteredGreetings = useMemo(() => {
    return greetings.filter(g => {
      const matchesSearch = 
        g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        g.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'הכל' || g.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [greetings, searchQuery, selectedCategory]);

  const handleSaveGreeting = (data: Omit<Greeting, 'id' | 'createdAt'> & { id?: string }) => {
    if (currentUser?.role !== 'ADMIN') return;
    if (data.id) {
      setGreetings(prev => prev.map(g => g.id === data.id ? { ...g, ...data } : g));
    } else {
      const newGreeting: Greeting = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now()
      };
      setGreetings(prev => [newGreeting, ...prev]);
    }
    setIsFormOpen(false);
    setEditingGreeting(null);
  };

  const handleUpdateContent = (id: string, newContent: string) => {
    if (currentUser?.role !== 'ADMIN') return;
    setGreetings(prev => prev.map(g => g.id === id ? { ...g, content: newContent } : g));
  };

  const handleDeleteGreeting = (id: string) => {
    if (currentUser?.role !== 'ADMIN') return;
    if (confirm('בטוח שברצונך למחוק את הברכה מהמאגר הקבוע?')) {
      setGreetings(prev => prev.filter(g => g.id !== id));
    }
  };

  const stats = useMemo(() => {
    const categoryCounts = greetings.reduce((acc, g) => {
      acc[g.category] = (acc[g.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { total: greetings.length, categoryCounts };
  }, [greetings]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl animate-in zoom-in-95">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg animate-bounce">M</div>
            <h1 className="text-2xl font-bold text-slate-800">מתחילים לברך באהבה</h1>
            <p className="text-slate-500 text-center mt-2">הזן את כתובת המייל שלך כדי להתחבר למאגר הברכות</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">אימייל</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none transition"
                placeholder="your-email@gmail.com"
              />
              {loginError && <p className="mt-2 text-xs text-red-600 font-bold">{loginError}</p>}
            </div>
            <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 shadow-lg transition">כניסה למערכת</button>
          </form>
          <div className="mt-6 text-center text-xs text-slate-400">
            הגישה מותנית בהרשאה מראש מאת מנהל המערכת
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white font-bold cursor-pointer" onClick={() => setViewMode('gallery')}>M</div>
            <h1 className="text-xl font-bold text-slate-800 hidden sm:block">מאגר הברכות</h1>
          </div>
          
          <div className="flex-1 max-w-md mx-4 md:mx-8 relative">
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400"><Icons.Search /></div>
            <input
              type="text"
              placeholder="חפש ברכה..."
              className="w-full pr-10 pl-4 py-2 bg-slate-100 border-none rounded-full focus:ring-2 focus:ring-rose-200 outline-none transition text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            {currentUser.role === 'ADMIN' && (
              <button 
                onClick={() => setViewMode(viewMode === 'gallery' ? 'dashboard' : 'gallery')}
                className={`p-2 rounded-lg transition ${viewMode === 'dashboard' ? 'bg-rose-100 text-rose-600' : 'text-slate-500 hover:bg-slate-100'}`}
                title="ניהול מערכת"
              >
                <Icons.Dashboard />
              </button>
            )}
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-[10px] font-bold text-rose-600 leading-none uppercase">{currentUser.role === 'ADMIN' ? 'מנהל' : 'גולש מורשה'}</span>
              <span className="text-xs font-bold text-slate-600 truncate max-w-[140px]">{currentUser.email}</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-600 transition" title="התנתק"><Icons.Logout /></button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {viewMode === 'dashboard' && currentUser.role === 'ADMIN' ? (
          <div className="animate-in fade-in slide-in-from-top-4">
             <div className="flex gap-4 mb-6 border-b border-slate-200">
               <button 
                 onClick={() => setDashboardTab('greetings')}
                 className={`pb-3 px-4 font-bold text-sm transition-colors ${dashboardTab === 'greetings' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 ניהול ברכות
               </button>
               <button 
                 onClick={() => setDashboardTab('users')}
                 className={`pb-3 px-4 font-bold text-sm transition-colors ${dashboardTab === 'users' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 ניהול גולשים מורשים
               </button>
             </div>

             {dashboardTab === 'greetings' ? (
               <>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                   <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                     <h3 className="text-slate-500 text-sm font-bold uppercase mb-1">סה"כ ברכות</h3>
                     <p className="text-4xl font-bold text-slate-900">{stats.total}</p>
                   </div>
                   <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm col-span-2 overflow-x-auto">
                     <h3 className="text-slate-500 text-sm font-bold uppercase mb-3">חלוקה לפי קטגוריות</h3>
                     <div className="flex gap-4">
                       {Object.entries(stats.categoryCounts).map(([cat, count]) => (
                         <div key={cat} className="flex flex-col items-center">
                           <div className="bg-rose-50 text-rose-600 w-10 h-10 rounded-lg flex items-center justify-center font-bold mb-1">{count}</div>
                           <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">{cat}</span>
                         </div>
                       ))}
                     </div>
                   </div>
                 </div>
                 
                 <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-right">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">כותרת</th>
                          <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">קטגוריה</th>
                          <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">תגיות</th>
                          <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">פעולות</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {greetings.map(g => (
                          <tr key={g.id} className="hover:bg-slate-50 transition">
                            <td className="px-6 py-4 text-sm font-bold text-slate-700">{g.title}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{g.category}</td>
                            <td className="px-6 py-4">
                              <div className="flex gap-1">
                                {g.tags.slice(0, 2).map(t => <span key={t} className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">#{t}</span>)}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex gap-2">
                                 <button onClick={() => { setEditingGreeting(g); setIsFormOpen(true); }} className="text-blue-500 hover:text-blue-700"><Icons.Edit /></button>
                                 <button onClick={() => handleDeleteGreeting(g.id)} className="text-red-500 hover:text-red-700"><Icons.Delete /></button>
                               </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
               </>
             ) : (
               <div className="max-w-2xl bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in slide-in-from-right-4">
                 <h2 className="text-xl font-bold text-slate-800 mb-6">ניהול גולשים מורשים</h2>
                 
                 <form onSubmit={handleAddGuest} className="flex gap-2 mb-8">
                   <input 
                     type="email" 
                     placeholder="הזן כתובת מייל של משתמש חדש"
                     value={newGuestEmail}
                     onChange={(e) => setNewGuestEmail(e.target.value)}
                     className="flex-1 px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-rose-200"
                   />
                   <button type="submit" className="bg-rose-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-rose-700 transition flex items-center gap-2">
                     <Icons.Plus /> הוסף גולש
                   </button>
                 </form>

                 <div className="space-y-3">
                   <h3 className="text-sm font-bold text-slate-500 uppercase px-2">רשימת גולשים פעילה ({authorizedGuests.length})</h3>
                   {authorizedGuests.map(email => (
                     <div key={email} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                       <span className="text-slate-700 font-medium">{email}</span>
                       <button onClick={() => handleRemoveGuest(email)} className="text-slate-400 hover:text-red-600 transition">
                         <Icons.Delete />
                       </button>
                     </div>
                   ))}
                   {authorizedGuests.length === 0 && (
                     <p className="text-center py-8 text-slate-400 italic">טרם נוספו גולשים מורשים</p>
                   )}
                 </div>
               </div>
             )}
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <div className="flex flex-wrap gap-2">
                {['הכל', ...Object.values(GreetingCategory)].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                      selectedCategory === cat ? 'bg-rose-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {currentUser.role === 'ADMIN' && (
                <button
                  onClick={() => {setEditingGreeting(null); setIsPersonalizing(false); setIsFormOpen(true);}}
                  className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg"
                >
                  <Icons.Plus /> ברכה חדשה
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredGreetings.map(greeting => (
                <GreetingCard 
                  key={greeting.id} 
                  greeting={greeting} 
                  role={currentUser.role}
                  onEdit={(g) => { setEditingGreeting(g); setIsPersonalizing(false); setIsFormOpen(true); }}
                  onPersonalize={(g) => { setEditingGreeting(g); setIsPersonalizing(true); setIsFormOpen(true); }}
                  onDelete={handleDeleteGreeting}
                  onUpdate={handleUpdateContent}
                  onPrint={(g) => setPrintingGreeting(g)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-lg">
            <GreetingForm 
              initialGreeting={editingGreeting}
              role={currentUser.role}
              isPersonalizing={isPersonalizing}
              onSave={handleSaveGreeting}
              onCancel={() => setIsFormOpen(false)}
            />
          </div>
        </div>
      )}

      {printingGreeting && (
        <PrintModal greeting={printingGreeting} onClose={() => setPrintingGreeting(null)} />
      )}
    </div>
  );
};

export default App;
