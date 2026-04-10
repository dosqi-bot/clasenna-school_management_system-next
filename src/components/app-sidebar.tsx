"use client";

import * as React from "react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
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
import { LogOut, Hexagon } from "lucide-react";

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
    <Sidebar collapsible="icon" {...props}
      className="bg-[#1a0b2e] md:bg-transparent border-r border-white/10"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="hover:bg-white/10 text-white data-[state=open]:bg-transparent"
            >
              {/* <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
                <Hexagon className="size-6 text-purple-400" />
              </div> */}
              <div className="grid flex-1 text-left leading-tight">
                <img src="/Clasenna.png" alt="Clasenna" className="w-24 mb-1" />
                <span className="truncate text-[10px] text-white/50">
                  v1.0.0 @tetrabit
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {sidebar?.projects?.length >= 1 && (
          <NavProjects projects={sidebar.projects} />
        )}
        {sidebar?.navMain?.length >= 1 && <NavMain items={sidebar.navMain} />}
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