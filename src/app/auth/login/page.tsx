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

  const textChunks = [
    "PENGALAMAN BELAJAR",
    "TERBAIK BERSAMA",
    "CLASENNA.",
    "MARI WUJUDKAN"
  ];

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
    <div className="relative w-full min-h-screen overflow-hidden  bg-gradient-to-b from-purple-950 to-black">
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes marquee-left {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          @keyframes marquee-right {
            0% { transform: translateX(-50%); }
            100% { transform: translateX(0%); }
          }
          .animate-marquee-left {
            animation: marquee-left 60s linear infinite;
            will-change: transform;
          }
          .animate-marquee-right {
            animation: marquee-right 60s linear infinite;
            will-change: transform;
          }
          .text-outline {
            /* Garis lebih tipis & opacity sangat rendah agar elegan */
            -webkit-text-stroke: 1px rgba(255, 255, 255, 0.12); 
            color: transparent; 
          }
        `
      }} />


      <div className="hidden md:flex absolute inset-0 flex-col items-start justify-center overflow-hidden select-none pointer-events-none -ml-8">
        <div className="flex flex-col justify-center w-full h-[65vh] overflow-hidden py-10">
          {[...Array(30)].map((_, rowIndex) => {


            const highlightIndex = (rowIndex + 3) % textChunks.length;

            return (

              <div key={rowIndex} className="flex whitespace-nowrap mb-4 opacity-90">
                <div className={rowIndex % 2 === 0 ? "animate-marquee-left flex" : "animate-marquee-right flex"}>


                  {[...Array(12)].map((_, colIndex) => (
                    <div
                      key={colIndex}

                      className="text-xl lg:text-[26px] font-bold tracking-wide mx-2 flex items-center gap-2.5 uppercase leading-none"
                    >
                      {textChunks.map((chunk, chunkIndex) => (
                        <span
                          key={chunkIndex}
                          className={
                            chunkIndex === highlightIndex
                              ? "text-white"
                              : "text-outline"
                          }
                        >
                          {chunk}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="relative z-10 flex min-h-screen justify-end">
        <div className="w-150 h-screen bg-gradient-to-b from-purple-950 to-black flex items-center px-12 shadow-2xl">
          <LoginForm onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  );
}