"use client"

import { usePathname } from "next/navigation"
import { ChevronRight, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const pathname = usePathname()

  // Fungsi helper untuk cek URL aktif (termasuk sub-halaman)
  // Contoh: menu "/admin/institutions" tetap aktif saat buka "/admin/institutions/add"
  function isLinkActive(href: string) {
    if (!href || href === "#") return false

    // Normalisasi: hilangkan trailing slash
    const cleanPath = pathname.replace(/\/$/, "")
    const cleanHref = href.replace(/\/$/, "")

    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`)
  }

  // --- STYLE KHUSUS: Paksa Warna Ungu ---
  // Gunakan '!' (important) agar tidak tertimpa style default sidebar
  const activeStyle = "!bg-purple-600 !text-white hover:!bg-purple-700 hover:!text-white"

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          // Cek apakah item ini aktif
          const isActive = isLinkActive(item.url)

          // Cek apakah punya sub-menu
          const hasSubItems = item.items && item.items.length > 0

          // Cek apakah salah satu anaknya aktif (untuk auto-open dropdown)
          const isChildActive = hasSubItems
            ? item.items?.some((sub) => isLinkActive(sub.url))
            : false

          // 1. RENDER ITEM TUNGGAL (Tanpa Dropdown)
          if (!hasSubItems) {
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  // Kita pasang isActive agar shadcn tau statenya, 
                  // tapi kita juga pasang className manual untuk warnanya.
                  isActive={isActive}
                  className={cn(isActive && activeStyle)}
                >
                  <a href={item.url}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          }

          // 2. RENDER ITEM DENGAN DROPDOWN
          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={isActive || isChildActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={isActive}
                    className={cn(isActive && activeStyle)}
                  >
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const isSubActive = isLinkActive(subItem.url)
                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            isActive={isSubActive}
                            className={cn(isSubActive && activeStyle)}
                          >
                            <a href={subItem.url}>
                              <span>{subItem.title}</span>
                            </a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}