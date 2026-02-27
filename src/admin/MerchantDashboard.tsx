import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  UtensilsCrossed, 
  Settings, 
  Bell, 
  TrendingUp,
  DollarSign,
  Bike,
  CheckCircle,
  Clock,
  XCircle,
  LogOut,
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  Grid,
  QrCode,
  Download,
  Calculator,
  Receipt,
  ScanLine,
  BarChart2,
  Users,
  Shield,
  History,
  Activity
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { MOCK_ORDERS, MOCK_STORE, MOCK_ROLES, MOCK_USERS, MOCK_LOGS } from '../shared/constants';
import { Order, OrderStatus, Product, Table, StoreProfile, AdminRole, AdminUser, OperationLog, Permission } from '../shared/types';

// Profit Analysis Data (The "Killer" Feature)
const PROFIT_DATA = [
  { name: '10月', platformProfit: 25000, yourProfit: 65000 },
  { name: '11月', platformProfit: 28000, yourProfit: 72000 },
  { name: '12月', platformProfit: 32000, yourProfit: 88000 },
];

const COMPARISON_DATA = [
  { name: 'Foodpanda (35%)', value: 3500, fill: '#ef4444' }, // Red for danger/loss
  { name: '本系統 (3%)', value: 300, fill: '#22c55e' }, // Green for savings
];

interface DashboardProps {
  onLogout: () => void;
  store: StoreProfile;
  onUpdateStore: (store: StoreProfile) => void;
  menuItems: Product[];
  onUpdateMenu: (items: Product[]) => void;
  tables: Table[];
  onUpdateTables: (tables: Table[]) => void;
  orders: Order[];
  onUpdateOrders: (orders: Order[]) => void;
}

