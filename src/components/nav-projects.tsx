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
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Highlight</SidebarGroupLabel>

      <SidebarMenu>
        {projects.map((item) => (
          <SidebarMenuItem key={item.title}>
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
