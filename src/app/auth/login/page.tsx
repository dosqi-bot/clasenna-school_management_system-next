"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoginForm } from "./components/login-form";
import { loginHandler } from "./handler";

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
      const { data } = await loginHandler({
        email,
        password,
        remember_me: rememberMe,
      });

      localStorage.setItem("user_data", JSON.stringify(data));

      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      } else {
        localStorage.removeItem("remember_me");
      }

      router.push("/");
    } catch (err: any) {
      toast.error("Login unsuccessful!", { description: err.message });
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
