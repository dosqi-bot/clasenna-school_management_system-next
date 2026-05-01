"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2Icon } from "lucide-react";
import { env } from "process";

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
    (form as HTMLFormElement & { remember_me_value?: boolean }).remember_me_value = rememberMe;

    if (onSubmit) onSubmit(e);
  };

  return (
    <div
      className={cn("flex flex-col justify-around min-h-screen w-full p-10", className)}
      {...props}
    >
      <Image src="/Clasenna.png" alt="Clasenna" width={140} height={48} className="w-35 h-auto" />
      <div>
        <div className="mt-10 mb-5 grid gap-2">
          <h2 className="text-3xl font-bold leading-tight tracking-tighter text-white">
            Hello, Admin.
          </h2>
          <p className="mt-2 text-muted-foreground text-white text-[16px]">
            Sign in to Clasenna Institution CRM to start managing school
            resources.
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Enter email.."
              required
              className="h-12 bg-white/5 text-white border-none px-4"
            />
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password.."
                required
                className="h-12 bg-white/5 text-white border-none px-4"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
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
            Forgot password?{" "}
            <a href={registerPath} className="font-bold">
              Click here
            </a>
          </div>
        </form>
      </div>
      <div className="text-center text-white text-sm font-thin">
        Copyright © {new Date().getFullYear()} Clasenna. All rights reserved. {process.env.NEXT_PUBLIC_VERSION}
      </div>
    </div>
  );
}
