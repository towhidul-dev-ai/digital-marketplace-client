
import type { ReactNode } from "react";



import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";
import DashboardSidebar from "@/components/dashboard/shared/DashbaordSidebar";

const DashboardLayout = ({
  children,
}: {
  children: ReactNode;
}) => {
  return (
    <SidebarProvider>
      <DashboardSidebar />

      <SidebarInset className="min-h-screen bg-[#F8F9F7]">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[#E5E9E4] bg-white px-5">
          <SidebarTrigger className="text-[#394740]" />

          <Separator orientation="vertical" className="h-5" />

          <div>
            <h1 className="text-sm font-semibold text-[#394740]">
              PixelMart Dashboard
            </h1>

            <p className="text-xs text-gray-500">
              Manage your marketplace account
            </p>
          </div>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
