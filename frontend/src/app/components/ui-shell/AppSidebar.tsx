import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Compass,
  Home,
  Inbox,
  LayoutDashboard,
  MessageCircle,
  Users,
  ListChecks,
  UserCircle,
  Building,
} from "lucide-react";
import type { Role } from "@/app/types";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tenantItems: NavItem[] = [
  { title: "Dashboard", url: "/tenant", icon: LayoutDashboard },
  { title: "Browse Rooms", url: "/tenant/browse", icon: Compass },
  { title: "My Interests", url: "/tenant/interests", icon: Inbox },
  { title: "Chat", url: "/chat", icon: MessageCircle },
  { title: "Profile", url: "/tenant/profile", icon: UserCircle },
];

const ownerItems: NavItem[] = [
  { title: "Dashboard", url: "/owner", icon: LayoutDashboard },
  { title: "My Listings", url: "/owner/listings", icon: Building },
  { title: "Interested Tenants", url: "/owner/requests", icon: Users },
  { title: "Messages", url: "/owner/messages", icon: MessageCircle },
];

const adminItems: NavItem[] = [
  { title: "Overview", url: "/admin", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Listings", url: "/admin/listings", icon: ListChecks },
];

export function AppSidebar({ role }: { role: Role }) {
  const items = role === "tenant" ? tenantItems : role === "owner" ? ownerItems : adminItems;
  const { pathname } = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="capitalize">{role}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active =
                  pathname === item.url ||
                  (item.url !== `/${role}` && pathname.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/">
                    <Home className="h-4 w-4" />
                    <span>Landing</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
