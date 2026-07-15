import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/app/components/ui-shell/AppSidebar";
import { Navbar } from "@/app/components/ui-shell/Navbar";
import { Footer } from "@/app/components/ui-shell/Footer";
import { useAuth } from "@/app/context/AuthContext";

export function DashboardLayout() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar role={user.role} />
        <div className="flex min-h-screen flex-1 flex-col">
          <Navbar />
          <main className="flex-1 bg-muted/30 p-4 md:p-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
}
