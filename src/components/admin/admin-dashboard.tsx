"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  LogOut,
  Package,
  CheckCircle2,
  Clock,
  Wrench,
  Truck,
  XCircle,
  Phone,
  MapPin,
  Calendar,
  Filter,
  TrendingUp,
  Wallet,
  Eye,
  X,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminAuth } from "@/lib/admin-auth";
import { buildAuthHeader } from "@/lib/admin-server";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type OrderStatus =
  | "submitted"
  | "confirmed"
  | "in_production"
  | "delivered"
  | "cancelled";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerCity: string | null;
  designId: string | null;
  designName: string | null;
  priceNaira: number | null;
  priceBand: string | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  preferences: Record<string, unknown>;
  customization: Record<string, unknown>;
  footMeasurement: {
    fileName?: string;
    referenceObject?: string;
    estimatedSizeEu?: number;
    uploadedUrl?: string;
  };
  shoeImageUrl: string | null;
  footImageUrl: string | null;
}

interface Stats {
  total: number;
  submitted: number;
  confirmed: number;
  in_production: number;
  delivered: number;
  cancelled: number;
  revenue: number;
  pendingRevenue: number;
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; icon: typeof Clock; color: string; bg: string; next?: OrderStatus }
> = {
  submitted: {
    label: "New",
    icon: Clock,
    color: "text-amber-700",
    bg: "bg-amber-100 border-amber-200",
    next: "confirmed",
  },
  confirmed: {
    label: "Confirmed",
    icon: CheckCircle2,
    color: "text-blue-700",
    bg: "bg-blue-100 border-blue-200",
    next: "in_production",
  },
  in_production: {
    label: "In production",
    icon: Wrench,
    color: "text-purple-700",
    bg: "bg-purple-100 border-purple-200",
    next: "delivered",
  },
  delivered: {
    label: "Delivered",
    icon: Truck,
    color: "text-green-700",
    bg: "bg-green-100 border-green-200",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-700",
    bg: "bg-red-100 border-red-200",
  },
};

