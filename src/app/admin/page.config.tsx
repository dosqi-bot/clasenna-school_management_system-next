"use client";

import { hasPermission } from "@/lib/permission/check";
import {
  LayoutDashboard,
  Users,
  Shield,
  Building,
  CalendarCheck,
  Package,
  CreditCard,
  Barcode,
  UserCheck,
  ClipboardCheck,
  FileQuestion,
  Clock,
} from "lucide-react";

interface UserData {
  id: string;
  name: string;
  email: string;
}

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  isActive: boolean;
  permission?: string;
}

const getNavItems = (pathname: string): NavItem[] => [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    isActive: pathname === "/",
    // no permission = always visible
  },
  {
    title: "User",
    url: "/admin/users",
    icon: Users,
    isActive: pathname === "/admin/users",
    permission: "users:get-all",
  },
  {
    title: "Role",
    url: "/admin/roles",
    icon: Shield,
    isActive: pathname === "/admin/roles",
    permission: "roles:get-all",
  },
  {
    title: "Institution",
    url: "/admin/institutions",
    icon: Building,
    isActive: pathname === "/admin/institutions",
    permission: "institutions:get-all",
  },
  {
    title: "Subscription",
    url: "/admin/subscriptions",
    icon: CalendarCheck,
    isActive: pathname === "/admin/subscriptions",
    permission: "subscriptions:get-all",
  },
  {
    title: "Plan",
    url: "/admin/plans",
    icon: Package,
    isActive: pathname === "/admin/plans",
    permission: "plans:get-all",
  },
  {
    title: "Transaction",
    url: "/admin/transactions",
    icon: CreditCard,
    isActive: pathname === "/admin/transactions",
    permission: "transactions:get-all",
  },
  {
    title: "QR Codes",
    url: "/admin/barcodes",
    icon: Barcode,
    isActive: pathname === "/admin/barcodes",
    permission: "qrs:get-all",
  },
  {
    title: "Learning Group Members",
    url: "/admin/learning-group-members",
    icon: UserCheck,
    isActive: pathname === "/admin/learning-group-members",
    permission: "learning-group-members:get-all",
  },
  {
    title: "Attendance Logs",
    url: "/admin/attendance-logs",
    icon: ClipboardCheck,
    isActive: pathname === "/admin/attendance-logs",
    permission: "attendance-logs:get-all",
  },
  {
    title: "Learning Group",
    url: "/admin/learning-groups",
    icon: Users,
    isActive: pathname === "/admin/learning-groups",
    permission: "learning-groups:get-all",
  },
  {
    title: "Quizzes",
    url: "/admin/quizzes",
    icon: FileQuestion,
    isActive: pathname === "/admin/quizzes",
    permission: "quizzes:get-all",
  },
  {
    title: "Quiz Sessions",
    url: "/admin/quiz-sessions",
    icon: Clock,
    isActive: pathname === "/admin/quiz-sessions",
    permission: "quiz-sessions:get-all",
  },
];

export function getSidebar(pathname: string, user?: UserData) {
  const filteredItems = getNavItems(pathname).filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  return {
    user: {
      name: user?.name ?? "Guest",
      email: user?.email ?? "-",
      avatar: "",
    },
    projects: filteredItems,
    navMain: [],
  };
}