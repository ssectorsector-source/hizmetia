"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCategories, getCurrentUser, addServiceRequest, type Category } from "@/lib/store";
import { toast } from "sonner";

function HizmetAlContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const currentUser = getCurrentUser();

  useEffect(() => {
    const allCategories = getCategories().filter(c => c.isActive);
    setCategories(allCategories);

    // Check for category param in URL
    const categoryId = searchParams.get('category');
    const searchTerm = searchParams.get('search');

    if (categoryId) {
      const foundCat = allCategories.find(c => c.id === categoryId);
      if (foundCat) {
        setSelectedCategory(foundCat.id);
      }
    } else if (searchTerm) {
      const foundCat = allCategories.find(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (foundCat) {
        setSelectedCategory(foundCat.id);
      }
    }

    // Pre-fill phone if user is logged in
    if (currentUser) {
      setPhone(currentUser.phone || "");
    }
  }, [searchParams, currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!selectedCategory) {
      toast.error("Lütfen bir kategori seçin");
      setLoading(false);
      return;
    }

    if (!currentUser) {
      toast.error("Hizmet talebi oluşturmak için giriş yapmalısınız");
      router.push("/giris");
      setLoading(false);
      return;
    }

    addServiceRequest({
      userId: currentUser.id,
      categoryId: selectedCategory,
      description,
      address,
      phone,
    });

    toast.success("Hizmet talebiniz oluşturuldu! Profesyoneller sizinle iletişime geçecek.");
    router.push("/");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            <span className="text-gray-900">HIZ</span>
            <span className="text-emerald-600">MET</span>
            <span className="text-amber-500">I</span>
            <span className="text-gray-900">A</span>
          </Link>
          <nav className="flex items-center gap-4">
            {currentUser ? (
              <span className="text-gray-700">Merhaba, {currentUser.name}</span>
            ) : (
              <Link href="/giris">
                <Button variant="outline">Giriş Yap</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Hizmet Talebi Oluştur</CardTitle>
              <CardDescription>İhtiyacınızı tanımlayın, profesyonellerden teklif alın</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="category">Hizmet Kategorisi</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kategori seçin" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Hizmet Detayları</Label>
                  <Textarea
                    id="description"
                    placeholder="İhtiyacınızı detaylı olarak açıklayın. Örn: 3+1 dairemde iç cephe boyası yaptırmak istiyorum. Tavanlar dahil toplam 120 m2 alan."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adres</Label>
                  <Input
                    id="address"
                    type="text"
                    placeholder="Hizmetin yapılacağı adres"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="05XX XXX XX XX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                  {loading ? "Gönderiliyor..." : "Hizmet Talebi Oluştur"}
                </Button>
              </form>

              {!currentUser && (
                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    Hizmet talebi oluşturmak için{" "}
                    <Link href="/giris" className="font-medium underline">
                      giriş yapmalısınız
                    </Link>{" "}
                    veya{" "}
                    <Link href="/kayit" className="font-medium underline">
                      hesap oluşturmalısınız
                    </Link>
                    .
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category Cards */}
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-6">Tüm Kategoriler</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    selectedCategory === cat.id
                      ? "border-emerald-600 bg-emerald-50"
                      : "border-gray-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{cat.name}</div>
                  <div className="text-sm text-gray-500 mt-1 line-clamp-2">{cat.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HizmetAlPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>}>
      <HizmetAlContent />
    </Suspense>
  );
}
