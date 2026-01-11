"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getCategories,
  saveCategories,
  getUsers,
  deleteUser,
  getServiceRequests,
  getTransactions,
  getTransactionStats,
  getCommissionSettings,
  saveCommissionSettings,
  updateWalletBalance,
  type Category,
  type User,
  type ServiceRequest,
  type Transaction,
  type CommissionSettings,
} from "@/lib/store";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, LogOut, Users, Briefcase, Grid3X3, FileText, Upload, X, RefreshCw, Wallet, TrendingUp, Settings, DollarSign } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    image: "",
    isActive: true,
  });
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  // Financial state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionStats, setTransactionStats] = useState({ dailyTotal: 0, monthlyTotal: 0, allTimeTotal: 0, totalTransactions: 0 });
  const [commissionSettings, setCommissionSettings] = useState<CommissionSettings>({ offerCommission: 10, percentageCommission: 5, minWalletBalance: 50 });
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);
  const [editCommission, setEditCommission] = useState<CommissionSettings>({ offerCommission: 10, percentageCommission: 5, minWalletBalance: 50 });
  const [pendingTransactionId, setPendingTransactionId] = useState<string | null>(null);

  useEffect(() => {
    // Check admin session
    if (typeof window !== 'undefined') {
      const adminSession = localStorage.getItem('adminSession');
      if (!adminSession) {
        router.push("/admin");
        return;
      }
    }

    loadData();

    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadData();
    }, 10000);

    return () => clearInterval(interval);
  }, [router]);

  const loadData = () => {
    setCategories(getCategories());
    setUsers(getUsers());
    setServiceRequests(getServiceRequests());
    setTransactions(getTransactions());
    setTransactionStats(getTransactionStats());
    setCommissionSettings(getCommissionSettings());
    setEditCommission(getCommissionSettings());
    setLastRefresh(new Date());
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadData();
    toast.success("Veriler yenilendi");
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminSession');
    }
    toast.success("Çıkış yapıldı");
    router.push("/admin");
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory({ ...category });
    setImagePreviewError(false);
    setIsEditModalOpen(true);
  };

  // Convert file to base64
  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle image upload for editing
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Dosya boyutu 2MB'dan küçük olmalıdır");
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error("Sadece resim dosyaları yüklenebilir");
      return;
    }

    setIsUploading(true);
    try {
      const base64 = await convertToBase64(file);
      if (editingCategory) {
        setEditingCategory({ ...editingCategory, image: base64 });
      }
      setImagePreviewError(false);
      toast.success("Resim yüklendi");
    } catch (error) {
      toast.error("Resim yüklenirken hata oluştu");
    }
    setIsUploading(false);
  };

  // Handle image upload for new category
  const handleNewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Dosya boyutu 2MB'dan küçük olmalıdır");
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error("Sadece resim dosyaları yüklenebilir");
      return;
    }

    setIsUploading(true);
    try {
      const base64 = await convertToBase64(file);
      setNewCategory({ ...newCategory, image: base64 });
      toast.success("Resim yüklendi");
    } catch (error) {
      toast.error("Resim yüklenirken hata oluştu");
    }
    setIsUploading(false);
  };

  const handleSaveCategory = () => {
    if (!editingCategory) return;

    const updatedCategories = categories.map((c) =>
      c.id === editingCategory.id ? editingCategory : c
    );
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    setIsEditModalOpen(false);
    setEditingCategory(null);
    toast.success("Kategori güncellendi");
  };

  const handleDeleteCategory = (id: string) => {
    if (!confirm("Bu kategoriyi silmek istediğinizden emin misiniz?")) return;

    const updatedCategories = categories.filter((c) => c.id !== id);
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    toast.success("Kategori silindi");
  };

  const handleAddCategory = () => {
    if (!newCategory.name || !newCategory.description) {
      toast.error("Lütfen tüm alanları doldurun");
      return;
    }

    const category: Category = {
      id: Date.now().toString(),
      name: newCategory.name,
      description: newCategory.description,
      image: newCategory.image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop",
      isActive: newCategory.isActive,
    };

    const updatedCategories = [...categories, category];
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    setIsAddModalOpen(false);
    setNewCategory({ name: "", description: "", image: "", isActive: true });
    toast.success("Kategori eklendi");
  };

  const handleDeleteUser = (id: string) => {
    if (!confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) return;

    deleteUser(id);
    setUsers(users.filter((u) => u.id !== id));
    toast.success("Kullanıcı silindi");
  };

  const customers = users.filter((u) => u.type === "customer");
  const professionals = users.filter((u) => u.type === "professional");
  const pendingTransactions = transactions.filter((t) => t.status === "pending");

  const handleSaveCommissionSettings = () => {
    saveCommissionSettings(editCommission);
    setCommissionSettings(editCommission);
    setIsCommissionModalOpen(false);
    toast.success("Komisyon ayarları güncellendi");
  };

  const handleApproveTransaction = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    // Update transaction status
    const updatedTransactions = transactions.map(t =>
      t.id === transactionId ? { ...t, status: 'completed' as const } : t
    );
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

    // Add balance to user's wallet
    updateWalletBalance(transaction.userId, transaction.amount);

    setTransactions(updatedTransactions);
    setTransactionStats(getTransactionStats());
    toast.success(`${transaction.amount} TL bakiye eklendi`);
  };

  const handleRejectTransaction = (transactionId: string) => {
    const updatedTransactions = transactions.map(t =>
      t.id === transactionId ? { ...t, status: 'failed' as const } : t
    );
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));
    setTransactions(updatedTransactions);
    toast.success("İşlem reddedildi");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-2xl font-bold">
              <span className="text-gray-900">HIZ</span>
              <span className="text-emerald-600">MET</span>
              <span className="text-amber-500">I</span>
              <span className="text-gray-900">A</span>
            </Link>
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
              Admin Panel
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Yenile
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Çıkış Yap
            </Button>
          </div>
        </div>
        {lastRefresh && (
          <div className="container mx-auto px-4 pb-2 text-xs text-gray-500">
            Son güncelleme: {lastRefresh.toLocaleTimeString('tr-TR')}
          </div>
        )}
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Financial Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <Card className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-5 h-5" />
                <span className="text-emerald-100 text-sm">Bugün</span>
              </div>
              <p className="text-2xl font-bold">{transactionStats.dailyTotal.toFixed(2)} TL</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5" />
                <span className="text-blue-100 text-sm">Bu Ay</span>
              </div>
              <p className="text-2xl font-bold">{transactionStats.monthlyTotal.toFixed(2)} TL</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <Wallet className="w-5 h-5" />
                <span className="text-purple-100 text-sm">Toplam Gelir</span>
              </div>
              <p className="text-2xl font-bold">{transactionStats.allTimeTotal.toFixed(2)} TL</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5" />
                <span className="text-amber-100 text-sm">İşlem Sayısı</span>
              </div>
              <p className="text-2xl font-bold">{transactionStats.totalTransactions}</p>
            </CardContent>
          </Card>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{customers.length}</p>
                <p className="text-sm text-gray-500">Müşteri</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{professionals.length}</p>
                <p className="text-sm text-gray-500">Profesyonel</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Grid3X3 className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{categories.length}</p>
                <p className="text-sm text-gray-500">Kategori</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingTransactions.length}</p>
                <p className="text-sm text-gray-500">Bekleyen Onay</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="finance" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="finance">Finans</TabsTrigger>
            <TabsTrigger value="transactions">İşlemler</TabsTrigger>
            <TabsTrigger value="categories">Kategoriler</TabsTrigger>
            <TabsTrigger value="customers">Müşteriler</TabsTrigger>
            <TabsTrigger value="professionals">Profesyoneller</TabsTrigger>
            <TabsTrigger value="requests">Talepler</TabsTrigger>
          </TabsList>

          {/* Finance Tab */}
          <TabsContent value="finance">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Commission Settings */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Komisyon Ayarları
                  </CardTitle>
                  <Button variant="outline" onClick={() => setIsCommissionModalOpen(true)}>
                    Düzenle
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Teklif Komisyonu</span>
                    <span className="font-bold text-emerald-600">{commissionSettings.offerCommission} TL</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Yüzde Komisyon</span>
                    <span className="font-bold text-emerald-600">%{commissionSettings.percentageCommission}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Min. Cüzdan Bakiyesi</span>
                    <span className="font-bold text-emerald-600">{commissionSettings.minWalletBalance} TL</span>
                  </div>
                </CardContent>
              </Card>

              {/* Pending Approvals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="w-5 h-5" />
                    Bekleyen Onaylar ({pendingTransactions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pendingTransactions.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">Bekleyen işlem yok</p>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {pendingTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                          <div>
                            <p className="font-medium">{transaction.userName}</p>
                            <p className="text-sm text-gray-600">{transaction.amount} TL - {transaction.paymentMethod === 'eft' ? 'EFT' : 'Havale'}</p>
                            <p className="text-xs text-gray-400">{new Date(transaction.createdAt).toLocaleString('tr-TR')}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApproveTransaction(transaction.id)}>
                              Onayla
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleRejectTransaction(transaction.id)}>
                              Reddet
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>Tüm İşlemler</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Henüz işlem yok</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tarih</TableHead>
                        <TableHead>Kullanıcı</TableHead>
                        <TableHead>Tür</TableHead>
                        <TableHead>Tutar</TableHead>
                        <TableHead>Yöntem</TableHead>
                        <TableHead>Durum</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.slice().reverse().map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="text-sm">
                            {new Date(transaction.createdAt).toLocaleDateString('tr-TR')}
                          </TableCell>
                          <TableCell>{transaction.userName}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {transaction.type === 'wallet_deposit' ? 'Cüzdan Yükleme' :
                               transaction.type === 'offer_commission' ? 'Teklif Komisyonu' : 'Komisyon'}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{transaction.amount.toFixed(2)} TL</TableCell>
                          <TableCell>
                            {transaction.paymentMethod === 'credit_card' ? 'Kredi Kartı' :
                             transaction.paymentMethod === 'eft' ? 'EFT' :
                             transaction.paymentMethod === 'havale' ? 'Havale' : 'Cüzdan'}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                              className={
                                transaction.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                                transaction.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                'bg-red-100 text-red-700'
                              }
                            >
                              {transaction.status === 'completed' ? 'Tamamlandı' :
                               transaction.status === 'pending' ? 'Beklemede' : 'Başarısız'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Kategoriler</CardTitle>
                <Button onClick={() => setIsAddModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Yeni Kategori
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Görsel</TableHead>
                      <TableHead>Ad</TableHead>
                      <TableHead>Açıklama</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead className="text-right">İşlemler</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell>
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-16 h-12 object-cover rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop";
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell className="text-gray-500 max-w-xs truncate">
                          {category.description}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={category.isActive ? "default" : "secondary"}
                            className={category.isActive ? "bg-emerald-100 text-emerald-700" : ""}
                          >
                            {category.isActive ? "Aktif" : "Pasif"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditCategory(category)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteCategory(category.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers Tab */}
          <TabsContent value="customers">
            <Card>
              <CardHeader>
                <CardTitle>Müşteriler</CardTitle>
              </CardHeader>
              <CardContent>
                {customers.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Henüz kayıtlı müşteri yok</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ad Soyad</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Kayıt Tarihi</TableHead>
                        <TableHead className="text-right">İşlemler</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>
                            {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Professionals Tab */}
          <TabsContent value="professionals">
            <Card>
              <CardHeader>
                <CardTitle>Profesyoneller</CardTitle>
              </CardHeader>
              <CardContent>
                {professionals.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Henüz kayıtlı profesyonel yok</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ad Soyad</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Bölge</TableHead>
                        <TableHead>Kayıt Tarihi</TableHead>
                        <TableHead className="text-right">İşlemler</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {professionals.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{user.category}</Badge>
                          </TableCell>
                          <TableCell>{user.address}</TableCell>
                          <TableCell>
                            {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>Hizmet Talepleri</CardTitle>
              </CardHeader>
              <CardContent>
                {serviceRequests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Henüz hizmet talebi yok</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Açıklama</TableHead>
                        <TableHead>Adres</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead>Tarih</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {serviceRequests.map((request) => {
                        const category = categories.find((c) => c.id === request.categoryId);
                        return (
                          <TableRow key={request.id}>
                            <TableCell>
                              <Badge variant="secondary">{category?.name || "Bilinmiyor"}</Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">
                              {request.description}
                            </TableCell>
                            <TableCell>{request.address}</TableCell>
                            <TableCell>{request.phone}</TableCell>
                            <TableCell>
                              <Badge
                                variant={request.status === "pending" ? "secondary" : "default"}
                                className={
                                  request.status === "completed"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : request.status === "accepted"
                                    ? "bg-blue-100 text-blue-700"
                                    : ""
                                }
                              >
                                {request.status === "pending"
                                  ? "Beklemede"
                                  : request.status === "accepted"
                                  ? "Kabul Edildi"
                                  : request.status === "completed"
                                  ? "Tamamlandı"
                                  : "İptal"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(request.createdAt).toLocaleDateString("tr-TR")}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Category Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Kategori Düzenle</DialogTitle>
            <DialogDescription>Kategori bilgilerini güncelleyin</DialogDescription>
          </DialogHeader>
          {editingCategory && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Kategori Adı</Label>
                <Input
                  id="edit-name"
                  value={editingCategory.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEditingCategory({ ...editingCategory, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Açıklama</Label>
                <Textarea
                  id="edit-description"
                  value={editingCategory.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setEditingCategory({ ...editingCategory, description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              {/* Image Upload Section */}
              <div className="space-y-2">
                <Label>Kategori Görseli</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  {/* Current Image Preview */}
                  {editingCategory.image && (
                    <div className="mb-4 relative">
                      <img
                        src={editingCategory.image}
                        alt="Preview"
                        className="w-full h-40 object-cover rounded-lg"
                        onError={(e) => {
                          setImagePreviewError(true);
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setEditingCategory({ ...editingCategory, image: "" })}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Upload Button */}
                  <div className="flex flex-col items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="w-full"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? "Yükleniyor..." : "Bilgisayardan Resim Yükle"}
                    </Button>

                    <div className="text-center text-sm text-gray-500">veya</div>

                    {/* URL Input */}
                    <Input
                      placeholder="Resim URL'si girin (https://...)"
                      value={editingCategory.image.startsWith('data:') ? '' : editingCategory.image}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setEditingCategory({ ...editingCategory, image: e.target.value });
                        setImagePreviewError(false);
                      }}
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2 text-center">
                    Maksimum dosya boyutu: 2MB. Desteklenen formatlar: JPG, PNG, GIF
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-status">Durum</Label>
                <Select
                  value={editingCategory.isActive ? "active" : "inactive"}
                  onValueChange={(value: string) =>
                    setEditingCategory({ ...editingCategory, isActive: value === "active" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Pasif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSaveCategory} className="bg-emerald-600 hover:bg-emerald-700">
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Category Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Yeni Kategori Ekle</DialogTitle>
            <DialogDescription>Yeni bir hizmet kategorisi oluşturun</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-name">Kategori Adı</Label>
              <Input
                id="new-name"
                value={newCategory.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCategory({ ...newCategory, name: e.target.value })}
                placeholder="Örn: Elektrik"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-description">Açıklama</Label>
              <Textarea
                id="new-description"
                value={newCategory.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewCategory({ ...newCategory, description: e.target.value })}
                placeholder="Kategori açıklaması..."
                rows={3}
              />
            </div>

            {/* Image Upload Section for New Category */}
            <div className="space-y-2">
              <Label>Kategori Görseli</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                {/* Current Image Preview */}
                {newCategory.image && (
                  <div className="mb-4 relative">
                    <img
                      src={newCategory.image}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setNewCategory({ ...newCategory, image: "" })}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Upload Button */}
                <div className="flex flex-col items-center gap-3">
                  <input
                    ref={newFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleNewImageUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => newFileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {isUploading ? "Yükleniyor..." : "Bilgisayardan Resim Yükle"}
                  </Button>

                  <div className="text-center text-sm text-gray-500">veya</div>

                  {/* URL Input */}
                  <Input
                    placeholder="Resim URL'si girin (https://...)"
                    value={newCategory.image.startsWith('data:') ? '' : newCategory.image}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCategory({ ...newCategory, image: e.target.value })}
                  />
                </div>

                <p className="text-xs text-gray-400 mt-2 text-center">
                  Maksimum dosya boyutu: 2MB. Desteklenen formatlar: JPG, PNG, GIF
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-status">Durum</Label>
              <Select
                value={newCategory.isActive ? "active" : "inactive"}
                onValueChange={(value: string) =>
                  setNewCategory({ ...newCategory, isActive: value === "active" })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Pasif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleAddCategory} className="bg-emerald-600 hover:bg-emerald-700">
              Ekle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Commission Settings Modal */}
      <Dialog open={isCommissionModalOpen} onOpenChange={setIsCommissionModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Komisyon Ayarları</DialogTitle>
            <DialogDescription>Teklif ve işlem komisyonlarını belirleyin</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="offerCommission">Teklif Komisyonu (TL)</Label>
              <Input
                id="offerCommission"
                type="number"
                value={editCommission.offerCommission}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEditCommission({ ...editCommission, offerCommission: parseFloat(e.target.value) || 0 })
                }
                min="0"
                step="0.5"
              />
              <p className="text-xs text-gray-500">Profesyonellerin her teklif için ödeyeceği sabit komisyon</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="percentageCommission">Yüzde Komisyon (%)</Label>
              <Input
                id="percentageCommission"
                type="number"
                value={editCommission.percentageCommission}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEditCommission({ ...editCommission, percentageCommission: parseFloat(e.target.value) || 0 })
                }
                min="0"
                max="100"
                step="0.5"
              />
              <p className="text-xs text-gray-500">Tamamlanan işlemlerden alınacak yüzdelik komisyon</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="minWalletBalance">Minimum Cüzdan Bakiyesi (TL)</Label>
              <Input
                id="minWalletBalance"
                type="number"
                value={editCommission.minWalletBalance}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEditCommission({ ...editCommission, minWalletBalance: parseFloat(e.target.value) || 0 })
                }
                min="0"
                step="10"
              />
              <p className="text-xs text-gray-500">Teklif vermek için önerilen minimum bakiye</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCommissionModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSaveCommissionSettings} className="bg-emerald-600 hover:bg-emerald-700">
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
