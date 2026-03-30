"use client"

import {
  type LucideIcon,
} from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function NavProjects({
  projects,
}: {
  projects: {
    title: string
    url: string
    icon: LucideIcon
    isActive: boolean
  }[]
}) {
  const { isMobile } = useSidebar()

  return (
    // 👇 1. HAPUS class "group-data-[collapsible=icon]:hidden" di sini 👇
    <SidebarGroup>

      {/* Teks "Highlight" ini akan otomatis disembunyikan oleh template saat sidebar mengecil */}
      <SidebarGroupLabel>Highlight</SidebarGroupLabel>

      <SidebarMenu>
        {projects.map((item) => (
          <SidebarMenuItem key={item.title}>
            {/* 👇 2. Tambahkan tooltip={item.title} agar namanya melayang saat di-hover pada mode icon 👇 */}
            <SidebarMenuButton asChild tooltip={item.title}>
              <a
                href={item.url}
                className={cn(
                  "flex items-center gap-2 rounded-md hover:bg-white/10 transition-colors",
                  item.isActive && "bg-purple-600 font-medium text-white hover:bg-purple-700"
                )}
              >
                <item.icon className="size-4 flex-shrink-0" />
                <span>{item.title}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}