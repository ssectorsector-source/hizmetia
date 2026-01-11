"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getCurrentUser,
  getServiceRequests,
  getCategories,
  getWalletBalance,
  getCommissionSettings,
  addOfferToRequest,
  deductFromWallet,
  addTransaction,
  getOffersByProfessional,
  logout,
  type ServiceRequest,
  type Category,
  type User,
  type Offer,
} from "@/lib/store";
import WalletDepositModal from "@/components/WalletDepositModal";
import { toast } from "sonner";
import { Wallet, Send, FileText, LogOut, Plus, AlertCircle } from "lucide-react";

export default function ProfessionalDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [commissionSettings, setCommissionSettings] = useState({ offerCommission: 10, percentageCommission: 5, minWalletBalance: 50 });

  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerDescription, setOfferDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'professional') {
      router.push("/giris");
      return;
    }
    setUser(currentUser);
    loadData(currentUser.id);
  }, [router]);

  const loadData = (userId: string) => {
    setWalletBalance(getWalletBalance(userId));
    setServiceRequests(getServiceRequests().filter(r => r.status === 'pending'));
    setCategories(getCategories());
    setCommissionSettings(getCommissionSettings());
    setMyOffers(getOffersByProfessional(userId));
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleOpenOfferModal = (request: ServiceRequest) => {
    if (walletBalance < commissionSettings.offerCommission) {
      toast.error(`Teklif vermek için minimum ${commissionSettings.offerCommission} TL bakiye gereklidir`);
      setIsWalletModalOpen(true);
      return;
    }
    setSelectedRequest(request);
    setOfferAmount("");
    setOfferDescription("");
    setIsOfferModalOpen(true);
  };

  const handleSubmitOffer = () => {
    if (!selectedRequest || !user) return;

    if (!offerAmount || parseFloat(offerAmount) <= 0) {
      toast.error("Geçerli bir teklif tutarı girin");
      return;
    }

    if (!offerDescription.trim()) {
      toast.error("Teklif açıklaması girin");
      return;
    }

    const commission = commissionSettings.offerCommission;

    if (walletBalance < commission) {
      toast.error(`Yetersiz bakiye. Teklif komisyonu: ${commission} TL`);
      return;
    }

    setLoading(true);

    // Deduct commission from wallet
    const deducted = deductFromWallet(user.id, commission);
    if (!deducted) {
      toast.error("Bakiye düşülürken hata oluştu");
      setLoading(false);
      return;
    }

    // Record commission transaction
    addTransaction({
      type: 'offer_commission',
      userId: user.id,
      userName: user.name,
      amount: commission,
      description: `Teklif komisyonu - Talep #${selectedRequest.id}`,
      paymentMethod: 'wallet',
      status: 'completed',
    });

    // Add offer
    const offer = addOfferToRequest(selectedRequest.id, {
      serviceRequestId: selectedRequest.id,
      professionalId: user.id,
      professionalName: user.name,
      amount: parseFloat(offerAmount),
      description: offerDescription,
      commissionPaid: commission,
    });

    if (offer) {
      toast.success("Teklifiniz gönderildi!");
      loadData(user.id);
      setIsOfferModalOpen(false);
    } else {
      toast.error("Teklif gönderilirken hata oluştu");
      // Refund commission if offer failed
      deductFromWallet(user.id, -commission);
    }

    setLoading(false);
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || "Bilinmiyor";
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
              Profesyonel Panel
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700 hidden md:block">Merhaba, {user.name}</span>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Çıkış
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Wallet Card */}
        <Card className="mb-8 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-6 h-6" />
                  <span className="text-emerald-100">Cüzdan Bakiyesi</span>
                </div>
                <p className="text-4xl font-bold">{walletBalance.toFixed(2)} TL</p>
                <p className="text-emerald-100 text-sm mt-1">
                  Teklif komisyonu: {commissionSettings.offerCommission} TL
                </p>
              </div>
              <Button
                onClick={() => setIsWalletModalOpen(true)}
                className="bg-white text-emerald-600 hover:bg-emerald-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Bakiye Yükle
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{serviceRequests.length}</p>
                <p className="text-sm text-gray-500">Açık Talepler</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Send className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{myOffers.length}</p>
                <p className="text-sm text-gray-500">Gönderilen Teklifler</p>
              </div>
            </CardContent>
          </Card>
          <Card className="col-span-2 md:col-span-1">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Wallet className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {myOffers.reduce((sum, o) => sum + o.commissionPaid, 0).toFixed(2)} TL
                </p>
                <p className="text-sm text-gray-500">Toplam Komisyon</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Balance Warning */}
        {walletBalance < commissionSettings.minWalletBalance && (
          <Card className="mb-8 border-amber-200 bg-amber-50">
            <CardContent className="p-4 flex items-center gap-4">
              <AlertCircle className="w-6 h-6 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Düşük Bakiye Uyarısı</p>
                <p className="text-sm text-amber-700">
                  Teklif vermek için minimum {commissionSettings.minWalletBalance} TL bakiye önerilir.
                </p>
              </div>
              <Button
                variant="outline"
                className="ml-auto border-amber-300 text-amber-700 hover:bg-amber-100"
                onClick={() => setIsWalletModalOpen(true)}
              >
                Yükle
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Service Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Açık Hizmet Talepleri</CardTitle>
            <CardDescription>
              Kategori: {user.category || "Tümü"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {serviceRequests.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                Şu anda açık hizmet talebi bulunmamaktadır.
              </p>
            ) : (
              <div className="space-y-4">
                {serviceRequests.map((request) => (
                  <Card key={request.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">
                              {getCategoryName(request.categoryId)}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(request.createdAt).toLocaleDateString('tr-TR')}
                            </span>
                          </div>
                          <p className="text-gray-700 mb-2">{request.description}</p>
                          <p className="text-sm text-gray-500">
                            Adres: {request.address}
                          </p>
                          {request.offers && request.offers.length > 0 && (
                            <p className="text-sm text-emerald-600 mt-2">
                              {request.offers.length} teklif verildi
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button
                            onClick={() => handleOpenOfferModal(request)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                            disabled={request.offers?.some(o => o.professionalId === user.id)}
                          >
                            {request.offers?.some(o => o.professionalId === user.id)
                              ? "Teklif Verildi"
                              : "Teklif Ver"}
                          </Button>
                          <p className="text-xs text-gray-500 text-center">
                            Komisyon: {commissionSettings.offerCommission} TL
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Offers */}
        {myOffers.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Gönderdiğim Teklifler</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {myOffers.map((offer) => (
                  <div key={offer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{offer.amount.toFixed(2)} TL</p>
                      <p className="text-sm text-gray-500">{offer.description}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(offer.createdAt).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                    <Badge
                      variant={offer.status === 'accepted' ? 'default' : 'secondary'}
                      className={offer.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' : ''}
                    >
                      {offer.status === 'pending' ? 'Beklemede' :
                       offer.status === 'accepted' ? 'Kabul Edildi' : 'Reddedildi'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Wallet Deposit Modal */}
      <WalletDepositModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        user={user}
        onSuccess={() => loadData(user.id)}
      />

      {/* Submit Offer Modal */}
      <Dialog open={isOfferModalOpen} onOpenChange={setIsOfferModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Teklif Ver</DialogTitle>
            <DialogDescription>
              Bu hizmet talebi için teklifinizi gönderin
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600">{selectedRequest.description}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offerAmount">Teklif Tutarı (TL)</Label>
                <Input
                  id="offerAmount"
                  type="number"
                  placeholder="Örn: 500"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="offerDescription">Açıklama</Label>
                <Textarea
                  id="offerDescription"
                  placeholder="Teklifiniz hakkında detay verin..."
                  value={offerDescription}
                  onChange={(e) => setOfferDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-emerald-700">Teklif Komisyonu</span>
                  <span className="font-medium text-emerald-800">
                    {commissionSettings.offerCommission} TL
                  </span>
                </div>
                <p className="text-xs text-emerald-600 mt-1">
                  Cüzdan bakiyenizden düşülecektir
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOfferModalOpen(false)}>
              İptal
            </Button>
            <Button
              onClick={handleSubmitOffer}
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={loading}
            >
              {loading ? "Gönderiliyor..." : "Teklifi Gönder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
