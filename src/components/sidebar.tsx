"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  Users,
  CalendarClock,
  Clock,
  Wallet,
  Building2,
  Settings,
  Shield,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Role } from "@prisma/client";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; roles: Role[] };

const items: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "MANAGER", "EMPLOYEE"] },
  { href: "/clock", label: "Clock In/Out", icon: Clock, roles: ["EMPLOYEE", "MANAGER", "SUPER_ADMIN"] },
  { href: "/attendance", label: "Attendance", icon: CalendarClock, roles: ["SUPER_ADMIN", "MANAGER", "EMPLOYEE"] },
  { href: "/manager/branches", label: "Branches", icon: MapPin, roles: ["MANAGER", "SUPER_ADMIN"] },
  { href: "/manager/employees", label: "Employees", icon: Users, roles: ["MANAGER", "SUPER_ADMIN"] },
  { href: "/manager/schedules", label: "Schedules", icon: CalendarClock, roles: ["MANAGER", "SUPER_ADMIN"] },
  { href: "/payroll", label: "Payroll", icon: Wallet, roles: ["SUPER_ADMIN", "MANAGER", "EMPLOYEE"] },
  { href: "/admin/companies", label: "Companies", icon: Building2, roles: ["SUPER_ADMIN"] },
  { href: "/admin/curators", label: "Curators", icon: UserCog, roles: ["SUPER_ADMIN"] },
  { href: "/admin/audit", label: "Audit Log", icon: Shield, roles: ["SUPER_ADMIN"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["SUPER_ADMIN", "MANAGER", "EMPLOYEE"] },
];

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const visible = items.filter((i) => i.roles.includes(role));
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">
          V
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Verifix</p>
          <p className="text-xs text-muted-foreground">Workforce OS</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {visible.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
