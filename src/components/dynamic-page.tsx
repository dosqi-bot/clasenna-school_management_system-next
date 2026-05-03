import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarTrigger } from "./ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import {
  DefaultColumnFormat,
  DetailTable,
  DynamicTable,
} from "./dynamic-table";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@radix-ui/react-hover-card";
import { Button } from "./ui/button";
import { Info, Loader2Icon } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { FilterField } from "./dynamic-filter";
import Cookies from "js-cookie";

export type PageBreadcrumb = {
  name: string;
  href?: string;
};

export interface IRoute {
  list: string;
  withSlug?: (slug: string) => string;
  add: string;
  edit: (id: string) => string;
  details: (id: string) => string;
}

export interface DynamicPageProps {
  apiPath: string;
  title?: string;
  description?: string;
  pageRoute?: IRoute;
  columnFormats?: DefaultColumnFormat[];
  showHeader?: boolean;
  breadcrumb?: PageBreadcrumb[];
  detailTable?: DetailTable[];
  filterFields?: FilterField[];
  queryWithTenandID?: boolean;
  slugTenantID?: string;
  showAddAction?: boolean;
  showExportAction?: boolean;
  showImportAction?: boolean;
  showDetailTable?: boolean;
  exportConfig?: any;
}

type QueryParams = Record<string, any>;
type SortUpdater =
  | { id: string; desc?: boolean }[]
  | ((prev: { id: string; desc?: boolean }[]) => { id: string; desc?: boolean }[]);

export function DynamicPage({
  title = "Dynamic Page",
  description = `This is ${title}`,
  pageRoute,
  apiPath,
  columnFormats,
  showHeader = true,
  breadcrumb,
  detailTable,
  filterFields = [],
  queryWithTenandID = true,
  slugTenantID = "tenant_id",
  showAddAction = true,
  showExportAction = true,
  showImportAction = true,
  showDetailTable = false,
  exportConfig,

}: DynamicPageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const filterState: QueryParams = {};
  const [currentPage, setCurrentPage] = useState(1);
  const [totalData, setTotalData] = useState(10);
  const [pageSize, setPageSize] = useState(25);
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(filterState);
  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "",
  });
  const lastFetchKeyRef = useRef("");
  const fetchData = useCallback(async (query?: QueryParams) => {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user_data") || "{}");
      const token = user.token;
      const url = new URL(apiPath, window.location.origin);
      if (query) {
        Object.entries(query).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
          }
        });
      }

      if (queryWithTenandID) {
        const tenantId = Cookies.get("tenant");
        url.searchParams.append(slugTenantID, String(tenantId));
      }

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401) {
        toast.error("Session expired. Please log in again.");


        localStorage.removeItem("user_data");
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";


        window.location.href = "/auth/login";
        return;
      }

      if (res.status === 403) {
        toast.error("You do not have permission to access this resource.");
        return;
      }

      if (!res.ok) throw new Error("Fetch failure");

      const { data: { data, meta } } = await res.json();
      const { limit, totalData, pageSize } = meta;

      if (data) {
        setData(data || []);
        setTotalData(totalData || 10);
        setPageSize(limit || 25);
        setCurrentPage(pageSize || 1);

        const searchParams = new URLSearchParams();
        Object.entries(query || {}).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
          }
        });

        router.push(`?${searchParams.toString()}`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error("Get unsuccessful!", { description: message });
    } finally {
      setLoading(false);
    }
  }, [apiPath, queryWithTenandID, slugTenantID, router]);

  const handleSortingChange = useCallback((sortUpdater: SortUpdater) => {
    let sort: { id: string; desc?: boolean }[] = [];

    if (typeof sortUpdater === "function") {
      sort = sortUpdater([]);
    } else if (Array.isArray(sortUpdater)) {
      sort = sortUpdater;
    }
    const latestSort = sort[0];
    setSortConfig(
      latestSort
        ? {
          key: latestSort.id,
          direction: latestSort.desc ? "desc" : "asc",
        }
        : { key: "", direction: "" }
    );
  }, []);

  const updateFilter = (newFilters: QueryParams) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilters({});
    setCurrentPage(1);
  };

  const sortingState = useMemo(() => {
    return sortConfig.key
      ? [{ id: sortConfig.key, desc: sortConfig.direction === "desc" }]
      : [];
  }, [sortConfig]);

  useEffect(() => {
    const hasParams = searchParams.toString().length > 0;
    const query: QueryParams = hasParams
      ? Object.fromEntries(searchParams.entries())
      : {};

    if (query.page && Number(query.page) !== currentPage) {
      setCurrentPage(Number(query.page));
    }

    if (query.limit && Number(query.limit) !== pageSize) {
      setPageSize(Number(query.limit));
    }
  }, [searchParams, currentPage, pageSize]);

  useEffect(() => {
    const query = {
      page: currentPage,
      limit: pageSize,
      ...filters,
      sortBy: sortConfig.key || "created_at",
      sortOrder: sortConfig.direction || "desc",
    };

    const fetchKey = JSON.stringify(query);
    if (lastFetchKeyRef.current === fetchKey) return;
    lastFetchKeyRef.current = fetchKey;

    fetchData(query);
  }, [currentPage, pageSize, filters, sortConfig, fetchData]);

  return (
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

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        {showHeader && (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <h4 className="scroll-m-20 text-2xl font-semibold tracking-tight first:mt-0">
                {title}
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
                  <p className="text-sm">{description}</p>
                </HoverCardContent>
              </HoverCard>
            </div>

            {loading && (
              <div className="flex items-center pr-2">
                <Loader2Icon className="w-7 h-7 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
        )}

        <DynamicTable
          data={data}
          totalData={totalData}
          showAddAction={showAddAction}
          showExportAction={showExportAction}
          showImportAction={showImportAction}
          showDetailTable={showDetailTable}
          detailTable={detailTable}
          pageRoute={pageRoute}
          columnFormats={columnFormats}
          exportConfig={exportConfig}
          onSortingChange={handleSortingChange}
          sortingState={sortingState}
          filters={filters}
          filterFields={filterFields}
          updateFilter={updateFilter}
          handleReset={handleReset}
          onPaginationChange={(pageIndex, pageSize) => {
            setCurrentPage(pageIndex + 1);
            setPageSize(pageSize);
          }}

        />
      </div>
    </SidebarInset>
  );
}
