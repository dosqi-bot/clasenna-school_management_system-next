"use client";

import { NavMain } from "@/components/nav-main";
import {
  Command,
  GalleryVerticalEnd,
  Layers,
  LayoutGrid,
  Split,
  UserRound,
} from "lucide-react";

interface UserData {
  id: string;
  name: string;
  email: string;
}

export function getSidebar(pathname: string, user?: UserData) {
  return {
    user: {
      name: user?.name ?? "Guest",
      email: user?.email ?? "-",
      avatar: "/avatars/shadcn.jpg",
    },
    projects: [
      {
        title: "Dashboard",
        url: "/",
        icon: LayoutGrid,
        isActive: pathname === "/",
      },
      {
        title: "User",
        url: "/admin/users",
        icon: UserRound,
        isActive: pathname === "/admin/users",
      },
            {
        title: "Role",
        url: "/admin/roles",
        icon: UserRound,
        isActive: pathname === "/admin/roles",
      },
    ],
    navMain: [],
    // # For Sub Menu
    // navMain: [
    //   {
    //     title: "Master Data",
    //     url: "#",
    //     icon: Layers,
    //     isActive: ["/admin/users", "/admin/roles"].some((path) =>
    //       pathname.startsWith(path)
    //     ),
    //     items: [
    //       {
    //         title: "User",
    //         url: "/admin/users",
    //         isActive: pathname === "/admin/users",
    //       },
    //       {
    //         title: "Role",
    //         url: "/admin/roles",
    //         isActive: pathname === "/admin/roles",
    //       },
    //     ],
    //   },
    // ],
  };
}
