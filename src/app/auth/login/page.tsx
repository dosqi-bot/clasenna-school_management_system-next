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

      // 1. Simpan ke LocalStorage (Untuk kebutuhan data user di browser)
      localStorage.setItem("user_data", JSON.stringify(data));

      // 2. [WAJIB] Simpan Token ke COOKIE (Agar Middleware bisa baca)
      // "expires: 1" artinya expired dalam 1 hari. Sesuaikan jika butuh lebih lama.
      Cookies.set("token", token, { expires: 1, path: "/" });

      // Opsi Alternatif jika Cookies.set gagal (Native JS):
      // document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;

      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remember_me");
      }

      toast.success("Login Berhasil!");

      // Redirect ke Dashboard (umumnya dashboard, bukan users)
      router.push("/admin");
      router.refresh(); // Refresh agar layout server component mendeteksi cookie baru

    } catch (err: any) {
      console.error("Login Error:", err);
      toast.error("Login Gagal!", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-purple-950 to-black">
      {/* 👇 UBAH DI SINI:
          1. Hapus 'px-8' (agar tidak ada jarak di kiri)
          2. Tambahkan '-ml-24' (atau angka lain) untuk menarik gambar ke kiri
      */}
      <div className="hidden md:flex absolute inset-0 items-center justify-start -ml-24">
        <img
          src="/login-bg.png"
          alt="Background Text"
          className="w-[1100px] max-w-full object-contain"
        />
      </div>

      <div className="relative z-10 flex min-h-screen justify-end">
        <div className="w-150 h-screen bg-gradient-to-b from-purple-950 to-black flex items-center px-12 shadow-2xl">
          <LoginForm onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  );
}