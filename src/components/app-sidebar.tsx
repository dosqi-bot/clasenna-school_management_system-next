"use client";

import * as React from "react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavProjects } from "./nav-projects";
import { Building2, LogOut } from "lucide-react"; // Import icon logout

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  sidebar: {
    institution?: any;
    navMain: any;
    projects: any;
    user: any;
  };
}

export function AppSidebar({ sidebar, ...props }: AppSidebarProps) {
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.clear();
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      window.location.href = "/auth/login";
    }
  };

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenuButton
          size="lg"
          className="hover:bg-white/10 text-white data-[state=open]:bg-transparent"
        >
          {/* Logo / Judul */}
          <div className="grid flex-1 text-left leading-tight">
            <span className="truncate font-bold text-2xl italic font-serif">
              Clasenna
            </span>
            <span className="truncate text-[10px] text-white/50">
              v1.0.0 @tetrabit
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarHeader>

      <SidebarContent>
        {sidebar?.projects?.length >= 1 && (
          <NavProjects projects={sidebar.projects} />
        )}
        {sidebar?.navMain?.length >= 1 && <NavMain items={sidebar.navMain} />}
      </SidebarContent>

      <SidebarFooter className="p-4">
        {/* 👇 KOTAK BUSINESS PLAN (Sesuai Figma) */}


        {/* Tombol Logout Manual agar mirip Figma */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-white/70 hover:text-white hover:bg-white/10 p-2 rounded-md transition-colors w-full"
        >
          <LogOut className="size-4" />
          <span className="text-sm font-medium">Logout</span>
        </button>

        {/* User Nav (Disembunyikan atau ditaruh di Header sesuai Figma, tapi biarkan disini sebagai opsi) */}
        {/* <NavUser user={sidebar?.user} handleLogout={handleLogout} /> */}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}