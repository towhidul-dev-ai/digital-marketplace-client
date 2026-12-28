
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ElementType } from "react";

import {
  LayoutDashboard,
  Package,
  PackagePlus,
  ShoppingBag,
  ShoppingCart,
  UserRound,
  Users,
  Store,
  LogOut,
  Loader2,
  Star,
  CreditCard,
  ClipboardList,
  FileCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type UserRole = "admin" | "seller" | "buyer";

interface DashboardUser {
  name?: string | null;
  email: string;
  image?: string | null;
  role?: UserRole;
}

interface NavigationItem {
  title: string;
  url: string;
  icon: ElementType;
}

const roleNavigation: Record<UserRole, NavigationItem[]> = {
  admin: [
    {
      title: "Dashboard Overview",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      title: "User Management",
      url: "/dashboard/admin/users",
      icon: Users,
    },
    {
      title: "Seller Applications",
      url: "/dashboard/admin/sellers",
      icon: FileCheck,
    },
    {
      title: "Product Management",
      url: "/dashboard/admin/products",
      icon: Package,
    },
    {
      title: "Order Management",
      url: "/dashboard/admin/orders",
      icon: ShoppingCart,
    },
    {
      title: "Payment Management",
      url: "/dashboard/admin/payments",
      icon: CreditCard,
    },
    {
      title: "Review Management",
      url: "/dashboard/admin/reviews",
      icon: Star,
    },
  ],

  seller: [
    {
      title: "Dashboard Overview",
      url: "/dashboard/seller",
      icon: LayoutDashboard,
    },
    {
      title: "Add Product",
      url: "/dashboard/seller/products/add",
      icon: PackagePlus,
    },
    {
      title: "My Products",
      url: "/dashboard/seller/products",
      icon: Package,
    },
    {
      title: "Sales",
      url: "/dashboard/seller/sales",
      icon: ShoppingCart,
    },
    {
      title: "Earnings",
      url: "/dashboard/seller/earnings",
      icon: ShoppingCart,
    },
    {
      title: "Reviews",
      url: "/dashboard/seller/reviews",
      icon: Star,
    },
    {
      title: "Seller Profile",
      url: "/dashboard/seller/profile",
      icon: UserRound,
    },
  ],

  buyer: [
    {
      title: "Dashboard Overview",
      url: "/dashboard/buyer",
      icon: LayoutDashboard,
    },
    {
      title: "Explore Products",
      url: "/explore",
      icon: ShoppingBag,
    },
    {
      title: "My Purchases",
      url: "/dashboard/buyer/purchases",
      icon: ShoppingCart,
    },
    {
      title: "My Reviews",
      url: "/dashboard/buyer/reviews",
      icon: Star,
    },
    {
      title: "My Profile",
      url: "/dashboard/buyer/profile",
      icon: UserRound,
    },
  ],
};

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  seller: "Seller",
  buyer: "Buyer",
};

const DashboardSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user as DashboardUser | undefined;

  const userRole: UserRole | null =
    user?.role === "admin" ||
    user?.role === "seller" ||
    user?.role === "buyer"
      ? user.role
      : null;

  const navigationItems = userRole ? roleNavigation[userRole] : [];

  const userInitials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "U";

  // Only highlight the exact route or a child route.
  // Prevents the overview item from appearing active everywhere.
  const isActive = (url: string) => {
    if (url === "/explore") {
      return pathname === "/explore" || pathname.startsWith("/explore/");
    }

    return pathname === url || pathname.startsWith(`${url}/`);
  };

  // Protect the dashboard from unauthenticated or invalid-role users.
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/signin");
      return;
    }

    if (!userRole) {
      router.replace("/");
    }
  }, [isPending, session, userRole, router]);

  const handleNavigation = (url: string) => {
    router.push(url);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Unable to sign out.");
        return;
      }

      toast.success("You have successfully signed out.");

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Something went wrong while signing out.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isPending || !user || !userRole) {
    return (
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-[#E5E9E4] px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-[#E8F0E9]" />
            <div className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-[#E8F0E9]" />
              <div className="h-2 w-16 animate-pulse rounded bg-[#E8F0E9]" />
            </div>
          </div>
        </SidebarHeader>
      </Sidebar>
    );
  }

  return (
    <Sidebar collapsible="icon">
      {/* Sidebar Header */}
      <SidebarHeader className="border-b border-[#E5E9E4] px-4 py-4">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="flex w-full items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0E9] text-[#394740]">
            <ShoppingBag size={22} />
          </div>

          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#394740]">
              Pixel<span className="text-[#7895A8]">Mart</span>
            </span>

            <span className="text-[10px] font-medium tracking-[0.15em] text-gray-400">
              DASHBOARD
            </span>
          </div>
        </button>
      </SidebarHeader>

      {/* Sidebar Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {roleLabels[userRole]} Panel
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.url);

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={active}
                      onClick={() => handleNavigation(item.url)}
                      className="h-10 cursor-pointer rounded-lg text-sm font-medium text-[#394740] hover:bg-[#F1F5F1] hover:text-[#394740] data-[active=true]:bg-[#E8F0E9] data-[active=true]:font-semibold data-[active=true]:text-[#394740]"
                    >
                      <Icon size={18} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Marketplace */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Marketplace
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => router.push("/")}
                  className="h-10 cursor-pointer rounded-lg text-sm font-medium text-[#394740] hover:bg-[#F1F5F1]"
                >
                  <Store size={18} />
                  <span>Visit Website</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Sidebar Footer */}
      <SidebarFooter className="border-t border-[#E5E9E4] p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2 rounded-lg p-2">
              {/* Avatar */}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9] text-sm font-bold text-[#394740]">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  userInitials
                )}
              </div>

              {/* User Details */}
              <div className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold text-[#394740]">
                  {user.name || "PixelMart User"}
                </span>

                <span className="truncate text-xs text-gray-500">
                  {user.email}
                </span>

                <span className="truncate text-[10px] font-semibold text-[#7895A8]">
                  {roleLabels[userRole]}
                </span>
              </div>
            </div>

            {/* Logout */}
            <SidebarMenuButton
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="mt-2 h-10 cursor-pointer rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              {isLoggingOut ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <LogOut size={18} />
              )}

              <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default DashboardSidebar;
