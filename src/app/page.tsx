"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { getCategories, getCurrentUser, logout, type Category } from "@/lib/store";
import { ArrowRight, Search, Menu, X, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadCategories = () => {
      const cats = getCategories().filter(c => c.isActive);
      setCategories(cats);
    };

    loadCategories();
    setCurrentUser(getCurrentUser());

    // Her 5 saniyede kategorileri yenile (senkronizasyon için)
    const interval = setInterval(loadCategories, 5000);

    // Sayfa görünür olduğunda yenile
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadCategories();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    toast.success("Başarıyla çıkış yapıldı");
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      router.push(`/hizmet-al?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  const popularServices = ["Boya", "Elektrik", "Tesisat", "Tadilat", "Temizlik"];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Banner */}
      <div className="bg-emerald-600 text-white text-center py-2 text-sm">
        Profesyonel misiniz?{" "}
        <Link href="/profesyonel/kayit" className="underline font-medium">
          Ücretsiz kaydolun
        </Link>
      </div>

      {/* Header */}
      <header className="border-b sticky top-0 bg-white z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            <span className="text-gray-900">HIZ</span>
            <span className="text-emerald-600">MET</span>
            <span className="text-amber-500">I</span>
            <span className="text-gray-900">A</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/hizmet-al" className="text-gray-700 hover:text-emerald-600 font-medium">
              Hizmet Al
            </Link>
            {currentUser ? (
              <>
                <span className="text-gray-700">Merhaba, {currentUser.name}</span>
                <Button variant="outline" onClick={handleLogout}>
                  Çıkış Yap
                </Button>
              </>
            ) : (
              <>
                <Link href="/giris" className="text-gray-700 hover:text-emerald-600 font-medium">
                  Giriş Yap
                </Link>
                <Link href="/profesyonel/kayit">
                  <Button variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50">
                    Profesyonel Kaydı
                  </Button>
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
              <Link
                href="/hizmet-al"
                className="text-gray-700 hover:text-emerald-600 font-medium py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Hizmet Al
              </Link>
              {currentUser ? (
                <>
                  <span className="text-gray-700 py-2">Merhaba, {currentUser.name}</span>
                  <Button variant="outline" onClick={() => { handleLogout(); setMobileMenuOpen(false); }}>
                    Çıkış Yap
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/giris"
                    className="text-gray-700 hover:text-emerald-600 font-medium py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Giriş Yap
                  </Link>
                  <Link href="/profesyonel/kayit" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full border-emerald-600 text-emerald-600 hover:bg-emerald-50">
                      Profesyonel Kaydı
                    </Button>
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Güvenilir profesyoneller ile tanışmanın en kolay yolu
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            İhtiyacınızı tanımlayın, size uygun profesyonellerden teklifler alın
          </p>

          {/* Search Box */}
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <Input
                placeholder="Örn: Boya, Tadilat, Temizlik..."
                className="pl-12 h-14 text-lg border-gray-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button
              className="h-14 px-6 bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSearch}
            >
              <ArrowRight size={24} />
            </Button>
          </div>

          {/* Popular Services */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-gray-500">Popüler:</span>
            {popularServices.map((service) => (
              <Link
                key={service}
                href={`/hizmet-al?search=${encodeURIComponent(service)}`}
                className="text-gray-700 hover:text-emerald-600 font-medium"
              >
                {service}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Image */}
      <section className="container mx-auto px-4 mb-16">
        <div className="rounded-2xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=600&fit=crop"
            alt="Modern ev"
            className="w-full h-64 md:h-96 object-cover"
          />
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Tüm Hizmet Kategorileri
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const cats = getCategories().filter(c => c.isActive);
              setCategories(cats);
              toast.success("Kategoriler yenilendi");
            }}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Yenile
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category) => (
            <Link key={category.id} href={`/hizmet-al?category=${category.id}`}>
              <Card className="group cursor-pointer hover:shadow-lg transition-shadow overflow-hidden">
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop';
                    }}
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-emerald-600 text-white py-16 mt-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Profesyonel misiniz?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Hizmetia'ya katılın ve binlerce müşteriye ulaşın
          </p>
          <Link href="/profesyonel/kayit">
            <Button size="lg" variant="secondary" className="bg-white text-emerald-600 hover:bg-gray-100">
              Ücretsiz Kayıt Olun
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-2xl font-bold">
              <span className="text-white">HIZ</span>
              <span className="text-emerald-500">MET</span>
              <span className="text-amber-500">I</span>
              <span className="text-white">A</span>
            </div>
            <nav className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
              <Link href="/hizmet-al" className="hover:text-white">Hizmet Al</Link>
              <Link href="/profesyonel/kayit" className="hover:text-white">Profesyonel Ol</Link>
              <Link href="/giris" className="hover:text-white">Giriş Yap</Link>
              <Link href="/kayit" className="hover:text-white">Kayıt Ol</Link>
            </nav>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
            © 2026 Hizmetia. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </div>
  );
}
