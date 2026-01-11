// Store for Hizmetia - Local Storage based data management

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  type: 'customer' | 'professional';
  createdAt: string;
  category?: string;
  experience?: string;
  address?: string;
  walletBalance?: number; // Profesyoneller için cüzdan bakiyesi
}

export interface ServiceRequest {
  id: string;
  userId: string;
  categoryId: string;
  description: string;
  address: string;
  phone: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  createdAt: string;
  offers?: Offer[];
}

export interface Offer {
  id: string;
  serviceRequestId: string;
  professionalId: string;
  professionalName: string;
  amount: number;
  description: string;
  commissionPaid: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: 'wallet_deposit' | 'commission_payment' | 'offer_commission';
  userId: string;
  userName: string;
  amount: number;
  description: string;
  paymentMethod: 'credit_card' | 'eft' | 'havale' | 'wallet';
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface CommissionSettings {
  offerCommission: number; // Teklif başına komisyon (TL)
  percentageCommission: number; // Yüzdelik komisyon (%)
  minWalletBalance: number; // Minimum cüzdan bakiyesi (TL)
}

// Current version for categories - increment this when adding new categories
const CATEGORIES_VERSION = 5;

const defaultCategories: Category[] = [
  {
    id: '1',
    name: 'Boya',
    description: 'İç ve dış cephe boya işleri',
    image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '2',
    name: 'Elektrik',
    description: 'Elektrik tesisatı ve onarım',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '3',
    name: 'Tesisat',
    description: 'Su tesisatı ve tıkanıklık açma',
    image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '4',
    name: 'Tadilat',
    description: 'Ev ve ofis tadilatı',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '5',
    name: 'Temizlik',
    description: 'Ev ve ofis temizliği',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '6',
    name: 'Apartman Temizliği',
    description: 'Apartman merdiven ve ortak alan temizliği',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '7',
    name: 'Ev Temizliği',
    description: 'Detaylı ev temizliği hizmeti',
    image: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '8',
    name: 'Özel Ders',
    description: 'Matematik, İngilizce ve diğer dersler',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '9',
    name: 'Evden Eve Nakliye',
    description: 'Eşya taşıma ve paketleme',
    image: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '10',
    name: 'Klima Bakımı',
    description: 'Klima montaj, bakım ve onarım',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '11',
    name: 'Kombi Bakımı',
    description: 'Kombi bakım, onarım ve montaj',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '12',
    name: 'Bahçe İlaçlama',
    description: 'Bahçe haşere ve böcek ilaçlama',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '13',
    name: 'Ev İlaçlama',
    description: 'Ev haşere ve böcek ilaçlama',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '14',
    name: 'Site Yönetimi',
    description: 'Profesyonel site ve apartman yönetimi',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '15',
    name: 'Güvenlik Hizmetleri',
    description: 'Özel güvenlik ve koruma hizmetleri',
    image: 'https://images.unsplash.com/photo-1541959833400-049d37f98ccd?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '16',
    name: 'Güvenlik Sistemleri',
    description: 'Kamera ve alarm sistemleri kurulumu',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '17',
    name: 'Güçlendirme',
    description: 'Bina güçlendirme ve deprem izolasyonu',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '18',
    name: 'Yapı Kontrol',
    description: 'Yapı denetim ve kontrol hizmetleri',
    image: 'https://images.unsplash.com/photo-1531834685032-c34bf0d84c77?w=400&h=300&fit=crop',
    isActive: true,
  },
  {
    id: '19',
    name: 'Kentsel Dönüşüm',
    description: 'Kentsel dönüşüm danışmanlık ve uygulama',
    image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&h=300&fit=crop',
    isActive: true,
  },
];

// Default commission settings
const defaultCommissionSettings: CommissionSettings = {
  offerCommission: 10, // 10 TL per offer
  percentageCommission: 5, // 5% of offer amount
  minWalletBalance: 50, // Minimum 50 TL wallet balance
};

// Categories - Basitleştirilmiş versiyon
export function getCategories(): Category[] {
  if (typeof window === 'undefined') return defaultCategories;

  try {
    const stored = localStorage.getItem('hizmetia_categories');

    if (!stored) {
      // İlk kez çalışıyor, varsayılanları kaydet
      localStorage.setItem('hizmetia_categories', JSON.stringify(defaultCategories));
      return defaultCategories;
    }

    const storedCategories: Category[] = JSON.parse(stored);
    return storedCategories.length > 0 ? storedCategories : defaultCategories;
  } catch (error) {
    console.error('Kategoriler yüklenirken hata:', error);
    return defaultCategories;
  }
}

export function saveCategories(categories: Category[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('hizmetia_categories', JSON.stringify(categories));
  console.log('Kategoriler kaydedildi:', categories.length);
}

export function addCategory(category: Omit<Category, 'id'>): Category {
  const categories = getCategories();
  const newCategory: Category = {
    ...category,
    id: Date.now().toString(),
  };
  categories.push(newCategory);
  saveCategories(categories);
  return newCategory;
}

export function updateCategory(id: string, updates: Partial<Category>): Category | null {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  categories[index] = { ...categories[index], ...updates };
  saveCategories(categories);
  return categories[index];
}

export function deleteCategory(id: string): boolean {
  const categories = getCategories();
  const filtered = categories.filter(c => c.id !== id);
  if (filtered.length === categories.length) return false;
  saveCategories(filtered);
  return true;
}

// Users
export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('users');
  return stored ? JSON.parse(stored) : [];
}

export function saveUsers(users: User[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('users', JSON.stringify(users));
}

export function addUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

export function getUserByEmail(email: string): User | undefined {
  const users = getUsers();
  return users.find(u => u.email === email);
}

export function authenticateUser(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

export function deleteUser(id: string): boolean {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length === users.length) return false;
  saveUsers(filtered);
  return true;
}

// Service Requests
export function getServiceRequests(): ServiceRequest[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('serviceRequests');
  return stored ? JSON.parse(stored) : [];
}

export function saveServiceRequests(requests: ServiceRequest[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('serviceRequests', JSON.stringify(requests));
}

export function addServiceRequest(request: Omit<ServiceRequest, 'id' | 'createdAt' | 'status'>): ServiceRequest {
  const requests = getServiceRequests();
  const newRequest: ServiceRequest = {
    ...request,
    id: Date.now().toString(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  requests.push(newRequest);
  saveServiceRequests(requests);
  return newRequest;
}

// Current User Session
export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('currentUser');
  return stored ? JSON.parse(stored) : null;
}

export function setCurrentUser(user: User | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('currentUser');
  }
}

export function logout(): void {
  setCurrentUser(null);
}

// ==================== WALLET FUNCTIONS ====================

export function getWalletBalance(userId: string): number {
  const users = getUsers();
  const user = users.find(u => u.id === userId);
  return user?.walletBalance || 0;
}

export function updateWalletBalance(userId: string, amount: number): boolean {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) return false;

  users[index].walletBalance = (users[index].walletBalance || 0) + amount;
  saveUsers(users);
  return true;
}

export function deductFromWallet(userId: string, amount: number): boolean {
  const balance = getWalletBalance(userId);
  if (balance < amount) return false;

  return updateWalletBalance(userId, -amount);
}

// ==================== TRANSACTION FUNCTIONS ====================

export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('transactions');
  return stored ? JSON.parse(stored) : [];
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

export function addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Transaction {
  const transactions = getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  transactions.push(newTransaction);
  saveTransactions(transactions);
  return newTransaction;
}

export function getTransactionStats() {
  const transactions = getTransactions().filter(t => t.status === 'completed');
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const dailyTotal = transactions
    .filter(t => new Date(t.createdAt) >= today)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyTotal = transactions
    .filter(t => new Date(t.createdAt) >= thisMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const allTimeTotal = transactions.reduce((sum, t) => sum + t.amount, 0);

  const totalTransactions = transactions.length;

  return {
    dailyTotal,
    monthlyTotal,
    allTimeTotal,
    totalTransactions,
  };
}

// ==================== COMMISSION SETTINGS FUNCTIONS ====================

export function getCommissionSettings(): CommissionSettings {
  if (typeof window === 'undefined') return defaultCommissionSettings;
  const stored = localStorage.getItem('commissionSettings');
  return stored ? JSON.parse(stored) : defaultCommissionSettings;
}

export function saveCommissionSettings(settings: CommissionSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('commissionSettings', JSON.stringify(settings));
}

// ==================== OFFER FUNCTIONS ====================

export function addOfferToRequest(requestId: string, offer: Omit<Offer, 'id' | 'createdAt' | 'status'>): Offer | null {
  const requests = getServiceRequests();
  const index = requests.findIndex(r => r.id === requestId);
  if (index === -1) return null;

  const newOffer: Offer = {
    ...offer,
    id: Date.now().toString(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  if (!requests[index].offers) {
    requests[index].offers = [];
  }
  requests[index].offers!.push(newOffer);
  saveServiceRequests(requests);
  return newOffer;
}

export function getOffersByProfessional(professionalId: string): Offer[] {
  const requests = getServiceRequests();
  const offers: Offer[] = [];

  for (const request of requests) {
    if (request.offers) {
      for (const offer of request.offers) {
        if (offer.professionalId === professionalId) {
          offers.push(offer);
        }
      }
    }
  }

  return offers;
}
