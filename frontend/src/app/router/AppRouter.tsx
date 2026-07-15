import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/app/context/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { LandingPage } from "@/app/pages/LandingPage";
import { LoginPage } from "@/app/pages/LoginPage";
import { RegisterPage } from "@/app/pages/RegisterPage";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import { PlaceholderPage } from "@/app/pages/PlaceholderPage";
import { AuthLayout } from "@/app/layouts/AuthLayout";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { ProtectedRoute } from "@/app/components/common/ProtectedRoute";
import { TenantDashboard } from "@/app/pages/tenant/TenantDashboard";
import { TenantProfilePage } from "@/app/pages/tenant/TenantProfilePage";
import { BrowseRoomsPage } from "@/app/pages/tenant/BrowseRoomsPage";
import { RoomDetailPage } from "@/app/pages/tenant/RoomDetailPage";
import { InterestsPage } from "@/app/pages/tenant/InterestsPage";
import { OwnerDashboard } from "@/app/pages/owner/OwnerDashboard";
import { CreateListingPage } from "@/app/pages/owner/CreateListingPage";
import { MyListingsPage } from "@/app/pages/owner/MyListingsPage";
import { RequestsPage } from "@/app/pages/owner/RequestsPage";
import { OwnerMessagesPage } from "@/app/pages/owner/OwnerMessagesPage";
import ChatPage from "@/app/pages/ChatPage";
import NotificationsPage from "@/app/pages/NotificationsPage";
import { AdminDashboard } from "@/app/pages/admin/AdminDashboard";
import { ManageUsersPage } from "@/app/pages/admin/ManageUsersPage";
import { ManageListingsPage } from "@/app/pages/admin/ManageListingsPage";
import { PlatformActivityPage } from "@/app/pages/admin/PlatformActivityPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute roles={["tenant"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/tenant" element={<TenantDashboard />} />
            <Route path="/tenant/profile" element={<TenantProfilePage />} />
            <Route path="/tenant/browse" element={<BrowseRoomsPage />} />
            <Route path="/tenant/rooms/:id" element={<RoomDetailPage />} />
            <Route path="/tenant/interests" element={<InterestsPage />} />
            <Route path="/tenant/chat" element={<ChatPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute roles={["owner"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/owner" element={<OwnerDashboard />} />
            <Route path="/owner/create-listing" element={<CreateListingPage />} />
            <Route path="/owner/listings" element={<MyListingsPage />} />
            <Route path="/owner/requests" element={<RequestsPage />} />
            <Route path="/owner/messages" element={<OwnerMessagesPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute roles={["admin"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsersPage />} />
            <Route path="/admin/listings" element={<ManageListingsPage />} />
            <Route path="/admin/activity" element={<PlatformActivityPage />} />
          </Route>

          {/* routes available to any authenticated user (all roles) */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
