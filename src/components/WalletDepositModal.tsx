"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  updateWalletBalance,
  addTransaction,
  type User
} from "@/lib/store";
import { toast } from "sonner";
import { CreditCard, Building2, Wallet, Copy, Check } from "lucide-react";

interface WalletDepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSuccess: () => void;
}

const BANK_ACCOUNTS = {
  iban: "TR12 0001 0000 0000 0000 0000 00",
  bankName: "Hizmetia Bankası",
  accountName: "HİZMETİA TEKNOLOJİ A.Ş.",
  accountNumber: "1234567890",
};

const QUICK_AMOUNTS = [50, 100, 250, 500, 1000];

export default function WalletDepositModal({
  isOpen,
  onClose,
  user,
  onSuccess
}: WalletDepositModalProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'eft'>('credit_card');

  // Credit card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const handleCopyIban = () => {
    navigator.clipboard.writeText(BANK_ACCOUNTS.iban.replace(/\s/g, ''));
    setCopied(true);
    toast.success("IBAN kopyalandı");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreditCardPayment = async () => {
    if (!amount || parseFloat(amount) < 10) {
      toast.error("Minimum yükleme tutarı 10 TL'dir");
      return;
    }

    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
      toast.error("Lütfen tüm kart bilgilerini doldurun");
      return;
    }

    setLoading(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // In production, this would call the Param POS API
    // For demo, we'll simulate a successful payment
    const depositAmount = parseFloat(amount);

    updateWalletBalance(user.id, depositAmount);

    addTransaction({
      type: 'wallet_deposit',
      userId: user.id,
      userName: user.name,
      amount: depositAmount,
      description: `Cüzdan yüklemesi - Kredi Kartı`,
      paymentMethod: 'credit_card',
      status: 'completed',
    });

    toast.success(`${depositAmount.toFixed(2)} TL cüzdanınıza yüklendi!`);
    setLoading(false);
    onSuccess();
    onClose();
    resetForm();
  };

  const handleBankTransferRequest = async () => {
    if (!amount || parseFloat(amount) < 10) {
      toast.error("Minimum yükleme tutarı 10 TL'dir");
      return;
    }

    setLoading(true);

    // Create pending transaction
    addTransaction({
      type: 'wallet_deposit',
      userId: user.id,
      userName: user.name,
      amount: parseFloat(amount),
      description: `Cüzdan yüklemesi - EFT/Havale (Onay Bekliyor)`,
      paymentMethod: 'eft',
      status: 'pending',
    });

    toast.success("Transfer talimatı oluşturuldu. Ödemeniz onaylandıktan sonra bakiyenize eklenecektir.");
    setLoading(false);
    onClose();
    resetForm();
  };

  const resetForm = () => {
    setAmount("");
    setCardNumber("");
    setCardName("");
    setCardExpiry("");
    setCardCvv("");
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-600" />
            Cüzdana Para Yükle
          </DialogTitle>
          <DialogDescription>
            Teklif vermek için cüzdanınıza bakiye yükleyin
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Amount Selection */}
          <div className="space-y-2">
            <Label>Yüklenecek Tutar (TL)</Label>
            <div className="flex gap-2 flex-wrap">
              {QUICK_AMOUNTS.map((amt) => (
                <Button
                  key={amt}
                  type="button"
                  variant={amount === amt.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAmount(amt.toString())}
                  className={amount === amt.toString() ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                >
                  {amt} TL
                </Button>
              ))}
            </div>
            <Input
              type="number"
              placeholder="Veya farklı tutar girin"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="10"
            />
          </div>

          {/* Payment Method Tabs */}
          <Tabs defaultValue="credit_card" onValueChange={(v) => setPaymentMethod(v as 'credit_card' | 'eft')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="credit_card" className="gap-2">
                <CreditCard className="w-4 h-4" />
                Kredi Kartı
              </TabsTrigger>
              <TabsTrigger value="eft" className="gap-2">
                <Building2 className="w-4 h-4" />
                EFT / Havale
              </TabsTrigger>
            </TabsList>

            {/* Credit Card Tab */}
            <TabsContent value="credit_card" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Kart Numarası</Label>
                <Input
                  id="cardNumber"
                  placeholder="0000 0000 0000 0000"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength={19}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardName">Kart Üzerindeki İsim</Label>
                <Input
                  id="cardName"
                  placeholder="AD SOYAD"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardExpiry">Son Kullanma</Label>
                  <Input
                    id="cardExpiry"
                    placeholder="AA/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    maxLength={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardCvv">CVV</Label>
                  <Input
                    id="cardCvv"
                    placeholder="000"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                    maxLength={4}
                    type="password"
                  />
                </div>
              </div>

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={handleCreditCardPayment}
                disabled={loading || !amount}
              >
                {loading ? "İşleniyor..." : `${amount || '0'} TL Öde`}
              </Button>
            </TabsContent>

            {/* Bank Transfer Tab */}
            <TabsContent value="eft" className="space-y-4 mt-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Banka</span>
                    <span className="font-medium">{BANK_ACCOUNTS.bankName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Hesap Sahibi</span>
                    <span className="font-medium">{BANK_ACCOUNTS.accountName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">IBAN</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">{BANK_ACCOUNTS.iban}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyIban}
                        className="h-8 w-8 p-0"
                      >
                        {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-sm text-amber-800">
                  <strong>Önemli:</strong> Transfer açıklamasına kullanıcı ID'nizi yazın: <code className="bg-amber-100 px-1 rounded">{user.id}</code>
                </p>
              </div>

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={handleBankTransferRequest}
                disabled={loading || !amount}
              >
                {loading ? "İşleniyor..." : "Transfer Talimatını Onayla"}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                EFT işlemleri anında, havale işlemleri 1-2 iş günü içinde onaylanır.
              </p>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
