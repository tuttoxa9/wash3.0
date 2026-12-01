import NotificationPanel from "@/components/NotificationPanel";
import { useNotifications } from "@/lib/context/NotificationContext";
import { ChevronRight, Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Toaster, toast } from "sonner";
import Sidebar from "./Sidebar";
import { workspaces } from "./workspaceNavigation";

export default function Layout({ workspace = "wash", outstandingCount = 0 }: {
  workspace?: "wash" | "okleyka";
  outstandingCount?: number;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const { addNotification } = useNotifications();
  const { pathname } = useLocation();
  const { label, icon: WorkspaceIcon, links } = workspaces[workspace];
  const currentPage = links.find(({ to }) => to === pathname) ?? links[0];
  const mobileLinks = links.slice(0, 3);

  useEffect(() => {
    const breakpoint = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (breakpoint.matches) setMenuOpen(false); };
    breakpoint.addEventListener("change", closeOnDesktop);
    return () => breakpoint.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    main.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (workspace !== "wash") return;
    const originalToast = {
      success: toast.success, error: toast.error, info: toast.info, warning: toast.warning,
    };

    for (const type of Object.keys(originalToast) as Array<keyof typeof originalToast>) {
      toast[type] = (message, options) => {
        if (typeof message === "string") addNotification({ type, title: message });
        return originalToast[type](message, options);
      };
    }

    return () => { Object.assign(toast, originalToast); };
  }, [addNotification, workspace]);

  return (
    <div className="workspace-root">
      <div vaul-drawer-wrapper="" className="workspace-frame">
        <Sidebar
          key={workspace}
          workspace={workspace}
          outstandingCount={outstandingCount}
          isMobileOpen={menuOpen}
          closeMobileMenu={() => setMenuOpen(false)}
          restoreMenuFocus={() => menuButton.current?.focus()}
        />
        <header className="workspace-topbar">
          <div className="workspace-trail">
            <WorkspaceIcon size={17} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight size={13} aria-hidden="true" />
            <strong>{currentPage.label}</strong>
          </div>
          {workspace === "wash" && <NotificationPanel />}
        </header>
        <main className="workspace-main" ref={main}>
          <div className="workspace-page" data-section={currentPage.to}>
            <Outlet />
          </div>
        </main>
        <nav className="workspace-dock" aria-label="Быстрая навигация">
          {mobileLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className="workspace-dock-item">
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            ref={menuButton}
            type="button"
            className="workspace-dock-item"
            data-current={!mobileLinks.includes(currentPage) || undefined}
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
          >
            <Ellipsis size={19} aria-hidden="true" />
            <span>Ещё</span>
            {outstandingCount > 0 && <span className="workspace-dock-indicator" aria-hidden="true" />}
          </button>
        </nav>
        <Toaster position="top-right" richColors />
      </div>
    </div>
  );
}
