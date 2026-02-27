import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, MapPin, Clock, Truck, Store, Minus, Plus, CreditCard, ChevronRight, Utensils, Bell, CheckCircle, FileText } from 'lucide-react';
import { Product, OrderItem, DeliveryMethod, StoreProfile, Order } from '../shared/types';
import { MOCK_TABLES } from '../shared/constants';

interface CustomerAppProps {
  store: StoreProfile;
  menuItems: Product[];
  initialTableId?: string;
  orders: Order[];
  onPlaceOrder: (order: Order) => void;
}

export const CustomerApp: React.FC<CustomerAppProps> = ({ store, menuItems, initialTableId, orders, onPlaceOrder }) => {
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(initialTableId ? 'dine-in' : 'pickup');
  const [tableNumber, setTableNumber] = useState(initialTableId || '');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [view, setView] = useState<'menu' | 'checkout' | 'tracking' | 'history'>('menu');
  const [trackingOrderId, setTrackingOrderId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'linepay'>(store.linePaySettings?.enabled ? 'linepay' : 'cash');

  const isTableLocked = !!initialTableId;

  // Ensure delivery method is valid based on store settings
  useEffect(() => {
    if (!isTableLocked && !store.isDeliveryEnabled && deliveryMethod === 'delivery') {
      setDeliveryMethod('pickup');
    }
  }, [store.isDeliveryEnabled, deliveryMethod, isTableLocked]);

  // Filter menu by category
  const categories = useMemo(() => Array.from(new Set(menuItems.map(p => p.category))), [menuItems]);
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      const price = deliveryMethod === 'delivery' && product.deliveryPrice ? product.deliveryPrice : product.price;

      if (existing) {
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1, price } 
            : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, quantity: 1, price }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing && existing.quantity > 1) {
        return prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity: item.quantity - 1 } 
            : item
        );
      }
      return prev.filter(item => item.productId !== productId);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = deliveryMethod === 'delivery' ? store.deliveryFeeBase : 0;
  const finalTotal = cartTotal + deliveryFee;

  // --- Render Functions ---

  const renderHeader = () => (
    <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{store.name}</h1>
          <div className="flex items-center text-xs text-gray-500 mt-1">
            <MapPin size={12} className="mr-1" />
            <span>{store.address}</span>
          </div>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-bold ${store.isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {store.isOpen ? '營業中' : '休息中'}
        </div>
      </div>

      {/* Show locked table info if applicable */}
      {isTableLocked && (
        <div className="bg-purple-50 border border-purple-100 p-3 rounded-lg flex items-center justify-between text-purple-700 font-bold text-sm mb-2">
          <div className="flex items-center">
            <Utensils size={16} className="mr-2" />
            內用 - {MOCK_TABLES.find(t => t.id === initialTableId)?.name || '指定桌號'}
          </div>
          <button 
            onClick={() => setView('history')}
            className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs hover:bg-purple-200 transition-colors"
          >
            點餐紀錄
          </button>
        </div>
      )}

      {/* Toggle Method (Only show if not locked to a table) */}
      {!isTableLocked && store.isDeliveryEnabled && (
        <div className="bg-gray-100 p-1 rounded-lg flex text-sm font-medium">
          <button
            onClick={() => setDeliveryMethod('pickup')}
            className={`flex-1 py-1.5 rounded-md flex items-center justify-center transition-all ${
              deliveryMethod === 'pickup' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
            }`}
          >
            <Store size={16} className="mr-2" />
            自取
          </button>
          <button
            onClick={() => setDeliveryMethod('delivery')}
            className={`flex-1 py-1.5 rounded-md flex items-center justify-center transition-all ${
              deliveryMethod === 'delivery' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
            }`}
          >
            <Truck size={16} className="mr-2" />
            外送
          </button>
        </div>
      )}

      {!isTableLocked && !store.isDeliveryEnabled && (
        <div className="bg-gray-100 p-3 rounded-lg flex text-sm font-bold text-gray-700 justify-center items-center">
          <Store size={18} className="mr-2" />
          本店目前僅提供自取服務
        </div>
      )}
    </div>
  );

  const renderMenu = () => {
    const tableOrders = orders.filter(o => o.tableId === initialTableId);
    const hasActiveOrders = tableOrders.length > 0;

    return (
      <div className="pb-24">
        {/* Active Orders Summary (if any) */}
        {isTableLocked && hasActiveOrders && (
          <div className="p-4 bg-white border-b border-gray-100">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-900">目前點餐紀錄</h3>
              <button 
                onClick={() => setView('history')}
                className="text-brand-600 text-sm font-bold flex items-center"
              >
                查看全部 <ChevronRight size={16} />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {tableOrders.map(order => (
                <div 
                  key={order.id} 
                  onClick={() => {
                    setTrackingOrderId(order.id);
                    setView('tracking');
                  }}
                  className="min-w-[200px] bg-gray-50 border border-gray-100 rounded-lg p-3 flex-shrink-0 cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-500">#{order.id}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      order.status === 'pending' ? 'bg-red-100 text-red-700' :
                      order.status === 'preparing' ? 'bg-amber-100 text-amber-700' :
                      order.status === 'ready' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {order.status === 'pending' ? '等待接單' :
                       order.status === 'preparing' ? '烹調中' :
                       order.status === 'ready' ? '準備上桌' : '已完成'}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {order.items.map(i => `${i.name}x${i.quantity}`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="flex overflow-x-auto gap-2 p-4 no-scrollbar bg-white border-b border-gray-100 sticky top-[116px] z-10">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                activeCategory === cat ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product List */}
        <div className="p-4 space-y-6">
          {menuItems.filter(p => p.category === activeCategory).map(product => {
              const currentPrice = deliveryMethod === 'delivery' && product.deliveryPrice ? product.deliveryPrice : product.price;
              const inCart = cart.find(i => i.productId === product.id);
              
              return (
                <div key={product.id} className="flex gap-4">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-24 h-24 rounded-lg object-cover bg-gray-200 flex-shrink-0" 
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900">{product.name}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">{product.description}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold text-lg">NT${currentPrice}</span>
                      
                      {inCart ? (
                        <div className="flex items-center gap-3">
                          <button onClick={() => removeFromCart(product.id)} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                            <Minus size={16} />
                          </button>
                          <span className="font-medium w-4 text-center">{inCart.quantity}</span>
                          <button onClick={() => addToCart(product)} className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-white">
                            <Plus size={16} />
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => addToCart(product)}
                          className="bg-brand-50 text-brand-600 px-3 py-1.5 rounded-lg text-sm font-bold"
                        >
                          加入
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
          })}
        </div>
      </div>
    );
  };

  const renderCartButton = () => {
    if (cart.length === 0) return null;
    return (
      <div className="fixed bottom-4 left-4 right-4 z-20">
        <button 
          onClick={() => setView('checkout')}
          className="w-full bg-gray-900 text-white p-4 rounded-xl shadow-xl flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="bg-brand-500 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
              {cart.reduce((a, b) => a + b.quantity, 0)}
            </div>
            <span className="font-bold">NT${cartTotal}</span>
          </div>
          <div className="flex items-center font-bold text-sm">
            去結帳 <ChevronRight size={18} />
          </div>
        </button>
      </div>
    );
  };

  const renderCheckout = () => (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       <div className="bg-white p-4 shadow-sm flex items-center sticky top-0">
          <button onClick={() => setView('menu')} className="mr-4">
            <ChevronRight className="rotate-180" />
          </button>
          <h2 className="font-bold text-lg">結帳確認</h2>
       </div>

       <div className="p-4 space-y-4 flex-1">
          {/* Order Items */}
          <div className="bg-white p-4 rounded-xl shadow-sm">
             <h3 className="font-bold mb-4 border-b pb-2">訂單內容</h3>
             <div className="space-y-3">
               {cart.map(item => (
                 <div key={item.productId} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center text-xs font-bold">
                        x{item.quantity}
                      </div>
                      <span>{item.name}</span>
                    </div>
                    <span>NT${item.price * item.quantity}</span>
                 </div>
               ))}
             </div>
          </div>

          {/* Delivery Info */}
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              {deliveryMethod === 'delivery' ? <Truck size={18} /> : deliveryMethod === 'dine-in' ? <Utensils size={18} /> : <Store size={18} />}
              {deliveryMethod === 'delivery' ? '外送資訊' : deliveryMethod === 'dine-in' ? '內用資訊' : '自取資訊'}
            </h3>
            
            {deliveryMethod === 'delivery' ? (
              <div className="space-y-3">
                 <input type="text" placeholder="輸入地址" className="w-full p-2 border rounded bg-gray-50 text-sm" />
                 <input type="text" placeholder="備註 (選填)" className="w-full p-2 border rounded bg-gray-50 text-sm" />
              </div>
            ) : deliveryMethod === 'dine-in' ? (
               <div className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="請輸入桌號" 
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    disabled={isTableLocked}
                    className={`w-full p-2 border rounded text-sm ${isTableLocked ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-50'}`} 
                  />
                  <div className="bg-blue-50 p-3 rounded text-sm text-blue-800">
                    餐點將直接送至您的座位
                  </div>
               </div>
            ) : (
               <div className="bg-orange-50 p-3 rounded text-sm text-orange-800">
                  請於 15-20 分鐘後至店內取餐
               </div>
            )}
          </div>

          {/* Payment */}
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <CreditCard size={18} /> 付款方式
            </h3>
            <div className="space-y-2">
              {store.linePaySettings?.enabled && (
                <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:border-brand-500 hover:bg-brand-50">
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={paymentMethod === 'linepay'} 
                    onChange={() => setPaymentMethod('linepay')}
                    className="accent-brand-500" 
                  />
                  <span className="font-medium">LINE Pay</span>
                </label>
              )}
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:border-brand-500 hover:bg-brand-50">
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'cash'} 
                  onChange={() => setPaymentMethod('cash')}
                  className="accent-brand-500" 
                />
                <span className="font-medium">現場付款</span>
              </label>
            </div>
          </div>
       </div>

       <div className="bg-white p-4 shadow-top safe-area-bottom">
          <div className="flex justify-between mb-2 text-sm text-gray-500">
            <span>小計</span>
            <span>NT${cartTotal}</span>
          </div>
          {deliveryMethod === 'delivery' && (
             <div className="flex justify-between mb-4 text-sm text-gray-500">
              <span>外送費</span>
              <span>NT${deliveryFee}</span>
            </div>
          )}
          <div className="flex justify-between mb-4 text-xl font-bold">
            <span>總計</span>
            <span>NT${finalTotal}</span>
          </div>
          <button 
            onClick={() => {
              const orderId = `ORD-${Math.floor(Math.random() * 10000)}`;
              const newOrder: Order = {
                id: orderId,
                customerName: isTableLocked ? `內用顧客 (${tableNumber})` : '外帶顧客',
                customerPhone: '',
                items: cart,
                subtotal: cartTotal,
                deliveryFee: deliveryFee,
                total: finalTotal,
                status: 'pending',
                method: deliveryMethod,
                timestamp: Date.now(),
                tableId: isTableLocked ? initialTableId : undefined,
                paymentMethod: paymentMethod,
                paymentStatus: 'unpaid'
              };
              onPlaceOrder(newOrder);
              setTrackingOrderId(orderId);
              setCart([]);
              setView('tracking');
            }}
            className="w-full bg-brand-600 text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-brand-700 active:scale-[0.98] transition-all"
          >
            確認下單
          </button>
       </div>
    </div>
  );

  const renderTracking = () => {
    const order = orders.find(o => o.id === trackingOrderId);
    if (!order) return null;

    const steps = [
      { id: 'pending', label: '訂單已送出', icon: FileText },
      { id: 'preparing', label: '烹調中', icon: Utensils },
      { id: 'ready', label: order.method === 'dine-in' ? '準備上桌' : '可以取餐', icon: Bell },
      { id: 'completed', label: '已完成', icon: CheckCircle }
    ];

    const currentStepIndex = steps.findIndex(s => s.id === order.status);

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
          <button onClick={() => setView(isTableLocked ? 'history' : 'menu')} className="mr-4">
            <ChevronRight className="rotate-180" />
          </button>
          <h2 className="font-bold text-lg">出菜進度</h2>
        </div>
        <div className="p-6 flex-1">
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <div>
                <p className="text-sm text-gray-500">訂單編號</p>
                <p className="font-mono font-bold text-lg">#{order.id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">總計</p>
                <p className="font-bold text-lg text-brand-600">NT${order.total}</p>
              </div>
            </div>

            {/* Stepper */}
            <div className="relative">
              {steps.map((step, index) => {
                const isCompleted = currentStepIndex >= index;
                const isCurrent = currentStepIndex === index;
                return (
                  <div key={step.id} className="flex items-start mb-8 last:mb-0 relative">
                    {/* Line connecting steps */}
                    {index < steps.length - 1 && (
                      <div className={`absolute left-5 top-10 bottom-[-32px] w-0.5 ${currentStepIndex > index ? 'bg-brand-500' : 'bg-gray-200'}`}></div>
                    )}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 relative ${
                      isCompleted ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}>
                      <step.icon size={20} />
                    </div>
                    <div className="ml-4 pt-2">
                      <h4 className={`font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h4>
                      {isCurrent && <p className="text-sm text-brand-600 mt-1">目前狀態</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-bold mb-4">餐點明細</h3>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{item.name} <span className="text-gray-500">x{item.quantity}</span></span>
                  <span className="font-medium">NT${item.price * item.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    const tableOrders = orders.filter(o => o.tableId === initialTableId);
    
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-20">
        <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
          <button onClick={() => setView('menu')} className="mr-4">
            <ChevronRight className="rotate-180" />
          </button>
          <h2 className="font-bold text-lg">點餐紀錄</h2>
        </div>

        <div className="p-4 space-y-4">
          {tableOrders.length === 0 ? (
            <div className="text-center text-gray-500 py-10">尚無點餐紀錄</div>
          ) : (
            tableOrders.map(order => (
              <div 
                key={order.id} 
                onClick={() => {
                  setTrackingOrderId(order.id);
                  setView('tracking');
                }}
                className="bg-white p-4 rounded-xl shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-center mb-3 border-b pb-2">
                  <span className="font-mono text-sm text-gray-500">#{order.id}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    order.status === 'pending' ? 'bg-red-100 text-red-700' :
                    order.status === 'preparing' ? 'bg-amber-100 text-amber-700' :
                    order.status === 'ready' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {order.status === 'pending' ? '等待接單' :
                     order.status === 'preparing' ? '烹調中' :
                     order.status === 'ready' ? '準備上桌' : '已完成'}
                  </span>
                </div>
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{item.name} <span className="text-gray-500">x{item.quantity}</span></span>
                      <span className="font-medium">NT${item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-2 border-t flex justify-between items-center font-bold">
                  <span>總計</span>
                  <span>NT${order.total}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen shadow-2xl relative">
      {view === 'menu' && (
        <>
          {renderHeader()}
          {renderMenu()}
          {renderCartButton()}
        </>
      )}
      {view === 'checkout' && renderCheckout()}
      {view === 'tracking' && renderTracking()}
      {view === 'history' && renderHistory()}
    </div>
  );
};
