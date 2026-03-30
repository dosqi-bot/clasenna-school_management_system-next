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

      const data = response.data || {};
      const token = response.token || data.token || response.access_token;

      if (!token) {
        throw new Error("Token tidak ditemukan dalam respon server.");
      }
      localStorage.setItem("user_data", JSON.stringify(data));
      Cookies.set("token", token, { expires: 1, path: "/" });

      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remember_me");
      }

      toast.success("Login Berhasil!");
      router.push("/admin");
      router.refresh();

    } catch (err: any) {
      console.error("Login Error:", err);
      toast.error("Login Gagal!", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    // Background utama menggunakan gradasi yang sudah disepakati
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-[#3b0764] via-[#3b0764] via-40% to-black to-70%">

      {/* 1. Background SVG: Digeser ke kiri sedikit agar highlight putih lebih ke tengah */}
      <div className="hidden md:flex absolute inset-y-0 left-0 w-[70%] items-center overflow-hidden select-none pointer-events-none">
        <img
          src="/login_bg.svg"
          alt="Clasenna Background"
          // object-left-1/4 akan mendorong gambar sedikit ke kiri
          className="w-full h-full object-cover object-[-150px_center] opacity-80"
        />
      </div>

      {/* 2. Container Panel Login */}
      <div className="relative z-10 flex min-h-screen justify-end">
        {/* - bg-[#3b0764]: Warna ungu solid (tidak transparan)
            - shadow-[-80px_0px_100px_rgba(0,0,0,0.8)]: Bayangan hitam besar ke arah kiri 
            - border-l: Garis tipis untuk memberi kesan kedalaman (depth)
        */}
        <div className="w-[450px] lg:w-[550px] h-screen bg-gradient-to-b from-[#3b0764] via-[#3b0764] via-40% to-black to-70% flex items-center px-12 relative shadow-[-100px_0px_120px_10px_rgba(0,0,0,0.9)] border-l border-white/5">
          <div className="w-full">
            <LoginForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}