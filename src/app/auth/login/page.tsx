"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoginForm } from "./components/login-form";
import Cookies from "js-cookie";

export default function Page() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.email as HTMLInputElement).value;
    const password = (form.password as HTMLInputElement).value;
    const rememberMe = (form as HTMLFormElement & { remember_me_value?: boolean }).remember_me_value || false;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, remember_me: rememberMe }),
      });

      const response = await res.json();
      if (!res.ok) throw new Error(response?.message || "Invalid credentials");

      const data = response.data || {};
      const token = data.token;
      const institutionId = data.institution?.id;

      if (!token) {
        throw new Error("Token was not found in the server response.");
      }

      localStorage.setItem("user_data", JSON.stringify(data));
      Cookies.set("token", token, { expires: 1, path: "/" });
      if (institutionId) Cookies.set("tenant", institutionId, { expires: 1, path: "/" });

      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remember_me");
      }

      toast.success("Login successful!");
      router.push("/admin");
      router.refresh();

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      console.error("Login Error:", err);
      toast.error("Login failed!", { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-[#3b0764] via-[#3b0764] via-40% to-black to-70%">
      <div className="hidden md:flex absolute inset-y-0 left-0 w-[70%] items-center overflow-hidden select-none pointer-events-none">
        <Image
          src="/login_bg.svg"
          alt="Clasenna Background"
          width={1400}
          height={900}
          className="w-full h-full object-cover object-[-150px_center] opacity-80"
        />
      </div>
      <div className="relative z-10 flex min-h-screen justify-end">
        <div className="w-[450px] lg:w-[550px] h-screen bg-gradient-to-b from-[#3b0764] via-[#3b0764] via-40% to-black to-70% flex items-center px-12 relative shadow-[-100px_0px_120px_10px_rgba(0,0,0,0.9)] border-l border-white/5">
          <div className="w-full">
            <LoginForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
