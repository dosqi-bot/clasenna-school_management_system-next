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
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-purple-950 to-black">
      <div className="hidden md:flex absolute inset-0 items-center justify-start px-8">
        <img
          src="/bgText.png"
          alt="Background Text"
          className="w-[900px] max-w-full object-contain"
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
