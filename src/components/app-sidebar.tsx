"use client";

import * as React from "react";
import { NavMain } from "@/components/nav-main";
import Image from "next/image";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { NavProjects } from "./nav-projects";
import { LogOut } from "lucide-react";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  sidebar?: Partial<{
    institution?: unknown;
    navMain: unknown[];
    projects: unknown[];
    user: unknown;
  }> | null;
}

export function AppSidebar({ sidebar, ...props }: AppSidebarProps) {
  const projects = Array.isArray(sidebar?.projects) ? sidebar.projects : [];
  const navMain = Array.isArray(sidebar?.navMain) ? sidebar.navMain : [];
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
    <Sidebar collapsible="icon" {...props}
      className="bg-[#1a0b2e] md:bg-transparent border-r border-white/10 pt-2 pb-4"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="hover:bg-white/10 text-white data-[state=open]:bg-transparent"
            >
              <div className="grid flex-1 text-left leading-tight">
                <Image src="/Clasenna.png" alt="Clasenna" width={96} height={32} className="w-24 mb-1 h-auto" />
                <span className="truncate text-[10px] text-white/50">
                  {process.env.NEXT_PUBLIC_VERSION}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {projects.length >= 1 && <NavProjects projects={projects as any} />}
        {navMain.length >= 1 && <NavMain items={navMain as any} />}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip="Logout"
              className="text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <LogOut className="size-5" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
