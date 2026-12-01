import { MotionConfig } from "framer-motion";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/layout/Layout";
import OkleykaLayout from "@/components/okleyka/OkleykaLayout";
import { AuthProvider } from "@/lib/context/AuthContext";
import { NotificationProvider } from "@/lib/context/NotificationContext";
import { OkleykaProvider } from "@/lib/context/OkleykaContext";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import RecordsPage from "@/pages/RecordsPage";
import PayoutsPage from "@/pages/PayoutsPage";
import ServicesPage from "@/pages/ServicesPage";
import OkleykaHomePage from "@/pages/okleyka/OkleykaHomePage";
import OkleykaOrdersPage from "@/pages/okleyka/OkleykaOrdersPage";
import OkleykaPayoutsPage from "@/pages/okleyka/OkleykaPayoutsPage";
import OkleykaUnpaidPage from "@/pages/okleyka/OkleykaUnpaidPage";
import OkleykaAppointmentsPage from "@/pages/okleyka/OkleykaAppointmentsPage";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";

function LoadingRoute() {
  return <div className="workspace-entry" role="status">Загрузка…</div>;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/wash" replace />
  },
  {
    path: "/menu",
    HydrateFallback: LoadingRoute,
    lazy: async () => ({ Component: (await import("@/pages/DesktopPage")).default }),
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/crm",
    HydrateFallback: LoadingRoute,
    element: <ProtectedRoute />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import("@/pages/CrmPage")).default }),
      },
    ],
  },
  {
    path: "/wash",
    HydrateFallback: LoadingRoute,
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: "records",
            element: <RecordsPage />,
          },
          {
            path: "reports",
            lazy: async () => ({ Component: (await import("@/pages/ReportsPage")).default }),
          },
          {
            path: "payouts",
            element: <PayoutsPage />,
          },
          {
            path: "services",
            element: <ServicesPage />,
          },
          {
            path: "settings",
            lazy: async () => ({ Component: (await import("@/pages/SettingsPage")).default }),
          },
        ],
      },
    ],
  },
  {
    path: "/okleyka",
    HydrateFallback: LoadingRoute,
    element: <ProtectedRoute />,
    children: [
      {
        element: (
          <OkleykaProvider>
            <OkleykaLayout />
          </OkleykaProvider>
        ),
        children: [
          {
            index: true,
            element: <OkleykaHomePage />,
          },
          {
            path: "orders",
            element: <OkleykaOrdersPage />,
          },
          {
            path: "appointments",
            element: <OkleykaAppointmentsPage />,
          },
          {
            path: "reports",
            lazy: async () => ({ Component: (await import("@/pages/okleyka/OkleykaReportsPage")).default }),
          },
          {
            path: "payouts",
            element: <OkleykaPayoutsPage />,
          },
          {
            path: "unpaid",
            element: <OkleykaUnpaidPage />,
          },
          {
            path: "settings",
            lazy: async () => ({ Component: (await import("@/pages/okleyka/OkleykaSettingsPage")).default }),
          },
        ],
      },
    ],
  },
]);

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
