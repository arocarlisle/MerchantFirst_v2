import { Product, Order, StoreProfile, AdminRole, AdminUser, OperationLog } from './types';

export const MOCK_STORE: StoreProfile = {
  name: "阿宏古早味滷肉飯",
  address: "台北市中山區吉林路 888 號",
  isOpen: true,
  deliveryFeeBase: 60,
  isDeliveryEnabled: true,
  invoiceSettings: {
    enabled: true,
    taxId: '12345678',
    companyName: '阿宏餐飲有限公司'
  },
  linePaySettings: {
    enabled: false,
    channelId: '',
    channelSecret: ''
  }
};

export const MOCK_MENU: Product[] = [
  {
    id: 'p1',
    name: '招牌滷肉飯 (大)',
    price: 55,
    deliveryPrice: 60,
    description: '使用黑豬肉慢火燉煮 6 小時，肥而不膩。',
    imageUrl: 'https://picsum.photos/200/200?random=1',
    isAvailable: true,
    category: '主食',
  },
  {
    id: 'p2',
    name: '燙青菜',
    price: 40,
    deliveryPrice: 45,
    description: '季節時蔬，淋上特製蒜蓉醬。',
    imageUrl: 'https://picsum.photos/200/200?random=2',
    isAvailable: true,
    category: '小菜',
  },
  {
    id: 'p3',
    name: '滷蛋',
    price: 15,
    deliveryPrice: 15,
    description: '入味十分，蛋黃綿密。',
    imageUrl: 'https://picsum.photos/200/200?random=3',
    isAvailable: true,
    category: '小菜',
  },
  {
    id: 'p4',
    name: '貢丸湯',
    price: 35,
    deliveryPrice: 40,
    description: '新竹手工貢丸，湯頭鮮甜。',
    imageUrl: 'https://picsum.photos/200/200?random=4',
    isAvailable: true,
    category: '湯品',
  },
  {
    id: 'p5',
    name: '炸排骨',
    price: 75,
    deliveryPrice: 85,
    description: '獨家醃料，現點現炸。',
    imageUrl: 'https://picsum.photos/200/200?random=5',
    isAvailable: true,
    category: '主食',
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    customerName: '陳先生',
    customerPhone: '0912-345-678',
    items: [
      { productId: 'p1', name: '招牌滷肉飯 (大)', quantity: 2, price: 60 },
      { productId: 'p5', name: '炸排骨', quantity: 1, price: 85 },
    ],
    subtotal: 205,
    deliveryFee: 60,
    total: 265,
    status: 'pending',
    method: 'delivery',
    deliveryAddress: '台北市中山區民生東路二段 100 號',
    timestamp: Date.now() - 1000 * 60 * 5, // 5 mins ago
    paymentMethod: 'linepay',
    paymentStatus: 'paid'
  },
  {
    id: 'ORD-1002',
    customerName: '林小姐',
    customerPhone: '0988-777-666',
    items: [
      { productId: 'p1', name: '招牌滷肉飯 (大)', quantity: 1, price: 55 },
      { productId: 'p2', name: '燙青菜', quantity: 1, price: 40 },
    ],
    subtotal: 95,
    deliveryFee: 0,
    total: 95,
    status: 'preparing',
    method: 'pickup',
    timestamp: Date.now() - 1000 * 60 * 15, // 15 mins ago
    paymentMethod: 'cash',
    paymentStatus: 'unpaid'
  },
  {
    id: 'ORD-1003',
    customerName: '王大哥',
    customerPhone: '0911-222-333',
    items: [
      { productId: 'p5', name: '炸排骨', quantity: 3, price: 85 },
      { productId: 'p4', name: '貢丸湯', quantity: 3, price: 40 },
    ],
    subtotal: 375,
    deliveryFee: 60,
    total: 435,
    status: 'delivering',
    method: 'delivery',
    deliveryAddress: '台北市中山區建國北路二段 33 號',
    timestamp: Date.now() - 1000 * 60 * 30, // 30 mins ago
    paymentMethod: 'credit_card',
    paymentStatus: 'paid'
  },
  {
    id: 'ORD-1004',
    customerName: '內用顧客 (1號桌)',
    customerPhone: '',
    items: [
      { productId: 'p1', name: '招牌滷肉飯 (大)', quantity: 2, price: 55 },
      { productId: 'p3', name: '滷蛋', quantity: 2, price: 15 },
    ],
    subtotal: 140,
    deliveryFee: 0,
    total: 140,
    status: 'ready',
    method: 'dine-in',
    tableId: 't1',
    timestamp: Date.now() - 1000 * 60 * 45,
    paymentMethod: 'cash',
    paymentStatus: 'unpaid'
  }
];

export const MOCK_TABLES = [
  { id: 't1', name: '1號桌', qrCodeUrl: '' },
  { id: 't2', name: '2號桌', qrCodeUrl: '' },
  { id: 't3', name: '3號桌', qrCodeUrl: '' },
  { id: 't4', name: '4號桌', qrCodeUrl: '' },
  { id: 't5', name: '5號桌', qrCodeUrl: '' },
];

export const MOCK_ROLES: AdminRole[] = [
  {
    id: 'r1',
    name: '店長 (最高權限)',
    permissions: ['view_dashboard', 'manage_orders', 'manage_menu', 'manage_tables', 'manage_settings', 'view_reports', 'manage_roles']
  },
  {
    id: 'r2',
    name: '經理',
    permissions: ['view_dashboard', 'manage_orders', 'manage_menu', 'manage_tables', 'view_reports']
  },
  {
    id: 'r3',
    name: '一般店員',
    permissions: ['view_dashboard', 'manage_orders', 'manage_tables']
  }
];

export const MOCK_USERS: AdminUser[] = [
  {
    id: 'u1',
    name: '阿宏老闆',
    email: 'boss@merchant.com',
    roleId: 'r1',
    isActive: true
  },
  {
    id: 'u2',
    name: '小美 (店長)',
    email: 'manager@merchant.com',
    roleId: 'r2',
    isActive: true
  },
  {
    id: 'u3',
    name: '阿杰 (工讀生)',
    email: 'staff@merchant.com',
    roleId: 'r3',
    isActive: true
  }
];

export const MOCK_LOGS: OperationLog[] = [
  {
    id: 'l1',
    userId: 'u1',
    userName: '阿宏老闆',
    action: '修改了商店設定',
    target: '系統設定',
    timestamp: Date.now() - 1000 * 60 * 60 * 24 // 1 day ago
  },
  {
    id: 'l2',
    userId: 'u2',
    userName: '小美 (店長)',
    action: '新增了商品',
    target: '炸排骨',
    timestamp: Date.now() - 1000 * 60 * 60 * 2 // 2 hours ago
  },
  {
    id: 'l3',
    userId: 'u3',
    userName: '阿杰 (工讀生)',
    action: '完成了訂單',
    target: '#ORD-1002',
    timestamp: Date.now() - 1000 * 60 * 15 // 15 mins ago
  }
];