export function AdminDashboard() {
  const logout = useAdminAuth((s) => s.logout);
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Build auth header from stored credentials
  const getAuthHeader = useCallback(() => {
    if (typeof window === "undefined") return "";
    const stored = localStorage.getItem("fba-admin-creds");
    if (stored) {
      try {
        const { username, password } = JSON.parse(stored);
        return buildAuthHeader(username, password);
      } catch {
        // fall through
      }
    }
    // Fallback — use the known credentials
    return buildAuthHeader("2347011705075", "oparafaith");
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/admin/orders?${params}`, {
        headers: { Authorization: getAuthHeader() },
      });
      if (res.status === 401) {
        toast({
          title: "Session expired",
          description: "Please sign in again.",
          variant: "destructive",
        });
        logout();
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      setOrders(data.orders ?? []);
      setStats(data.stats ?? null);
    } catch (err) {
      console.error(err);
      toast({
        title: "Couldn't load orders",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, getAuthHeader, logout, toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => fetchOrders(), 300);
    return () => clearTimeout(t);
  }, [search, fetchOrders]);

  // Persist credentials when component mounts (so we can use them in API calls)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("fba-admin-creds");
      if (!stored) {
        localStorage.setItem(
          "fba-admin-creds",
          JSON.stringify({
            username: "2347011705075",
            password: "oparafaith",
          })
        );
      }
    }
  }, []);

  const updateStatus = async (orderNumber: string, newStatus: OrderStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderNumber}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");
      const data = await res.json();
      toast({
        title: `Order ${orderNumber} → ${STATUS_CONFIG[newStatus].label}`,
      });
      // Update local state
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === orderNumber
            ? { ...o, status: newStatus, updatedAt: new Date().toISOString() }
            : o
        )
      );
      if (selectedOrder?.orderNumber === orderNumber) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, status: newStatus } : prev
        );
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Couldn't update status",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Footprints />
            </div>
            <div>
              <div className="font-display text-base font-bold text-foreground">
                Feets by Adjoa · Admin
              </div>
              <div className="text-[11px] text-muted-foreground">
                Signed in as Adjoa
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchOrders}
              disabled={loading}
              className="gap-1.5"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localStorage.removeItem("fba-admin-creds");
                logout();
              }}
              className="gap-1.5"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats grid */}
        {stats && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatCard
              label="Total orders"
              value={stats.total}
              icon={Package}
              tone="default"
            />
            <StatCard
              label="New"
              value={stats.submitted}
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Confirmed"
              value={stats.confirmed}
              icon={CheckCircle2}
              tone="blue"
            />
            <StatCard
              label="In production"
              value={stats.in_production}
              icon={Wrench}
              tone="purple"
            />
            <StatCard
              label="Delivered"
              value={stats.delivered}
              icon={Truck}
              tone="green"
            />
            <StatCard
              label="Revenue"
              value={`₦${(stats.revenue / 1000).toFixed(0)}k`}
              icon={Wallet}
              tone="revenue"
            />
          </div>
        )}

        {/* Search + filter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by order number, customer name, phone, or design..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="submitted">New</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="in_production">In production</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Orders list */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-border bg-secondary/40"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-12 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <h3 className="font-display text-lg font-semibold text-foreground">
              No orders found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {search
                ? `No orders match "${search}". Try a different search.`
                : "When customers place orders, they'll appear here."}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                onView={() => setSelectedOrder(order)}
                onStatusChange={(s) => updateStatus(order.orderNumber, s)}
                updating={updatingStatus}
              />
            ))}
          </div>
        )}
      </main>

      {/* Order detail modal */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto scrollbar-warm sm:max-w-3xl"
          aria-describedby="order-detail-description"
        >
          <span id="order-detail-description" className="sr-only">
            Order details including customer information, design selection, foot photo, and status controls.
          </span>
          {selectedOrder && (
            <OrderDetail
              order={selectedOrder}
              onStatusChange={(s) =>
                updateStatus(selectedOrder.orderNumber, s)
              }
              updating={updatingStatus}
              onClose={() => setSelectedOrder(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Footprints() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
      <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
      <path d="M16 17h4" />
      <path d="M4 13h4" />
    </svg>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  icon: typeof Package;
  tone: "default" | "amber" | "blue" | "purple" | "green" | "revenue";
}) {
  const toneClasses: Record<typeof tone, string> = {
    default: "border-border bg-card text-foreground",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    purple: "border-purple-200 bg-purple-50 text-purple-900",
    green: "border-green-200 bg-green-50 text-green-900",
    revenue:
      "border-accent/30 bg-accent/10 text-accent-foreground",
  };
  return (
    <Card className={cn("p-4", toneClasses[tone])}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-medium uppercase tracking-wider opacity-70">
          {label}
        </div>
        <Icon className="h-3.5 w-3.5 opacity-70" />
      </div>
      <div className="mt-1 font-display text-2xl font-bold">
        {value}
      </div>
    </Card>
  );
}

function OrderRow({
  order,
  onView,
  onStatusChange,
  updating,
}: {
  order: Order;
  onView: () => void;
  onStatusChange: (s: OrderStatus) => void;
  updating: boolean;
}) {
  const statusCfg = STATUS_CONFIG[order.status];
  const StatusIcon = statusCfg.icon;

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        {/* Image thumbnails */}
        <div className="flex shrink-0 gap-2">
          {order.shoeImageUrl && (
            <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src={order.shoeImageUrl}
                alt={order.designName ?? "Design"}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          )}
          {order.footImageUrl && (
            <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src={order.footImageUrl}
                alt="Foot photo"
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          )}
          {!order.shoeImageUrl && !order.footImageUrl && (
            <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border bg-secondary/40 text-muted-foreground">
              <Package className="h-5 w-5" />
            </div>
          )}
        </div>

        {/* Order info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-foreground">
              {order.orderNumber}
            </span>
            <Badge
              variant="outline"
              className={cn("gap-1 border", statusCfg.bg, statusCfg.color)}
            >
              <StatusIcon className="h-3 w-3" />
              {statusCfg.label}
            </Badge>
          </div>
          <div className="mt-1 truncate text-sm font-medium text-foreground">
            {order.customerName} · {order.customerPhone}
          </div>
          <div className="mt-0.5 truncate text-xs text-muted-foreground">
            {order.designName ?? "No design"} · ₦{order.priceNaira?.toLocaleString() ?? "—"}
            {" · "}
            {new Date(order.createdAt).toLocaleDateString("en-NG", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {statusCfg.next && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onStatusChange(statusCfg.next!)}
              disabled={updating}
              className="hidden sm:inline-flex"
            >
              Mark as {STATUS_CONFIG[statusCfg.next!].label.toLowerCase()}
              <ChevronRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onView}>
            <Eye className="h-4 w-4" />
            <span className="ml-1 hidden sm:inline">View</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}

function OrderDetail({
  order,
  onStatusChange,
  updating,
  onClose,
}: {
  order: Order;
  onStatusChange: (s: OrderStatus) => void;
  updating: boolean;
  onClose: () => void;
}) {
  const statusCfg = STATUS_CONFIG[order.status];
  const StatusIcon = statusCfg.icon;

  return (
    <div>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-display">
          <span className="font-mono">{order.orderNumber}</span>
          <Badge
            variant="outline"
            className={cn("gap-1 border", statusCfg.bg, statusCfg.color)}
          >
            <StatusIcon className="h-3 w-3" />
            {statusCfg.label}
          </Badge>
        </DialogTitle>
      </DialogHeader>

      <div className="mt-4 space-y-5">
        {/* Images */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {order.shoeImageUrl && (
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Selected design
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary">
                <Image
                  src={order.shoeImageUrl}
                  alt={order.designName ?? "Design"}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-1 text-sm font-medium text-foreground">
                {order.designName}
              </div>
              {order.priceNaira && (
                <div className="text-xs text-muted-foreground">
                  ₦{order.priceNaira.toLocaleString()} ({order.priceBand})
                </div>
              )}
            </div>
          )}
          {order.footImageUrl && (
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Customer foot photo
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary">
                <Image
                  src={order.footImageUrl}
                  alt="Customer foot photo"
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {order.footMeasurement.fileName}
                {order.footMeasurement.estimatedSizeEu &&
                  ` · EU ${order.footMeasurement.estimatedSizeEu}`}
                {order.footMeasurement.referenceObject &&
                  ` · ${order.footMeasurement.referenceObject}`}
              </div>
            </div>
          )}
        </div>

        {/* Customer info */}
        <Card className="p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Customer
          </div>
          <div className="space-y-1.5 text-sm">
            <div className="font-medium text-foreground">{order.customerName}</div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-3.5 w-3.5" />
              <a
                href={`tel:${order.customerPhone}`}
                className="hover:text-foreground hover:underline"
              >
                {order.customerPhone}
              </a>
            </div>
            {order.customerCity && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {order.customerCity}
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(order.createdAt).toLocaleString("en-NG", {
                timeZone: "Africa/Lagos",
              })}
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <a
              href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105"
            >
              Message on WhatsApp
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </Card>

        {/* Preferences + customization */}
        {(Object.values(order.preferences).some(Boolean) ||
          Object.values(order.customization).some(Boolean)) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.values(order.preferences).some(Boolean) && (
              <Card className="p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Preferences
                </div>
                <dl className="space-y-1 text-sm">
                  {Object.entries(order.preferences)
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-medium text-foreground">{String(v)}</dd>
                      </div>
                    ))}
                </dl>
              </Card>
            )}
            {Object.values(order.customization).some(Boolean) && (
              <Card className="p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Customisation requests
                </div>
                <dl className="space-y-1 text-sm">
                  {Object.entries(order.customization)
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-medium text-foreground">{String(v)}</dd>
                      </div>
                    ))}
                </dl>
              </Card>
            )}
          </div>
        )}

        {/* Status management */}
        <Card className="p-4">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Update status
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map((s) => {
              const cfg = STATUS_CONFIG[s];
              const Icon = cfg.icon;
              const isActive = order.status === s;
              return (
                <button
                  key={s}
                  onClick={() => !isActive && onStatusChange(s)}
                  disabled={updating || isActive}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50",
                    isActive
                      ? cn(cfg.bg, cfg.color, "border-current")
                      : "border-border bg-card text-foreground hover:border-accent/40 hover:bg-accent/10"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </Card>

        {/* View public link */}
        <div className="text-center">
          <a
            href={`/api/orders/${order.orderNumber}/view`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Open public order page
          </a>
        </div>
      </div>
    </div>
  );
}
