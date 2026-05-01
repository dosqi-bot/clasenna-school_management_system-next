"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { breadcrumb, getSidebar } from "./page.config";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Info } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type ChartItem = { month: string; value: number };
type DistributionItem = { status: string; total: number };
const PIE_COLORS = ["#7c3aed", "#a78bfa", "#c4b5fd", "#ddd6fe", "#6d28d9", "#8b5cf6"];

const renderDistributionTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 shadow-xl">
      <p className="font-semibold capitalize">{item?.status || "-"}</p>
      <p>Total: {item?.total ?? 0}</p>
    </div>
  );
};

type GlobalOverviewData = {
  totals: Record<string, number>;
  finance?: Record<string, number>;
  monthly_revenue_chart?: ChartItem[];
  monthly_institution_chart?: ChartItem[];
  user_status_distribution?: DistributionItem[];
  attendance_status_distribution?: DistributionItem[];
  expiring_subscriptions?: any[];
};

type TenantOverviewData = {
  institution_id: string;
  totals: Record<string, number>;
  monthly_attendance_chart?: ChartItem[];
  monthly_quiz_session_chart?: ChartItem[];
  user_status_distribution?: DistributionItem[];
  attendance_status_distribution?: DistributionItem[];
};

export default function Page() {
  const pathname = usePathname();
  const [sidebar, setSidebar] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<GlobalOverviewData | TenantOverviewData | null>(null);

  const [months, setMonths] = useState("6");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [filterType, setFilterType] = useState<"monthly" | "date_range">("monthly");

  const hasInstitution = !!userData?.institution?.id;

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const parsed = JSON.parse(userRaw);
    setUserData(parsed);
    setSidebar(getSidebar(pathname, parsed));
  }, [pathname]);

  const totalCards = useMemo(() => {
    const totals = data?.totals || {};
    return Object.entries(totals);
  }, [data]);

  const financeCards = useMemo(() => {
    if (!data || !("finance" in data) || !data.finance) return [];
    return Object.entries(data.finance);
  }, [data]);

  const buildChartRows = (items: ChartItem[] = []) => items;

  const validateParams = () => {
    if (filterType === "monthly") {
      const monthNumber = Number(months);
      if (!monthNumber || monthNumber < 1 || monthNumber > 12) {
        toast.error("Months harus antara 1 sampai 12");
        return false;
      }
    } else {
      const hasStart = Boolean(startDate);
      const hasEnd = Boolean(endDate);

      if (hasStart !== hasEnd) {
        toast.error("start_date dan end_date harus diisi berpasangan");
        return false;
      }

      if (hasStart && hasEnd) {
        const start = new Date(startDate as Date);
        const end = new Date(endDate as Date);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
          toast.error("Format tanggal tidak valid (YYYY-MM-DD)");
          return false;
        }
        if (end < start) {
          toast.error("end_date harus setelah start_date");
          return false;
        }
        const maxRangeMs = 366 * 24 * 60 * 60 * 1000;
        if (end.getTime() - start.getTime() > maxRangeMs) {
          toast.error("Range start_date - end_date maksimal 1 tahun");
          return false;
        }
      }
    }

    return true;
  };

  const toApiDate = (d?: Date) => {
    if (!d) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const fetchDashboard = async () => {
    if (!userData) return;
    if (!validateParams()) return;

    try {
      setLoading(true);

      const token = userData.token || userData.access_token || "";
      const endpoint = hasInstitution
        ? "/api/dashboard/tenant-overview"
        : "/api/dashboard/overview";

      const query = new URLSearchParams();
      if (filterType === "monthly") {
        query.set("months", months);
      } else {
        const startDateStr = toApiDate(startDate || undefined);
        const endDateStr = toApiDate(endDate || undefined);
        if (startDateStr && endDateStr) {
          query.set("start_date", startDateStr);
          query.set("end_date", endDateStr);
        }
      }

      const res = await fetch(`${endpoint}?${query.toString()}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Gagal mengambil dashboard");

      setData(json.data || null);
    } catch (err: any) {
      toast.error("Gagal load dashboard", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userData) fetchDashboard();
  }, [userData]);

  if (!sidebar) return null;

  const userStatus = (data as any)?.user_status_distribution || [];
  const attendanceStatus = (data as any)?.attendance_status_distribution || [];

  const leftChart = hasInstitution
    ? buildChartRows((data as TenantOverviewData)?.monthly_attendance_chart || [])
    : buildChartRows((data as GlobalOverviewData)?.monthly_revenue_chart || []);

  const rightChart = hasInstitution
    ? buildChartRows((data as TenantOverviewData)?.monthly_quiz_session_chart || [])
    : buildChartRows((data as GlobalOverviewData)?.monthly_institution_chart || []);

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4 overflow-hidden">
            <SidebarTrigger className="-ml-1" />
            {breadcrumb && (
              <>
                <Separator
                  orientation="vertical"
                  className="mr-1 data-[orientation=vertical]:h-4"
                />

                <Breadcrumb className="whitespace-nowrap overflow-hidden text-ellipsis">
                  <BreadcrumbList>
                    {breadcrumb.map((item, index) => (
                      <div key={index} className="flex items-center">
                        <BreadcrumbItem className="hidden md:block whitespace-nowrap">
                          <BreadcrumbLink href={item.href}>
                            {item.name}
                          </BreadcrumbLink>
                        </BreadcrumbItem>
                        {index + 1 !== breadcrumb.length && (
                          <BreadcrumbSeparator className="hidden md:block ml-1" />
                        )}
                      </div>
                    ))}
                  </BreadcrumbList>
                </Breadcrumb>
              </>
            )}
          </div>
        </header>
        <div className="w-full space-y-6 px-5 pb-6">
          <div className="flex items-center gap-2">
            <h4 className="scroll-m-20 text-2xl font-semibold tracking-tight first:mt-0">
              Dashboard
            </h4>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6 p-0 text-muted-foreground"
                >
                  <Info className="w-4 h-4" />
                </Button>
              </HoverCardTrigger>
              <HoverCardContent
                side="right"
                className="w-80 ml-2 bg-black/60 backdrop-blur-lg border border-white/10 text-white rounded-xl p-4 shadow-lg ring-1 ring-white/20 transition-all duration-200 ease-in-out"
              >
                {hasInstitution ? "Tenant overview" : "Global overview"}
              </HoverCardContent>
            </HoverCard>
          </div>

          <Card className="border-white/10 bg-black/20 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Filter Data</CardTitle>
            </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
            <div className="space-y-2 xl:col-span-3">
              <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Filter Type</Label>
              <Select
                value={filterType}
                onValueChange={(v: "monthly" | "date_range") => {
                  setFilterType(v);
                  if (v === "monthly") {
                    setStartDate(null);
                    setEndDate(null);
                  }
                }}
              >
                <SelectTrigger className="w-full bg-black/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Per Bulan</SelectItem>
                  <SelectItem value="date_range">Detail Date Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filterType === "monthly" && (
            <div className="space-y-2 xl:col-span-3">
              <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Months</Label>
              <Select value={months} onValueChange={setMonths}>
                <SelectTrigger className="w-full bg-black/30">
                  <SelectValue placeholder="Pilih bulan" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }).map((_, idx) => {
                      const val = String(idx + 1);
                      return (
                        <SelectItem key={val} value={val}>
                          {val} bulan
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
            </div>
            )}

            {filterType === "date_range" && (
            <div className="space-y-2 md:col-span-2 xl:col-span-5">
              <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Date Range</Label>
              <div className="flex h-9 items-center gap-2 rounded-md border border-input bg-black/30 px-3">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <DatePicker
                    wrapperClassName="dashboard-datepicker-wrapper"
                    selected={startDate}
                    onChange={(dates) => {
                      const [start, end] = dates as [Date | null, Date | null];
                      setStartDate(start);
                      setEndDate(end);
                    }}
                    startDate={startDate}
                    endDate={endDate}
                    selectsRange
                    isClearable
                    dateFormat="yyyy-MM-dd"
                    placeholderText="Pilih rentang tanggal"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    popperClassName="dashboard-datepicker-popper"
                  calendarClassName="dashboard-datepicker"
                />
              </div>
            </div>
            )}
            <div className="flex items-end xl:col-span-2">
              <Button
                type="button"
                variant="outline"
                className="w-full bg-black/30"
                onClick={() => {
                  setStartDate(null);
                  setEndDate(null);
                  setMonths("6");
                }}
              >
                Reset
                </Button>
              </div>
              <div className="flex items-end xl:col-span-2">
                <Button onClick={fetchDashboard} disabled={loading} className="w-full bg-[#7c3aed] text-white hover:bg-[#6d28d9]">
                  {loading ? "Loading..." : "Apply Filter"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {totalCards.map(([key, value]) => (
              <Card key={key} className="border-white/10 bg-gradient-to-br from-[#7c3aed]/20 to-black/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{key.replaceAll("_", " ")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-semibold leading-none">{value ?? 0}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {financeCards.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {financeCards.map(([key, value]) => (
                <Card key={key} className="border-white/10 bg-gradient-to-br from-[#7c3aed]/20 to-black/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{key.replaceAll("_", " ")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-semibold leading-none">{value ?? 0}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {[leftChart, rightChart].map((chart, i) => (
              <Card key={i} className="border-white/10 bg-black/20">
                <CardHeader>
                  <CardTitle>
                    {hasInstitution
                      ? i === 0
                        ? "Monthly Attendance"
                        : "Monthly Quiz Session"
                      : i === 0
                        ? "Monthly Revenue"
                        : "Monthly Institution"}
                  </CardTitle>
                </CardHeader>
              <CardContent className="space-y-3">
                {chart.length > 0 && (
                  <div className="rounded-lg border border-white/10 bg-black/30 p-3">
                    <div className="h-40 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chart} margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                          <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} dy={12} />
                          <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} width={26} />
                          <Tooltip
                            contentStyle={{
                              background: "#0b0616",
                              border: "1px solid rgba(255,255,255,0.15)",
                              borderRadius: "8px",
                              color: "#fff",
                              fontSize: 13
                            }}
                            labelStyle={{ color: "#fff" }}
                            formatter={(value: number) => [`${value}`, "Count"]}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#7c3aed"
                            strokeWidth={1.4}
                            dot={{ r: 3, fill: "#a78bfa" }}
                            activeDot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
                {chart.length === 0 && <p className="text-sm text-muted-foreground">Belum ada data</p>}
              </CardContent>
            </Card>
          ))}
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card className="border-white/10 bg-black/20">
            <CardHeader>
              <CardTitle>User Status Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {userStatus.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            <linearGradient id="pieGradUser" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#8b5cf6" />
                              <stop offset="100%" stopColor="#6d28d9" />
                            </linearGradient>
                          </defs>
                        <Pie
                          data={userStatus}
                          dataKey="total"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={90}
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth={1}
                          paddingAngle={2}
                          label={false}
                        >
                          {userStatus.map((_: DistributionItem, idx: number) => (
                            <Cell key={`user-status-${idx}`} fill={idx === 0 ? "url(#pieGradUser)" : PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <text x="50%" y="48%" textAnchor="middle" fill="#fff" fontSize={22} fontWeight={700}>
                          {userStatus.reduce((acc: number, cur: DistributionItem) => acc + (cur.total || 0), 0)}
                        </text>
                        <text x="50%" y="60%" textAnchor="middle" fill="#a1a1aa" fontSize={11}>
                          Total
                        </text>
                        <Tooltip
                          content={renderDistributionTooltip}
                          wrapperStyle={{ zIndex: 80 }}
                        />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2">
                      {userStatus.map((item: DistributionItem, idx: number) => (
                        <div key={item.status} className="flex items-center justify-between rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                            <span className="capitalize text-zinc-200">{item.status}</span>
                          </div>
                          <span className="font-semibold text-white">{item.total}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {userStatus.length === 0 && <p className="text-sm text-muted-foreground">Belum ada data</p>}
              </CardContent>
            </Card>

          <Card className="border-white/10 bg-black/20">
            <CardHeader>
              <CardTitle>Attendance Status Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {attendanceStatus.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            <linearGradient id="pieGradAttendance" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#8b5cf6" />
                              <stop offset="100%" stopColor="#6d28d9" />
                            </linearGradient>
                          </defs>
                        <Pie
                          data={attendanceStatus}
                          dataKey="total"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={90}
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth={1}
                          paddingAngle={2}
                          label={false}
                        >
                          {attendanceStatus.map((_: DistributionItem, idx: number) => (
                            <Cell key={`attendance-status-${idx}`} fill={idx === 0 ? "url(#pieGradAttendance)" : PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <text x="50%" y="48%" textAnchor="middle" fill="#fff" fontSize={22} fontWeight={700}>
                          {attendanceStatus.reduce((acc: number, cur: DistributionItem) => acc + (cur.total || 0), 0)}
                        </text>
                        <text x="50%" y="60%" textAnchor="middle" fill="#a1a1aa" fontSize={11}>
                          Total
                        </text>
                        <Tooltip
                          content={renderDistributionTooltip}
                          wrapperStyle={{ zIndex: 80 }}
                        />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2">
                      {attendanceStatus.map((item: DistributionItem, idx: number) => (
                        <div key={item.status} className="flex items-center justify-between rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                            <span className="capitalize text-zinc-200">{item.status}</span>
                          </div>
                          <span className="font-semibold text-white">{item.total}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {attendanceStatus.length === 0 && <p className="text-sm text-muted-foreground">Belum ada data</p>}
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
