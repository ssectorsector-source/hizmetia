"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authenticateUser, setCurrentUser } from "@/lib/store";
import { toast } from "sonner";

export default function GirisPage() {
  const router = useRouter();
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPassword, setCustomerPassword] = useState("");
  const [proEmail, setProEmail] = useState("");
  const [proPassword, setProPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const user = authenticateUser(customerEmail, customerPassword);
    if (user && user.type === 'customer') {
      setCurrentUser(user);
      toast.success("Giriş başarılı!");
      router.push("/");
    } else {
      toast.error("Email veya şifre hatalı");
    }
    setLoading(false);
  };

  const handleProLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const user = authenticateUser(proEmail, proPassword);
    if (user && user.type === 'professional') {
      setCurrentUser(user);
      toast.success("Giriş başarılı!");
      router.push("/profesyonel/panel");
    } else {
      toast.error("Email veya şifre hatalı");
    }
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
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Giriş Yap</CardTitle>
              <CardDescription>Hesabınıza giriş yapın</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="customer" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="customer">Müşteri</TabsTrigger>
                  <TabsTrigger value="professional">Profesyonel</TabsTrigger>
                </TabsList>

                <TabsContent value="customer" className="mt-6">
                  <form onSubmit={handleCustomerLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer-email">Email</Label>
                      <Input
                        id="customer-email"
                        type="email"
                        placeholder="ornek@email.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-password">Şifre</Label>
                      <Input
                        id="customer-password"
                        type="password"
                        placeholder="••••••••"
                        value={customerPassword}
                        onChange={(e) => setCustomerPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                      {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
                    </Button>
                  </form>
                  <p className="text-center text-sm text-gray-500 mt-4">
                    Hesabınız yok mu?{" "}
                    <Link href="/kayit" className="text-emerald-600 hover:underline">
                      Kayıt Olun
                    </Link>
                  </p>
                </TabsContent>

                <TabsContent value="professional" className="mt-6">
                  <form onSubmit={handleProLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="pro-email">Email</Label>
                      <Input
                        id="pro-email"
                        type="email"
                        placeholder="ornek@email.com"
                        value={proEmail}
                        onChange={(e) => setProEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pro-password">Şifre</Label>
                      <Input
                        id="pro-password"
                        type="password"
                        placeholder="••••••••"
                        value={proPassword}
                        onChange={(e) => setProPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                      {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
                    </Button>
                  </form>
                  <p className="text-center text-sm text-gray-500 mt-4">
                    Profesyonel hesabınız yok mu?{" "}
                    <Link href="/profesyonel/kayit" className="text-emerald-600 hover:underline">
                      Kayıt Olun
                    </Link>
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
