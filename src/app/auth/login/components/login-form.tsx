"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Loader2Icon } from "lucide-react";
import Cookies from "js-cookie";

type LoginFormProps = {
  className?: string;
  registerPath?: string;
  forgotPasswordPath?: string;
  loading?: boolean;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
};

export function LoginForm({
  className,
  registerPath = "/auth/register",
  forgotPasswordPath = "/forgot-password",
  loading = false,
  onSubmit,
  ...props
}: LoginFormProps) {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("remember_me", String(rememberMe));
    (form as any).remember_me_value = rememberMe;

    if (onSubmit) onSubmit(e);
  };

  return (
    <div
      className={cn("flex flex-col justify-around min-h-screen w-full p-10", className)}
      {...props}
    >
      <img src="/Clasenna.png" alt="" className="w-35" />
      <div>
        <div className="mt-10 mb-5 grid gap-2">
          <h2 className="text-3xl font-bold leading-tight tracking-tighter text-white">
            Haloo, Admin.
          </h2>
          <p className="mt-2 text-muted-foreground text-white text-[16px]">
            Masuk ke CRM Institusi Clasenna untuk mulai mengelola sumber daya
            sekolah.
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Masukkan email.."
              required
              className="h-12 bg-white/5 text-white border-none px-4"
            />
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan Password.."
                required
                className="h-12 bg-white/5 text-white border-none px-4"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-blue-900 to-purple-800"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                "Login"
              )}
            </Button>
          </div>
          <div className="mt-4 text-center text-sm text-white">
            Lupa password?{" "}
            <a href={registerPath} className="font-bold">
              Klik disini
            </a>
          </div>
        </form>
      </div>
      <div className="text-center text-white text-sm font-thin">
        v1.0.0 @tetrabit
      </div>
    </div>
  );
}
