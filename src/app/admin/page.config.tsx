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
      avatar: "",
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
      {
        title: "Institution",
        url: "/admin/institutions",
        icon: UserRound,
        isActive: pathname === "/admin/institutions",
      },
      {
        title: "Subscription",
        url: "/admin/subscriptions",
        icon: UserRound,
        isActive: pathname === "/admin/subscriptions",
      },
      {
        title: "Plan",
        url: "/admin/plans",
        icon: UserRound,
        isActive: pathname === "/admin/plans",
      },
      {
        title: "Transaction",
        url: "/admin/transactions",
        icon: UserRound,
        isActive: pathname === "/admin/transactions",
      },
      {
        title: "Barcode",
        url: "/admin/barcodes",
        icon: UserRound,
        isActive: pathname === "/admin/barcodes",
      },
       {
        title: "Learning Group Members",
        url: "/admin/learning_group_members",
        icon: UserRound,
        isActive: pathname === "/admin/learning_group_members",
      },
       {
        title: "Attendance Logs",
        url: "/admin/attendance_logs",
        icon: UserRound,
        isActive: pathname === "/admin/attendance_logs",
      },
       {
        title: "Learning Group",
        url: "/admin/learning_groups",
        icon: UserRound,
        isActive: pathname === "/admin/learning_groups",
      },
       {
        title: "Quizes",
        url: "/admin/quizes",
        icon: UserRound,
        isActive: pathname === "/admin/quizes",
      },
       {
        title: "Quiz Sessions",
        url: "/admin/quiz_sessions",
        icon: UserRound,
        isActive: pathname === "/admin/quiz_sessions",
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
