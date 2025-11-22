"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoginForm } from "./components/login-form";
import { loginHandler } from "./handler";
import Cookies from "js-cookie"; 

export default function Page() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.email as HTMLInputElement).value;
    const password = (form.password as HTMLInputElement).value;
    const rememberMe = (form as any).remember_me_value || false;

    setLoading(true);
    try {
      const response = await loginHandler({
        email,
        password,
        remember_me: rememberMe,
      });

    
      console.log(">>> RESPONSE LOGIN DARI BACKEND:", response);

      const data = response.data || {};
      const token = response.token || data.token || response.access_token;

      if (!token) {
        throw new Error("Token tidak ditemukan dalam respon server.");
      }

      const cookieOptions = {
        expires: rememberMe ? 7 : 1, 
        secure: window.location.protocol === 'https:', 
        sameSite: 'Lax' as const 
      };

 
      Cookies.set("token", token, cookieOptions);

     
      const tenantId = 
        data.tenant_id ||          
        data.user?.tenant_id ||   
        data.tenant?.id ||        
        response.tenant_id;       

      if (tenantId) {
        Cookies.set("tenant", tenantId, cookieOptions);
        console.log("✅ Tenant ID Berhasil Disimpan:", tenantId);
      } else {
        console.error("❌ Tenant ID Masih Kosong! Mohon screenshot console log ini dan kirim ke Backend.");
        // Jangan di-hardcode "1" lagi agar kita tahu kalau masih error
      }

      localStorage.setItem("user_data", JSON.stringify(data));
      
      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remember_me");
      }

      toast.success("Login Berhasil!");
      router.push("/admin/users"); 
      router.refresh(); 

    } catch (err: any) {
      console.error("Login Error:", err);
      toast.error("Login Gagal!", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}