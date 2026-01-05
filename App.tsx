
import React, { useState, useMemo } from 'react';
import { 
  HomeIcon, ServicesIcon, AgendaIcon, WalletIcon, BenefitsIcon, 
  UsersIcon, CreditCardIcon, CheckCircleIcon, ChartPieIcon, PlusIcon 
} from './components/Icons';

// --- Types ---
type ViewType = 'home' | 'expenses' | 'reports' | 'banks' | 'more' | 'scan' | 'approvals' | 'suppliers' | 'cards';

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  status: 'paid' | 'pending';
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  variant: 'primary' | 'secondary';
}

// --- Mock Data ---
const INITIAL_EXPENSES: Expense[] = [
  { id: '1', title: 'Aluguel Escritório', amount: 4250.80, category: 'Operacional', date: '2024-05-15', status: 'pending' },
  { id: '2', title: 'Amazon AWS', amount: 840.15, category: 'Tecnologia', date: '2024-05-10', status: 'paid' },
  { id: '3', title: 'Energia Elétrica', amount: 320.50, category: 'Infra', date: '2024-05-12', status: 'paid' },
  { id: '4', title: 'Fornecedor de Papel', amount: 150.00, category: 'Operacional', date: '2024-05-18', status: 'pending' },
];

// --- Components ---

const Toast = ({ message }: { message: string }) => (
  <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-bounce-slow">
    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
    <span className="text-sm font-bold">{message}</span>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl animate-slide-up p-8">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 sm:hidden" />
        <h3 className="text-2xl font-black text-gray-900 mb-6">{title}</h3>
        {children}
        <button onClick={onClose} className="mt-4 w-full py-3 text-gray-400 font-bold hover:text-gray-600 transition-colors">Fechar</button>
      </div>
    </div>
  );
};

