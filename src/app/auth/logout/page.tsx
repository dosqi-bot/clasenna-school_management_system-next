"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Hapus token atau data login dari localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redirect ke halaman login
    router.replace("/auth/login");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-700">Logging out...</h2>
        <p className="text-gray-500 mt-2">Please wait a moment.</p>
      </div>
    </div>
  );
}