export const MerchantDashboard: React.FC<DashboardProps> = ({ onLogout, store, onUpdateStore, menuItems, onUpdateMenu, tables, onUpdateTables, orders, onUpdateOrders }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'menu' | 'tables' | 'checkout' | 'settings' | 'reports' | 'roles'>('dashboard');
  const [orderFilter, setOrderFilter] = useState<'all' | 'dine-in' | 'takeaway'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [selectedCheckoutOrder, setSelectedCheckoutOrder] = useState<Order | null>(null);
  const [carrierId, setCarrierId] = useState('');
  
  // Role Management State
  const [roleViewTab, setRoleViewTab] = useState<'users' | 'roles' | 'logs'>('users');
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(MOCK_USERS);
  const [adminRoles, setAdminRoles] = useState<AdminRole[]>(MOCK_ROLES);
  const [operationLogs, setOperationLogs] = useState<OperationLog[]>(MOCK_LOGS);

  // Modals state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);

  const filteredOrders = orders.filter(o => {
    if (orderFilter === 'all') return true;
    if (orderFilter === 'dine-in') return o.method === 'dine-in';
    if (orderFilter === 'takeaway') return o.method === 'pickup' || o.method === 'delivery';
    return true;
  });

  const pendingOrders = filteredOrders.filter(o => o.status === 'pending');
  const activeOrders = filteredOrders.filter(o => o.status === 'preparing' || o.status === 'ready');

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    onUpdateOrders(orders.map(o => 
      o.id === orderId ? { ...o, status } : o
    ));
  };

  // --- Menu Logic ---
  const handleSaveProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newProduct: Product = {
      id: editingProduct?.id || Date.now().toString(),
      name: formData.get('name') as string,
      price: Number(formData.get('price')),
      deliveryPrice: Number(formData.get('deliveryPrice')),
      description: formData.get('description') as string,
      imageUrl: formData.get('imageUrl') as string || 'https://picsum.photos/200/200',
      category: formData.get('category') as string,
      isAvailable: formData.get('isAvailable') === 'on',
    };

    if (editingProduct) {
      onUpdateMenu(menuItems.map(item => item.id === editingProduct.id ? newProduct : item));
    } else {
      onUpdateMenu([...menuItems, newProduct]);
    }
    setIsEditing(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('確定要刪除此商品嗎？')) {
      onUpdateMenu(menuItems.filter(item => item.id !== id));
    }
  };

  // --- Table Logic ---
  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    const newTable: Table = {
      id: `t${Date.now()}`,
      name: newTableName,
      qrCodeUrl: '' // Will be generated on render
    };
    onUpdateTables([...tables, newTable]);
    setNewTableName('');
  };

  const handleDeleteTable = (id: string) => {
    if (confirm('確定要刪除此桌號嗎？')) {
      onUpdateTables(tables.filter(t => t.id !== id));
    }
  };

  const downloadQrCode = (tableId: string, tableName: string) => {
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(`${window.location.origin}?table=${tableId}`)}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = `QRCode-${tableName}.png`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Components ---

  const Sidebar = () => (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 z-50">
      {/* ... (Header remains same) */}
      <div className="p-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span className="text-brand-500">Merchant</span>First
        </h1>
        <p className="text-xs text-slate-400 mt-1">自營訂單管理系統</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <LayoutDashboard size={20} />
          <span>營運總覽</span>
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'orders' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <ShoppingBag size={20} />
          <div className="flex justify-between w-full">
            <span>訂單管理</span>
            {pendingOrders.length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingOrders.length}</span>
            )}
          </div>
        </button>
        <button 
          onClick={() => setActiveTab('menu')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'menu' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <UtensilsCrossed size={20} />
          <span>菜單管理</span>
        </button>
        <button 
          onClick={() => setActiveTab('tables')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'tables' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Grid size={20} />
          <span>桌號管理</span>
        </button>
        <button 
          onClick={() => setActiveTab('checkout')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'checkout' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Calculator size={20} />
          <span>結帳系統</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'settings' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Settings size={20} />
          <span>設定</span>
        </button>
        <button 
          onClick={() => setActiveTab('reports')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'reports' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <BarChart2 size={20} />
          <span>營業報表</span>
        </button>
        <button 
          onClick={() => setActiveTab('roles')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'roles' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Shield size={20} />
          <span>權限管理</span>
        </button>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          <span>登出演示</span>
        </button>
      </div>
    </div>
  );

  const OrderCard = ({ order, onUpdateStatus }: { order: Order; onUpdateStatus: (id: string, status: OrderStatus) => void }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-start mb-3">
        <div>
          <span className="font-mono text-xs text-slate-400">#{order.id}</span>
          <h4 className="font-bold text-slate-900">{order.customerName}</h4>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          order.method === 'dine-in' ? 'bg-purple-100 text-purple-700' :
          order.method === 'delivery' ? 'bg-blue-100 text-blue-700' :
          'bg-orange-100 text-orange-700'
        }`}>
          {order.method === 'dine-in' ? `內用 ${order.tableId ? `(${tables.find(t => t.id === order.tableId)?.name || order.tableId})` : ''}` : 
           order.method === 'delivery' ? '外送' : '自取'}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between text-sm">
            <span className="text-slate-600">{item.quantity}x {item.name}</span>
            <span className="font-medium">NT${item.price * item.quantity}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-slate-50">
        <span className="font-bold text-lg">NT${order.total}</span>
        <div className="flex gap-2">
          {order.status === 'pending' && (
            <>
              <button 
                onClick={() => onUpdateStatus(order.id, 'cancelled')}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <XCircle size={20} />
              </button>
              <button 
                onClick={() => onUpdateStatus(order.id, 'preparing')}
                className="px-4 py-2 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700"
              >
                接單
              </button>
            </>
          )}
          {order.status === 'preparing' && (
            <button 
              onClick={() => onUpdateStatus(order.id, 'ready')}
              className="px-4 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 flex items-center gap-2"
            >
              <Clock size={16} /> 製作完成
            </button>
          )}
          {order.status === 'ready' && (
            <button 
              onClick={() => onUpdateStatus(order.id, 'completed')}
              className="px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 flex items-center gap-2"
            >
              <CheckCircle size={16} /> 完成訂單
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-slate-500 font-medium mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        </div>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={24} />
        </div>
      </div>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );

  const DashboardView = () => (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">早安，{store.name}</h2>
        <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          系統連線正常
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="今日營收" 
          value="NT$ 8,450" 
          sub="比上週同期 +12%" 
          icon={DollarSign} 
          color="bg-brand-100 text-brand-600"
        />
        <StatCard 
          title="待處理訂單" 
          value={pendingOrders.length.toString()} 
          sub="請盡快接單" 
          icon={Bell} 
          color="bg-red-100 text-red-600"
        />
        <StatCard 
          title="本月省下佣金" 
          value="NT$ 15,200" 
          sub="相較於 30% 平台抽成" 
          icon={TrendingUp} 
          color="bg-green-100 text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-lg mb-6">利潤分析：傳統平台 vs 自營系統</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={PROFIT_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                 <XAxis dataKey="name" />
                 <YAxis />
                 <Tooltip />
                 <Legend />
                 <Bar dataKey="platformProfit" name="傳統平台實拿" fill="#94a3b8" />
                 <Bar dataKey="yourProfit" name="使用本系統實拿" fill="#ea580c" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
          </div>
          <p className="mt-4 text-sm text-slate-500 text-center">
            * 透過自營系統，您的淨利率提升了 <span className="font-bold text-brand-600">28%</span>
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="font-bold text-lg mb-4">每 $10,000 營收成本比較</h3>
          <div className="flex-1 flex flex-col justify-center space-y-6">
             <div>
                <div className="flex justify-between mb-2 text-sm font-bold text-slate-700">
                   <span>外送平台抽成 (35%)</span>
                   <span>$3,500</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-4">
                  <div className="bg-red-500 h-4 rounded-full" style={{ width: '35%' }}></div>
                </div>
             </div>
             <div>
                <div className="flex justify-between mb-2 text-sm font-bold text-slate-700">
                   <span>本系統費用 (3%)</span>
                   <span>$300</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-4">
                  <div className="bg-green-500 h-4 rounded-full" style={{ width: '3%' }}></div>
                </div>
             </div>
             <div className="bg-brand-50 p-4 rounded-lg mt-4">
                <p className="text-center font-bold text-brand-700">您每做一萬元生意，就多賺 $3,200</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  const OrdersView = () => (
    <div className="p-8 h-screen overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-900">訂單管理</h2>
        
        <div className="bg-slate-100 p-1 rounded-lg flex text-sm font-medium w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setOrderFilter('all')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              orderFilter === 'all' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setOrderFilter('dine-in')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              orderFilter === 'dine-in' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            內用
          </button>
          <button
            onClick={() => setOrderFilter('takeaway')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              orderFilter === 'takeaway' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            外帶/自取
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 pb-4">
        {/* Pending Column */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <h3 className="font-bold text-slate-700">新訂單 ({pendingOrders.length})</h3>
          </div>
          <div className="space-y-4">
            {pendingOrders.map(order => <OrderCard key={order.id} order={order} onUpdateStatus={updateOrderStatus} />)}
            {pendingOrders.length === 0 && (
              <div className="h-32 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-400">
                暫無新訂單
              </div>
            )}
          </div>
        </div>

        {/* Processing Column */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <h3 className="font-bold text-slate-700">進行中 ({activeOrders.length})</h3>
          </div>
          <div className="space-y-4">
            {activeOrders.map(order => <OrderCard key={order.id} order={order} onUpdateStatus={updateOrderStatus} />)}
            {activeOrders.length === 0 && (
               <div className="h-32 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-400">
                 無進行中訂單
               </div>
            )}
          </div>
        </div>

        {/* History Preview */}
        <div className="flex flex-col">
           <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <h3 className="font-bold text-slate-700">今日已完成</h3>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <table className="w-full text-sm text-left">
               <thead className="bg-slate-50 text-slate-500">
                 <tr>
                   <th className="p-3">編號</th>
                   <th className="p-3">時間</th>
                   <th className="p-3">金額</th>
                   <th className="p-3">狀態</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-mono">#1000</td>
                    <td className="p-3">10:30</td>
                    <td className="p-3 font-bold">$150</td>
                    <td className="p-3"><span className="text-green-600 flex items-center gap-1"><CheckCircle size={14}/> 完成</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-mono">#0999</td>
                    <td className="p-3">10:15</td>
                    <td className="p-3 font-bold">$320</td>
                    <td className="p-3"><span className="text-green-600 flex items-center gap-1"><CheckCircle size={14}/> 完成</span></td>
                  </tr>
               </tbody>
             </table>
             <div className="p-3 text-center border-t border-slate-100">
               <button className="text-brand-600 text-sm font-bold flex items-center justify-center gap-1 hover:underline">
                 查看全部歷史 <ChevronRight size={14} />
               </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  const MenuView = () => (
    <div className="p-8 h-screen overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">菜單管理</h2>
        <button 
          onClick={() => {
            setEditingProduct(null);
            setIsEditing(true);
          }}
          className="bg-brand-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-brand-700"
        >
          <Plus size={20} /> 新增商品
        </button>
      </div>

      {isEditing ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl mx-auto">
          <h3 className="font-bold text-lg mb-6">{editingProduct ? '編輯商品' : '新增商品'}</h3>
          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">商品名稱</label>
                <input required name="name" defaultValue={editingProduct?.name} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">分類</label>
                <input required name="category" defaultValue={editingProduct?.category} className="w-full p-2 border rounded-lg" placeholder="例如：主食、小菜" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">店內價格</label>
                <input required type="number" name="price" defaultValue={editingProduct?.price} className="w-full p-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">外送價格 (選填)</label>
                <input type="number" name="deliveryPrice" defaultValue={editingProduct?.deliveryPrice} className="w-full p-2 border rounded-lg" placeholder="若不同於店內價" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">商品描述</label>
              <textarea name="description" defaultValue={editingProduct?.description} className="w-full p-2 border rounded-lg h-24" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">圖片連結</label>
              <input name="imageUrl" defaultValue={editingProduct?.imageUrl} className="w-full p-2 border rounded-lg" placeholder="https://..." />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isAvailable" defaultChecked={editingProduct?.isAvailable ?? true} className="w-4 h-4 accent-brand-600" />
              <label className="text-sm font-medium text-slate-700">上架中</label>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
              >
                取消
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700"
              >
                儲存
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {menuItems.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
              <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-slate-100" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900">{item.name}</h3>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{item.category}</span>
                  {!item.isAvailable && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">已下架</span>}
                </div>
                <p className="text-sm text-slate-500 line-clamp-1">{item.description}</p>
                <div className="text-sm font-medium mt-1">
                  NT${item.price} {item.deliveryPrice && <span className="text-slate-400 text-xs">(外送 NT${item.deliveryPrice})</span>}
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditingProduct(item);
                    setIsEditing(true);
                  }}
                  className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                >
                  <Edit size={20} />
                </button>
                <button 
                  onClick={() => handleDeleteProduct(item.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
  
  const TablesView = () => (
    <div className="p-8 h-screen overflow-y-auto">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">桌號管理</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h3 className="font-bold text-lg mb-4">新增桌號</h3>
        <form onSubmit={handleAddTable} className="flex gap-4">
          <input 
            type="text" 
            value={newTableName}
            onChange={(e) => setNewTableName(e.target.value)}
            placeholder="例如：10號桌、VIP包廂" 
            className="flex-1 p-2 border rounded-lg"
          />
          <button type="submit" className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700">
            新增
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tables.map(table => {
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.origin}?table=${table.id}`)}`;
          return (
            <div key={table.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
              <h3 className="font-bold text-xl mb-4">{table.name}</h3>
              <div className="bg-white p-2 border rounded-lg mb-4">
                <img src={qrUrl} alt={`QR Code for ${table.name}`} className="w-40 h-40" />
              </div>
              <div className="flex gap-2 w-full">
                <button 
                  onClick={() => downloadQrCode(table.id, table.name)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 flex items-center justify-center gap-2 text-sm"
                >
                  <Download size={16} /> 下載 QR
                </button>
                <button 
                  onClick={() => handleDeleteTable(table.id)}
                  className="py-2 px-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-3 break-all">
                {window.location.origin}?table={table.id}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );

  const SettingsView = () => (
    <div className="p-8 h-screen overflow-y-auto">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">商店設定</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl mb-6">
        <h3 className="font-bold text-lg mb-4">外送服務設定</h3>
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <p className="font-bold text-slate-900">開放外送</p>
            <p className="text-sm text-slate-500">開啟後，消費者可於點餐頁面選擇外送服務</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={store.isDeliveryEnabled}
              onChange={(e) => onUpdateStore({ ...store, isDeliveryEnabled: e.target.checked })}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
          </label>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Receipt size={20} /> 電子發票設定</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg mb-4">
            <div>
              <p className="font-bold text-slate-900">啟用電子發票</p>
              <p className="text-sm text-slate-500">結帳時可開立電子發票並支援手機條碼載具</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={store.invoiceSettings?.enabled || false}
                onChange={(e) => onUpdateStore({ 
                  ...store, 
                  invoiceSettings: { 
                    enabled: e.target.checked, 
                    taxId: store.invoiceSettings?.taxId || '', 
                    companyName: store.invoiceSettings?.companyName || '' 
                  } 
                })}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
            </label>
          </div>

          {store.invoiceSettings?.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">公司抬頭</label>
                <input 
                  type="text" 
                  value={store.invoiceSettings.companyName}
                  onChange={(e) => onUpdateStore({
                    ...store,
                    invoiceSettings: { ...store.invoiceSettings!, companyName: e.target.value }
                  })}
                  className="w-full p-2 border rounded-lg bg-white"
                  placeholder="例如：阿宏餐飲有限公司"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">統一編號</label>
                <input 
                  type="text" 
                  value={store.invoiceSettings.taxId}
                  onChange={(e) => onUpdateStore({
                    ...store,
                    invoiceSettings: { ...store.invoiceSettings!, taxId: e.target.value }
                  })}
                  className="w-full p-2 border rounded-lg bg-white"
                  placeholder="8碼數字"
                  maxLength={8}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl mt-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 10.304c0-4.577-4.705-8.304-10.5-8.304s-10.5 3.727-10.5 8.304c0 4.1 3.735 7.545 8.785 8.196.341.074.805.225.922.517.106.262.069.673.034 1.055 0 0-.124.746-.151.905-.046.262-.213 1.025.918.559 1.13-.464 6.1-3.593 8.317-6.149 1.474-1.636 2.175-3.328 2.175-5.088z" fill="#00C300"/>
          </svg>
          LINE Pay 設定
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <p className="font-bold text-slate-900">啟用 LINE Pay</p>
              <p className="text-sm text-slate-500">開啟後，消費者可使用 LINE Pay 進行行動支付</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={store.linePaySettings?.enabled || false}
                onChange={(e) => onUpdateStore({ 
                  ...store, 
                  linePaySettings: { 
                    enabled: e.target.checked, 
                    channelId: store.linePaySettings?.channelId || '', 
                    channelSecret: store.linePaySettings?.channelSecret || '' 
                  } 
                })}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00C300]"></div>
            </label>
          </div>

          {store.linePaySettings?.enabled && (
            <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Channel ID</label>
                <input 
                  type="text" 
                  value={store.linePaySettings.channelId}
                  onChange={(e) => onUpdateStore({
                    ...store,
                    linePaySettings: { ...store.linePaySettings!, channelId: e.target.value }
                  })}
                  className="w-full p-2 border rounded-lg bg-white"
                  placeholder="請輸入 LINE Pay Channel ID"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Channel Secret</label>
                <input 
                  type="password" 
                  value={store.linePaySettings.channelSecret}
                  onChange={(e) => onUpdateStore({
                    ...store,
                    linePaySettings: { ...store.linePaySettings!, channelSecret: e.target.value }
                  })}
                  className="w-full p-2 border rounded-lg bg-white"
                  placeholder="請輸入 LINE Pay Channel Secret"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const CheckoutView = () => {
    const unpaidOrders = orders.filter(o => o.paymentStatus !== 'paid' && o.status !== 'cancelled');
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
      if (isScanning) {
        scannerRef.current = new Html5QrcodeScanner(
          "reader",
          { fps: 10, qrbox: {width: 250, height: 100} },
          /* verbose= */ false
        );
        scannerRef.current.render(
          (decodedText) => {
            setCarrierId(decodedText);
            setIsScanning(false);
            if (scannerRef.current) {
              scannerRef.current.clear();
            }
          },
          (error) => {
            // Ignore scan errors as they happen constantly when no code is in view
          }
        );
      } else {
        if (scannerRef.current) {
          scannerRef.current.clear();
        }
      }

      return () => {
        if (scannerRef.current) {
          scannerRef.current.clear();
        }
      };
    }, [isScanning]);

    const handleCheckout = () => {
      if (!selectedCheckoutOrder) return;
      
      const invoiceNumber = store.invoiceSettings?.enabled ? `AB${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}` : undefined;
      
      onUpdateOrders(orders.map(o => 
        o.id === selectedCheckoutOrder.id 
          ? { ...o, paymentStatus: 'paid', carrierId: carrierId || undefined, invoiceNumber } 
          : o
      ));
      
      alert(`結帳成功！\n總金額：NT$${selectedCheckoutOrder.total}${invoiceNumber ? `\n發票號碼：${invoiceNumber}` : ''}${carrierId ? `\n載具條碼：${carrierId}` : ''}`);
      setSelectedCheckoutOrder(null);
      setCarrierId('');
    };

    return (
      <div className="p-8 h-screen overflow-y-auto flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">結帳系統</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-700">待結帳訂單 ({unpaidOrders.length})</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {unpaidOrders.map(order => (
                <div 
                  key={order.id} 
                  onClick={() => setSelectedCheckoutOrder(order)}
                  className={`p-4 cursor-pointer transition-colors ${selectedCheckoutOrder?.id === order.id ? 'bg-brand-50 border-l-4 border-brand-500' : 'hover:bg-slate-50 border-l-4 border-transparent'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-slate-500">#{order.id}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        order.method === 'dine-in' ? 'bg-purple-100 text-purple-700' :
                        order.method === 'delivery' ? 'bg-blue-100 text-blue-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {order.method === 'dine-in' ? `內用 ${order.tableId ? `(${tables.find(t => t.id === order.tableId)?.name || order.tableId})` : ''}` : 
                         order.method === 'delivery' ? '外送' : '自取'}
                      </span>
                    </div>
                    <span className="font-bold text-lg">NT${order.total}</span>
                  </div>
                  <div className="text-sm text-slate-600 truncate">
                    {order.items.map(i => `${i.name}x${i.quantity}`).join(', ')}
                  </div>
                </div>
              ))}
              {unpaidOrders.length === 0 && (
                <div className="p-8 text-center text-slate-400">
                  目前沒有待結帳的訂單
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Checkout Panel */}
        <div className="w-full lg:w-96">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 sticky top-8">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-xl text-slate-900">結帳明細</h3>
            </div>
            
            {selectedCheckoutOrder ? (
              <div className="p-6 flex flex-col h-[calc(100vh-200px)]">
                <div className="flex-1 overflow-y-auto">
                  <div className="mb-6">
                    <p className="text-sm text-slate-500 mb-1">訂單編號</p>
                    <p className="font-mono font-bold text-lg">#{selectedCheckoutOrder.id}</p>
                    <p className="text-sm text-slate-600 mt-1">{selectedCheckoutOrder.customerName}</p>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    {selectedCheckoutOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{item.name} <span className="text-slate-400">x{item.quantity}</span></span>
                        <span className="font-medium">NT${item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-slate-100 pt-4 mb-6">
                    <div className="flex justify-between text-sm mb-2 text-slate-500">
                      <span>小計</span>
                      <span>NT${selectedCheckoutOrder.subtotal}</span>
                    </div>
                    {selectedCheckoutOrder.deliveryFee > 0 && (
                      <div className="flex justify-between text-sm mb-2 text-slate-500">
                        <span>外送費</span>
                        <span>NT${selectedCheckoutOrder.deliveryFee}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xl font-bold text-slate-900 mt-4">
                      <span>應收總計</span>
                      <span className="text-brand-600">NT${selectedCheckoutOrder.total}</span>
                    </div>
                  </div>

                  {store.invoiceSettings?.enabled && (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Receipt size={16} /> 手機條碼載具 (選填)
                        </label>
                        <button 
                          onClick={() => setIsScanning(!isScanning)}
                          className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors ${isScanning ? 'bg-red-100 text-red-600' : 'bg-brand-100 text-brand-600 hover:bg-brand-200'}`}
                        >
                          {isScanning ? <><XCircle size={14} /> 取消掃描</> : <><ScanLine size={14} /> 掃描條碼</>}
                        </button>
                      </div>
                      
                      {isScanning && (
                        <div className="mb-3 rounded-lg overflow-hidden border-2 border-brand-500">
                          <div id="reader" width="100%"></div>
                        </div>
                      )}

                      <input 
                        type="text" 
                        value={carrierId}
                        onChange={(e) => setCarrierId(e.target.value.toUpperCase())}
                        placeholder="/ 開頭共 8 碼" 
                        className="w-full p-3 border rounded-lg bg-white font-mono uppercase"
                        maxLength={8}
                      />
                      <p className="text-xs text-slate-500 mt-2">結帳後將自動開立電子發票</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-auto">
                  <button 
                    onClick={handleCheckout}
                    className="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Calculator size={24} />
                    確認結帳 NT${selectedCheckoutOrder.total}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center h-64">
                <Calculator size={48} className="mb-4 opacity-20" />
                <p>請從左側選擇要結帳的訂單</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ReportsView = () => {
    const totalRevenue = orders.reduce((sum, o) => o.status === 'completed' ? sum + o.total : sum, 0);
    const completedOrders = orders.filter(o => o.status === 'completed');
    const orderCount = completedOrders.length;
    const aov = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;
    
    // Top products
    const productSales: Record<string, {name: string, count: number, revenue: number}> = {};
    completedOrders.forEach(o => {
      o.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = { name: item.name, count: 0, revenue: 0 };
        }
        productSales[item.productId].count += item.quantity;
        productSales[item.productId].revenue += item.quantity * item.price;
      });
    });
    
    const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    const pieData = topProducts.map(p => ({ name: p.name, value: p.revenue }));
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
      <div className="p-8 h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">營業報表</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatCard title="總營業額" value={`NT$ ${totalRevenue.toLocaleString()}`} icon={DollarSign} color="bg-green-100 text-green-600" />
          <StatCard title="總訂單數" value={orderCount.toString()} icon={ShoppingBag} color="bg-blue-100 text-blue-600" />
          <StatCard title="平均客單價" value={`NT$ ${aov.toLocaleString()}`} icon={TrendingUp} color="bg-purple-100 text-purple-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4">熱銷商品排行 (營收)</h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                   <XAxis type="number" />
                   <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                   <Tooltip />
                   <Bar dataKey="revenue" name="營收" fill="#ea580c" radius={[0, 4, 4, 0]} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4">營收分佈佔比</h3>
            <div className="h-64 flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const RoleManagementView = () => {
    const handleSaveUser = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const newUser: AdminUser = {
        id: editingUser?.id || `u${Date.now()}`,
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        roleId: formData.get('roleId') as string,
        isActive: formData.get('isActive') === 'on'
      };

      if (editingUser) {
        setAdminUsers(adminUsers.map(u => u.id === editingUser.id ? newUser : u));
      } else {
        setAdminUsers([...adminUsers, newUser]);
      }
      setIsUserModalOpen(false);
      setEditingUser(null);
    };

    const handleSaveRole = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const permissions: Permission[] = [];
      const allPermissions: Permission[] = ['view_dashboard', 'manage_orders', 'manage_menu', 'manage_tables', 'manage_settings', 'view_reports', 'manage_roles'];
      
      allPermissions.forEach(p => {
        if (formData.get(p) === 'on') {
          permissions.push(p);
        }
      });

      const newRole: AdminRole = {
        id: editingRole?.id || `r${Date.now()}`,
        name: formData.get('name') as string,
        permissions
      };

      if (editingRole) {
        setAdminRoles(adminRoles.map(r => r.id === editingRole.id ? newRole : r));
      } else {
        setAdminRoles([...adminRoles, newRole]);
      }
      setIsRoleModalOpen(false);
      setEditingRole(null);
    };

    return (
      <div className="p-8 h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">權限管理</h2>

        <div className="bg-slate-100 p-1 rounded-lg flex text-sm font-medium w-full sm:w-auto overflow-x-auto mb-6 inline-flex">
          <button
            onClick={() => setRoleViewTab('users')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              roleViewTab === 'users' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2"><Users size={16} /> 使用者管理</div>
          </button>
          <button
            onClick={() => setRoleViewTab('roles')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              roleViewTab === 'roles' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2"><Shield size={16} /> 角色與權限</div>
          </button>
          <button
            onClick={() => setRoleViewTab('logs')}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              roleViewTab === 'logs' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2"><Activity size={16} /> 操作紀錄</div>
          </button>
        </div>

        {roleViewTab === 'users' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="font-bold text-slate-700">後台使用者</h3>
               <button 
                 onClick={() => { setEditingUser(null); setIsUserModalOpen(true); }}
                 className="bg-brand-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 hover:bg-brand-700"
               >
                 <Plus size={16} /> 新增使用者
               </button>
             </div>
             <table className="w-full text-sm text-left">
               <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                 <tr>
                   <th className="p-4 font-medium">名稱</th>
                   <th className="p-4 font-medium">Email</th>
                   <th className="p-4 font-medium">角色</th>
                   <th className="p-4 font-medium">狀態</th>
                   <th className="p-4 font-medium">操作</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {adminUsers.map(user => {
                   const role = adminRoles.find(r => r.id === user.roleId);
                   return (
                     <tr key={user.id} className="hover:bg-slate-50">
                       <td className="p-4 font-medium text-slate-900">{user.name}</td>
                       <td className="p-4 text-slate-500">{user.email}</td>
                       <td className="p-4">
                         <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold">{role?.name}</span>
                       </td>
                       <td className="p-4">
                         {user.isActive ? 
                           <span className="text-green-600 flex items-center gap-1 text-xs font-bold"><CheckCircle size={14}/> 啟用</span> : 
                           <span className="text-red-500 flex items-center gap-1 text-xs font-bold"><XCircle size={14}/> 停用</span>
                         }
                       </td>
                       <td className="p-4">
                         <button 
                           onClick={() => { setEditingUser(user); setIsUserModalOpen(true); }}
                           className="text-brand-600 hover:text-brand-800 font-medium text-sm"
                         >
                           編輯
                         </button>
                       </td>
                     </tr>
                   )
                 })}
               </tbody>
             </table>
          </div>
        )}

        {roleViewTab === 'roles' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminRoles.map(role => (
              <div key={role.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{role.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{adminUsers.filter(u => u.roleId === role.id).length} 位使用者</p>
                  </div>
                  <button 
                    onClick={() => { setEditingRole(role); setIsRoleModalOpen(true); }}
                    className="text-brand-600 hover:text-brand-800"
                  >
                    <Edit size={18} />
                  </button>
                </div>
                <div className="space-y-2">
                  {role.permissions.map(p => (
                    <div key={p} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle size={14} className="text-green-500" />
                      {p === 'view_dashboard' && '查看營運總覽'}
                      {p === 'manage_orders' && '管理訂單'}
                      {p === 'manage_menu' && '管理菜單'}
                      {p === 'manage_tables' && '管理桌號'}
                      {p === 'manage_settings' && '商店設定'}
                      {p === 'view_reports' && '查看營業報表'}
                      {p === 'manage_roles' && '權限管理'}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div 
              onClick={() => { setEditingRole(null); setIsRoleModalOpen(true); }}
              className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center p-6 cursor-pointer hover:bg-slate-100 transition-colors"
            >
              <div className="text-slate-500 flex flex-col items-center gap-2">
                <Plus size={24} />
                <span className="font-bold">新增角色</span>
              </div>
            </div>
          </div>
        )}

        {roleViewTab === 'logs' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <table className="w-full text-sm text-left">
               <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                 <tr>
                   <th className="p-4 font-medium">時間</th>
                   <th className="p-4 font-medium">操作人員</th>
                   <th className="p-4 font-medium">動作</th>
                   <th className="p-4 font-medium">目標</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {operationLogs.map(log => (
                   <tr key={log.id} className="hover:bg-slate-50">
                     <td className="p-4 text-slate-500 whitespace-nowrap">
                       {new Date(log.timestamp).toLocaleString('zh-TW', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                     </td>
                     <td className="p-4 font-medium text-slate-900">
                       <div className="flex items-center gap-2">
                         <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">
                           {log.userName.charAt(0)}
                         </div>
                         {log.userName}
                       </div>
                     </td>
                     <td className="p-4 text-slate-600">{log.action}</td>
                     <td className="p-4">
                       <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-mono">{log.target}</span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        )}

        {/* User Modal */}
        {isUserModalOpen && (
          <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg">{editingUser ? '編輯使用者' : '新增使用者'}</h3>
                <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={20} />
                </button>
              </div>
              <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">名稱</label>
                  <input required name="name" defaultValue={editingUser?.name} className="w-full p-2 border rounded-lg" placeholder="使用者名稱" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input required type="email" name="email" defaultValue={editingUser?.email} className="w-full p-2 border rounded-lg" placeholder="user@merchant.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色</label>
                  <select name="roleId" defaultValue={editingUser?.roleId || adminRoles[0]?.id} className="w-full p-2 border rounded-lg bg-white">
                    {adminRoles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <input type="checkbox" name="isActive" defaultChecked={editingUser?.isActive ?? true} className="w-4 h-4 accent-brand-600" />
                  <label className="text-sm font-medium text-slate-700">帳號啟用</label>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">取消</button>
                  <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg font-bold hover:bg-brand-700">儲存</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Role Modal */}
        {isRoleModalOpen && (
          <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg">{editingRole ? '編輯角色' : '新增角色'}</h3>
                <button onClick={() => setIsRoleModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={20} />
                </button>
              </div>
              <form onSubmit={handleSaveRole} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色名稱</label>
                  <input required name="name" defaultValue={editingRole?.name} className="w-full p-2 border rounded-lg" placeholder="例如：計時人員" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">權限設定</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'view_dashboard', label: '查看營運總覽' },
                      { id: 'manage_orders', label: '管理訂單' },
                      { id: 'manage_menu', label: '管理菜單' },
                      { id: 'manage_tables', label: '管理桌號' },
                      { id: 'manage_settings', label: '商店設定' },
                      { id: 'view_reports', label: '查看營業報表' },
                      { id: 'manage_roles', label: '權限管理' },
                    ].map(perm => (
                      <label key={perm.id} className="flex items-center gap-2 p-2 border rounded-lg cursor-pointer hover:bg-slate-50">
                        <input 
                          type="checkbox" 
                          name={perm.id} 
                          defaultChecked={editingRole?.permissions.includes(perm.id as Permission) || false} 
                          className="w-4 h-4 accent-brand-600" 
                        />
                        <span className="text-sm font-medium text-slate-700">{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                  <button type="button" onClick={() => setIsRoleModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">取消</button>
                  <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg font-bold hover:bg-brand-700">儲存</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="ml-64 flex-1 min-w-0">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'orders' && <OrdersView />}
        {activeTab === 'menu' && <MenuView />}
        {activeTab === 'tables' && <TablesView />}
        {activeTab === 'checkout' && <CheckoutView />}
        {activeTab === 'settings' && <SettingsView />}
        {activeTab === 'reports' && <ReportsView />}
        {activeTab === 'roles' && <RoleManagementView />}
      </div>
    </div>
  );
};