const EmptyState = ({ title, desc }: { title: string, desc: string }) => (
  <div className="flex flex-col items-center justify-center py-20 px-10 text-center animate-fade-in">
    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
      <svg className="w-10 h-10 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    </div>
    <h3 className="text-gray-800 font-bold text-lg">{title}</h3>
    <p className="text-gray-400 text-sm mt-1">{desc}</p>
  </div>
);

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [search, setSearch] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isNewExpenseModalOpen, setIsNewExpenseModalOpen] = useState(false);

  const totalBalance = useMemo(() => expenses.reduce((acc, curr) => acc + curr.amount, 0), [expenses]);
  
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => 
      e.title.toLowerCase().includes(search.toLowerCase()) || 
      e.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [expenses, search]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      title: formData.get('title') as string,
      amount: parseFloat(formData.get('amount') as string) || 0,
      category: formData.get('category') as string,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
    };
    setExpenses([newExpense, ...expenses]);
    setIsNewExpenseModalOpen(false);
    triggerToast("Despesa adicionada com sucesso!");
  };

  const handlePay = (id: string) => {
    setExpenses(prev => prev.map(exp => exp.id === id ? { ...exp, status: 'paid' } : exp));
    triggerToast("Pagamento realizado!");
  };

  // --- Menu Configuration ---
  const menuItems: MenuItem[] = [
    {
      id: 'new',
      label: 'Nova Despesa',
      icon: <PlusIcon className="w-7 h-7" />,
      action: () => setIsNewExpenseModalOpen(true),
      variant: 'primary'
    },
    {
      id: 'approvals',
      label: 'Aprovações',
      icon: <CheckCircleIcon className="w-7 h-7" />,
      action: () => { setActiveView('approvals'); triggerToast("Módulo de aprovações acessado"); },
      variant: 'secondary'
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: <ChartPieIcon className="w-7 h-7" />,
      action: () => setActiveView('reports'),
      variant: 'secondary'
    },
    {
      id: 'payables',
      label: 'Contas a Pagar',
      icon: <AgendaIcon className="w-7 h-7" />,
      action: () => { setActiveView('expenses'); setSearch('pending'); },
      variant: 'secondary'
    },
    {
      id: 'suppliers',
      label: 'Fornecedores',
      icon: <UsersIcon className="w-7 h-7" />,
      action: () => { setActiveView('suppliers'); },
      variant: 'secondary'
    },
    {
      id: 'cards',
      label: 'Cartões Corp.',
      icon: <CreditCardIcon className="w-7 h-7" />,
      action: () => { setActiveView('cards'); },
      variant: 'secondary'
    }
  ];

  // --- Views ---

  const Dashboard = () => (
    <>
      <header className="bg-[#1a4bbd] pt-8 pb-14 px-6 rounded-b-[40px] shadow-lg relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-400 opacity-10 rounded-full blur-2xl translate-y-1/4 -translate-x-1/4 pointer-events-none"></div>

        <div className="relative flex justify-between items-center mb-8 z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20 transform hover:scale-105 transition-transform">
              <span className="text-[#1a4bbd] font-black text-xl">CM</span>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold tracking-tight leading-none">Olá, Admin</h1>
              <p className="text-blue-200 text-xs font-medium mt-1">CostMaster Enterprise</p>
            </div>
          </div>
          <button className="bg-white/10 backdrop-blur-md text-white p-1 rounded-full border border-white/20 hover:bg-white/20 transition-colors">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Ricardo" alt="Profile" className="w-9 h-9 rounded-full bg-white/10" />
          </button>
        </div>
        
        <div className="relative z-10">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar funcionalidade ou despesa..."
            className="block w-full pl-11 pr-4 py-4 bg-white/95 rounded-2xl text-sm placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-400/30 shadow-xl transition-all"
          />
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
        </div>
      </header>

      {/* Main Menu Grid */}
      <div className="px-5 -mt-8 relative z-20">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {menuItems.map((item) => (
            <button 
              key={item.id} 
              onClick={item.action} 
              className={`
                flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl shadow-lg h-28 sm:h-32 active:scale-95 transition-all
                ${item.variant === 'primary' 
                  ? 'bg-[#1a4bbd] text-white shadow-blue-200' 
                  : 'bg-white text-gray-700 border border-gray-50 shadow-gray-100 hover:shadow-md'
                }
              `}
            >
              <div className={`
                mb-2 p-2 rounded-xl 
                ${item.variant === 'primary' ? 'bg-white/20' : 'bg-blue-50 text-[#1a4bbd]'}
              `}>
                {item.icon}
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-center leading-tight">
                {item.label.split(' ').map((word, i) => (
                  <React.Fragment key={i}>
                    {word}
                    {i < item.label.split(' ').length - 1 && <br />}
                  </React.Fragment>
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 px-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-gray-900 font-black text-xl">Resumo Rápido</h2>
        </div>
        <div className="bg-[#1a4bbd] rounded-[32px] p-8 text-white shadow-xl shadow-blue-200 relative overflow-hidden group hover:scale-[1.01] transition-transform duration-300 cursor-pointer" onClick={() => setActiveView('reports')}>
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full group-hover:scale-110 transition-transform" />
          <div className="absolute bottom-4 right-4 bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-sm">
            MENSAL
          </div>
          <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-2 opacity-80">Volume Total Gerenciado</p>
          <h2 className="text-4xl font-black tracking-tight">R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-200">
             <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
             Atualizado agora
          </div>
        </div>
      </div>

      <div className="mt-10 px-6 pb-32">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-gray-900 font-black text-xl">Atenção Necessária</h2>
          <button onClick={() => setActiveView('expenses')} className="text-[#1a4bbd] font-bold text-sm hover:underline">Ver todas</button>
        </div>
        {expenses.filter(e => e.status === 'pending').length > 0 ? (
          expenses.filter(e => e.status === 'pending').slice(0, 2).map(exp => (
            <div key={exp.id} className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 mb-4 flex items-center justify-between">
              <div>
                <span className="bg-orange-100 text-orange-600 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wide mb-2 inline-block">Vence Hoje</span>
                <h4 className="text-gray-900 font-bold text-lg">{exp.title}</h4>
                <p className="text-gray-400 text-xs mt-0.5">{exp.category}</p>
              </div>
              <div className="text-right">
                 <p className="text-gray-900 font-black text-lg mb-2">R$ {exp.amount.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</p>
                 <button onClick={() => handlePay(exp.id)} className="px-4 py-2 bg-gray-900 text-white text-[10px] font-bold rounded-xl active:scale-95 transition-all">
                    PAGAR
                 </button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-[32px] text-center border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium text-sm">Tudo pago por aqui! 🎉</p>
          </div>
        )}
      </div>
    </>
  );

  const ExpenseListView = () => (
    <div className="p-5 animate-slide-up pb-32">
      <div className="flex items-center gap-4 mb-8 pt-4">
        <button onClick={() => { setActiveView('home'); setSearch(''); }} className="p-3 bg-white border border-gray-100 shadow-sm rounded-xl hover:bg-gray-50 transition-colors">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-black text-gray-900">Histórico de Gastos</h2>
      </div>
      
      <div className="space-y-4">
        {filteredExpenses.length > 0 ? filteredExpenses.map(exp => (
          <div key={exp.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between group hover:border-blue-100 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${exp.status === 'paid' ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-orange-500'}`}>
                {exp.status === 'paid' ? 
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> :
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                }
              </div>
              <div>
                <p className="font-black text-gray-900 leading-none mb-1">{exp.title}</p>
                <p className="text-[11px] text-gray-400 uppercase font-bold tracking-tight">{exp.category} • {exp.date.split('-').reverse().join('/')}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-gray-900">R$ {exp.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              <button onClick={() => exp.status === 'pending' && handlePay(exp.id)} className={`text-[10px] font-black uppercase tracking-widest mt-1 px-2 py-1 rounded-md transition-colors ${exp.status === 'paid' ? 'text-green-600 bg-green-50' : 'text-white bg-gray-900 hover:bg-gray-800'}`}>
                {exp.status === 'paid' ? 'Pago' : 'Pagar'}
              </button>
            </div>
          </div>
        )) : <EmptyState title="Nenhuma despesa" desc="Não encontramos gastos com esse critério de busca." />}
      </div>
    </div>
  );

  const ReportsView = () => (
    <div className="p-6 animate-slide-up pb-32">
       <div className="flex items-center gap-4 mb-8 pt-4">
        <button onClick={() => setActiveView('home')} className="p-3 bg-white border border-gray-100 shadow-sm rounded-xl hover:bg-gray-50">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-black text-gray-900">Relatórios</h2>
      </div>
      
      <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 mb-6">
        <div className="flex justify-between items-center mb-6">
           <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Gasto por Categoria</p>
           <ChartPieIcon className="w-5 h-5 text-gray-300" />
        </div>
        <div className="space-y-6">
          {['Operacional', 'Tecnologia', 'Infra'].map(cat => {
            const val = expenses.filter(e => e.category === cat).reduce((a, b) => a + b.amount, 0);
            const perc = totalBalance > 0 ? (val / totalBalance) * 100 : 0;
            return (
              <div key={cat}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-bold text-gray-700">{cat}</span>
                  <span className="text-sm font-black text-gray-900">R$ {val.toLocaleString('pt-BR')}</span>
                </div>
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#1a4bbd] h-full transition-all duration-1000 ease-out rounded-full" style={{ width: `${perc}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="bg-[#1a4bbd] p-6 rounded-[32px] text-white shadow-xl shadow-blue-200">
        <p className="text-blue-100 text-[10px] font-black uppercase mb-1 opacity-60">Status de Pagamento</p>
        <div className="flex justify-between items-end h-32 gap-4 mt-4">
          <div className="flex-1 bg-white/10 rounded-2xl relative group overflow-hidden">
             <div className="absolute bottom-0 left-0 right-0 bg-white rounded-2xl transition-all h-[70%]" />
             <div className="absolute top-2 left-0 right-0 text-center text-xs font-bold text-blue-200">70%</div>
          </div>
          <div className="flex-1 bg-white/10 rounded-2xl relative group overflow-hidden">
             <div className="absolute bottom-0 left-0 right-0 bg-orange-400 rounded-2xl transition-all h-[30%]" />
             <div className="absolute top-2 left-0 right-0 text-center text-xs font-bold text-blue-200">30%</div>
          </div>
        </div>
        <div className="flex justify-between mt-4 text-[10px] font-black tracking-widest px-4">
          <span>PAGOS</span>
          <span>PENDENTES</span>
        </div>
      </div>
    </div>
  );

  const GenericView = ({ title, desc, icon: Icon }: { title: string, desc: string, icon: any }) => (
    <div className="p-6 animate-slide-up h-full flex flex-col">
      <div className="flex items-center gap-4 mb-8 pt-4">
        <button onClick={() => setActiveView('home')} className="p-3 bg-white border border-gray-100 shadow-sm rounded-xl">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-black text-gray-900">{title}</h2>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white rounded-[40px] border border-gray-100 shadow-sm text-center">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
           <Icon className="w-12 h-12 text-gray-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">{desc}</p>
        <button className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-gray-200 hover:shadow-xl transition-all" onClick={() => triggerToast("Funcionalidade em desenvolvimento")}>
          Solicitar Acesso
        </button>
      </div>
    </div>
  );

  const ScanOverlay = () => (
    <div className="fixed inset-0 z-[100] bg-black animate-fade-in flex flex-col items-center justify-between p-10">
      <div className="w-full flex justify-end">
        <button onClick={() => setActiveView('home')} className="text-white p-2 hover:bg-white/10 rounded-full">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="relative w-full max-w-sm aspect-[3/4] border-2 border-dashed border-white/50 rounded-3xl flex items-center justify-center overflow-hidden bg-white/5 backdrop-blur-sm">
        <div className="absolute inset-0 bg-blue-500/10 animate-pulse" />
        <div className="w-full h-1 bg-blue-400 absolute top-0 animate-scan-line shadow-[0_0_15px_rgba(96,165,250,0.8)]" />
        <p className="text-white/80 text-xs font-bold uppercase tracking-widest text-center px-10 relative z-10">Posicione a nota fiscal dentro do quadro</p>
      </div>
      <button onClick={() => { triggerToast("Nota processada!"); setActiveView('home'); }} className="w-20 h-20 bg-white rounded-full border-8 border-white/20 active:scale-90 transition-all hover:scale-105" />
    </div>
  );

  return (
    // Web Layout Container
    <div className="min-h-screen bg-gray-100 flex items-center justify-center sm:py-8 font-sans selection:bg-blue-200 selection:text-blue-900">
      <div className="w-full sm:max-w-[420px] bg-[#f8faff] min-h-screen sm:min-h-[850px] sm:h-[850px] sm:rounded-[40px] sm:shadow-2xl overflow-hidden relative border-gray-200 sm:border-[8px]">
        {showToast && <Toast message={showToast} />}
        
        {/* Scrollable Content Area */}
        <div className="h-full overflow-y-auto custom-scrollbar pb-24">
          {activeView === 'home' && <Dashboard />}
          {activeView === 'expenses' && <ExpenseListView />}
          {activeView === 'reports' && <ReportsView />}
          {activeView === 'approvals' && <GenericView title="Aprovações" desc="Gerencie as solicitações de despesa pendentes da sua equipe." icon={CheckCircleIcon} />}
          {activeView === 'suppliers' && <GenericView title="Fornecedores" desc="Base de cadastro e avaliação de fornecedores parceiros." icon={UsersIcon} />}
          {activeView === 'cards' && <GenericView title="Cartões Corporativos" desc="Gestão de limites e faturas dos cartões da empresa." icon={CreditCardIcon} />}
          {activeView === 'banks' && <div className="p-10 text-center pt-20"><EmptyState title="Módulo de Bancos" desc="Em breve você poderá conectar suas contas bancárias aqui." /></div>}
          {activeView === 'more' && <div className="p-10 text-center pt-20"><EmptyState title="Configurações" desc="Gerencie seu perfil, equipe e preferências do sistema." /></div>}
        </div>

        {activeView === 'scan' && <ScanOverlay />}

        {/* --- Global Modal: Nova Despesa --- */}
        <Modal isOpen={isNewExpenseModalOpen} onClose={() => setIsNewExpenseModalOpen(false)} title="Nova Despesa">
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Título</label>
              <input name="title" required placeholder="Ex: Papelaria Silva" className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-100 transition-shadow outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Valor (R$)</label>
                <input name="amount" type="number" step="0.01" required placeholder="0,00" className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-100 transition-shadow outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">Categoria</label>
                <select name="category" className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-100 transition-shadow outline-none cursor-pointer">
                  <option>Operacional</option>
                  <option>Tecnologia</option>
                  <option>Infra</option>
                  <option>Marketing</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full bg-[#1a4bbd] text-white py-5 rounded-3xl font-black text-sm shadow-xl shadow-blue-200 mt-4 active:scale-95 transition-all hover:bg-blue-700">
              CADASTRAR DESPESA
            </button>
          </form>
        </Modal>

        {/* --- Bottom Navigation --- */}
        <nav className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-6 py-4 pb-8 sm:pb-6 flex justify-between items-center z-50 rounded-b-[30px]">
          <button onClick={() => { setActiveView('home'); setSearch(''); }} className={`flex flex-col items-center gap-1 group transition-all w-16 ${activeView === 'home' ? '-translate-y-1' : ''}`}>
            <div className={`p-2 rounded-xl transition-colors ${activeView === 'home' ? 'bg-blue-50 text-[#1a4bbd]' : 'text-gray-300 group-hover:text-gray-500'}`}>
              <HomeIcon className="w-6 h-6" />
            </div>
            {activeView === 'home' && <span className="text-[10px] font-bold text-[#1a4bbd] animate-fade-in">Início</span>}
          </button>
          
          <button onClick={() => setActiveView('expenses')} className={`flex flex-col items-center gap-1 group transition-all w-16 ${activeView === 'expenses' ? '-translate-y-1' : ''}`}>
            <div className={`p-2 rounded-xl transition-colors ${activeView === 'expenses' ? 'bg-blue-50 text-[#1a4bbd]' : 'text-gray-300 group-hover:text-gray-500'}`}>
              <ServicesIcon className="w-6 h-6" />
            </div>
             {activeView === 'expenses' && <span className="text-[10px] font-bold text-[#1a4bbd] animate-fade-in">Gastos</span>}
          </button>

          <div className="relative -top-8">
            <button onClick={() => setActiveView('scan')} className="bg-[#1a4bbd] text-white p-5 rounded-full shadow-2xl shadow-blue-400 hover:shadow-blue-500 active:scale-90 transition-all border-[6px] border-[#f8faff]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
          </div>

          <button onClick={() => setActiveView('banks')} className={`flex flex-col items-center gap-1 group transition-all w-16 ${activeView === 'banks' ? '-translate-y-1' : ''}`}>
            <div className={`p-2 rounded-xl transition-colors ${activeView === 'banks' ? 'bg-blue-50 text-[#1a4bbd]' : 'text-gray-300 group-hover:text-gray-500'}`}>
              <WalletIcon className="w-6 h-6" />
            </div>
             {activeView === 'banks' && <span className="text-[10px] font-bold text-[#1a4bbd] animate-fade-in">Bancos</span>}
          </button>

          <button onClick={() => setActiveView('more')} className={`flex flex-col items-center gap-1 group transition-all w-16 ${activeView === 'more' ? '-translate-y-1' : ''}`}>
            <div className={`p-2 rounded-xl transition-colors ${activeView === 'more' ? 'bg-blue-50 text-[#1a4bbd]' : 'text-gray-300 group-hover:text-gray-500'}`}>
              <BenefitsIcon className="w-6 h-6" />
            </div>
             {activeView === 'more' && <span className="text-[10px] font-bold text-[#1a4bbd] animate-fade-in">Mais</span>}
          </button>
        </nav>

        <style>{`
          @keyframes bounce-slow {
            0%, 100% { transform: translate(-50%, 0); }
            50% { transform: translate(-50%, -10px); }
          }
          @keyframes slide-up {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          @keyframes scan-line {
            0% { top: 0; }
            100% { top: 100%; }
          }
          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-bounce-slow { animation: bounce-slow 3s infinite ease-in-out; }
          .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
          .animate-scan-line { animation: scan-line 2s linear infinite; }
          .animate-fade-in { animation: fade-in 0.3s ease-out; }
          
          /* Custom Scrollbar for Webkit */
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
          
          select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23cbd5e1'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 1rem center; background-size: 1.5rem; }
        `}</style>
      </div>
    </div>
  );
};

export default App;
