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
import { Loader2Icon } from "lucide-react";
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
      className={cn("flex flex-col gap-6 w-full p-10", className)}
      {...props}
    >
      <img src="/Clasenna.png" alt="" className="w-28" />
      <div className="mt-10 grid gap-2">
        <h2 className="text-3xl font-bold leading-tight tracking-tighter text-white">
          Haloo, Admin.
        </h2>
        <p className="text-xl font-thin text-muted-foreground text-white">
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
            className="h-10 bg-white/5 text-white border-none"
          />
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Masukkan Password.."
            required
            className="h-10 bg-white/5 text-white border-none"
          />

          <Button
            type="submit"
            className="w-full h-10 bg-gradient-to-r from-blue-900 to-purple-800"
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
      <div className="text-center text-white text-sm font-thin">
        v1.0.0 @tetrabit
      </div>
    </div>
  );
}
