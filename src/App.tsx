import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { CustomerApp } from './client/CustomerApp';
import { MerchantDashboard } from './admin/MerchantDashboard';
import { MOCK_STORE, MOCK_MENU, MOCK_TABLES, MOCK_ORDERS } from './shared/constants';
import { Smartphone, Monitor, ArrowRight } from 'lucide-react';
import { Product, Table, Order, StoreProfile } from './shared/types';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [store, setStore] = useState<StoreProfile>(MOCK_STORE);
  const [menuItems, setMenuItems] = useState<Product[]>(MOCK_MENU);
  const [tables, setTables] = useState<Table[]>(MOCK_TABLES);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [initialTableId, setInitialTableId] = useState<string>('');

  // Check for table param in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tableId = params.get('table');
    if (tableId) {
      setInitialTableId(tableId);
      if (location.pathname !== '/customer') {
        navigate(`/customer?table=${tableId}`);
      }
    }
  }, [location, navigate]);

  return (
    <Routes>
      <Route path="/" element={
        <LandingPage onSelectMerchant={() => navigate('/merchant')} onSelectCustomer={() => navigate('/customer')} />
      } />
      
      <Route path="/merchant/*" element={
        <MerchantDashboard 
          onLogout={() => navigate('/')} 
          store={store}
          onUpdateStore={setStore}
          menuItems={menuItems}
          onUpdateMenu={setMenuItems}
          tables={tables}
          onUpdateTables={setTables}
          orders={orders}
          onUpdateOrders={setOrders}
        />
      } />

      <Route path="/customer/*" element={
        <>
           <button 
             onClick={() => navigate('/')}
             className="fixed bottom-4 right-4 z-50 bg-black text-white px-4 py-2 rounded-full text-xs opacity-50 hover:opacity-100 shadow-lg"
           >
             Exit Demo
           </button>
           <CustomerApp 
             store={store} 
             menuItems={menuItems} 
             initialTableId={initialTableId}
             orders={orders}
             onPlaceOrder={(newOrder) => setOrders(prev => [newOrder, ...prev])}
           />
        </>
      } />
    </Routes>
  );
}

function LandingPage({ onSelectMerchant, onSelectCustomer }: { onSelectMerchant: () => void, onSelectCustomer: () => void }) {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
         <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand-600 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-4xl w-full text-center">
        <div className="mb-8">
           <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight">
             <span className="text-brand-500">Merchant</span>First
           </h1>
           <p className="text-2xl md:text-3xl text-slate-300 font-medium mb-2">
             我們不是幫你送餐，我們是幫你把訂單拿回來。
           </p>
           <p className="text-slate-400 text-lg">
             不抽 30%，只收系統費。外送要不要，你自己決定。
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {/* Merchant Card */}
          <button 
            onClick={onSelectMerchant}
            className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-brand-500 transition-all duration-300 rounded-2xl p-8 text-left flex flex-col h-full relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Monitor size={120} />
             </div>
             <div className="p-3 bg-brand-500/20 text-brand-500 rounded-lg w-fit mb-4">
                <Monitor size={32} />
             </div>
             <h2 className="text-2xl font-bold text-white mb-2">我是商家老闆</h2>
             <p className="text-slate-400 mb-6 flex-1">
               進入後台，查看如何透過自營系統省下 30% 抽成，並管理您的即時訂單。
             </p>
             <div className="flex items-center text-brand-400 font-bold group-hover:translate-x-2 transition-transform">
               進入商家後台 Demo <ArrowRight className="ml-2" size={20} />
             </div>
          </button>

          {/* Customer Card */}
          <button 
            onClick={onSelectCustomer}
            className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 transition-all duration-300 rounded-2xl p-8 text-left flex flex-col h-full relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Smartphone size={120} />
             </div>
             <div className="p-3 bg-blue-500/20 text-blue-500 rounded-lg w-fit mb-4">
                <Smartphone size={32} />
             </div>
             <h2 className="text-2xl font-bold text-white mb-2">我是消費者</h2>
             <p className="text-slate-400 mb-6 flex-1">
               模擬掃描 QR Code 後的點餐體驗。簡單、快速，不需要下載任何 App。
             </p>
             <div className="flex items-center text-blue-400 font-bold group-hover:translate-x-2 transition-transform">
               體驗點餐流程 <ArrowRight className="ml-2" size={20} />
             </div>
          </button>
        </div>
        
        <div className="mt-12 text-slate-500 text-sm">
           MVP Demo Version 1.0.0
        </div>
      </div>
    </div>
  );
}

export default App;
