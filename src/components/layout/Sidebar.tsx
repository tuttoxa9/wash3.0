import Modal from "@/components/ui/modal";
import { Drawer } from "vaul";
import { useAppContext } from "@/lib/context/AppContext";
import { useAuth } from "@/lib/context/AuthContext";
import { dailyReportService } from "@/lib/services/supabaseService";
import type { ThemeMode } from "@/lib/types";
import {
  Download,
  Droplets,
  HelpCircle,
  History,
  LogOut,
  Moon,
  Plus,
  StickyNote,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import type React from "react";
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import { workspaces } from "./workspaceNavigation";
import ChangelogModal from "../ui/ChangelogModal";
import HelpModal from "../ui/HelpModal";
import { CURRENT_VERSION } from "@/lib/changelog";
import { toast } from "sonner";

interface SidebarProps {
  workspace: "wash" | "okleyka";
  outstandingCount: number;
  isMobileOpen: boolean;
  closeMobileMenu: () => void;
  restoreMenuFocus: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  workspace,
  outstandingCount,
  isMobileOpen,
  closeMobileMenu,
  restoreMenuFocus,
}) => {
  const { state, dispatch } = useAppContext();
  const { logout } = useAuth();

  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [isChangelogModalOpen, setIsChangelogModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");

  const currentReport = state.dailyReports[state.currentDate];
  const notes = currentReport?.notes || [];

  const uncalculatedCount = currentReport?.records?.filter((record) => {
    const isUncalculatedType = record.serviceType === "wrap_execution" || record.serviceType === "detailing";
    const hasExecutors = record.employeeIds && record.employeeIds.length > 0;
    const hasNoManualSalary = !record.manualWrapperSalary && !record.paymentMethod?.manualWrapperSalary;
    
    const individualSalaries = record.paymentMethod?.individualSalaries;
    const individualSalariesSum = individualSalaries 
      ? Object.values(individualSalaries).reduce((sum, v) => sum + (v || 0), 0) 
      : 0;
    const hasNoIndividualSalaries = individualSalariesSum === 0;

    return isUncalculatedType && hasExecutors && hasNoManualSalary && hasNoIndividualSalaries;
  }).length || 0;

  const handleAddNote = async () => {
    if (!newNoteText.trim()) return;
    if (!currentReport) {
      toast.error("Сначала начните смену");
      return;
    }

    const newNote = {
      id: crypto.randomUUID(),
      text: newNoteText.trim(),
      createdAt: new Date().toISOString(),
    };

    const updatedReport = {
      ...currentReport,
      notes: [...notes, newNote],
    };

    try {
      const success = await dailyReportService.updateReport(updatedReport);
      if (success) {
        dispatch({
          type: "SET_DAILY_REPORT",
          payload: { date: state.currentDate, report: updatedReport },
        });
        setNewNoteText("");
        toast.success("Заметка добавлена");
      } else {
        toast.error("Не удалось сохранить заметку");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ошибка при сохранении заметки");
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!currentReport) return;

    const updatedReport = {
      ...currentReport,
      notes: notes.filter((n) => n.id !== noteId),
    };

    try {
      const success = await dailyReportService.updateReport(updatedReport);
      if (success) {
        dispatch({
          type: "SET_DAILY_REPORT",
          payload: { date: state.currentDate, report: updatedReport },
        });
        toast.success("Заметка удалена");
      } else {
        toast.error("Не удалось удалить заметку");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ошибка при удалении заметки");
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleThemeChange = (newTheme: ThemeMode) => {
    dispatch({ type: "SET_THEME", payload: newTheme });
  };

  const handleInstallPWA = async () => {
    const deferredPrompt = (window as any).deferredPrompt;

    // Проверяем, запущено ли приложение в режиме PWA
    const isInStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes("android-app://");

    if (isInStandaloneMode) {
      alert("Приложение уже установлено!");
      return;
    }

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;

        if (choiceResult.outcome === "accepted") {
          console.log("[Sidebar] PWA установлено");
        } else {
          console.log("[Sidebar] Пользователь отказался от установки");
        }

        (window as any).deferredPrompt = null;
      } catch (error) {
        console.error("[Sidebar] Ошибка при установке PWA:", error);
      }
    } else {
      // Определяем тип устройства и браузер для более точных инструкций
      const userAgent = navigator.userAgent;
      const isIOS = /iPad|iPhone|iPod/.test(userAgent);
      const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
      const isChrome = /Chrome/.test(userAgent);
      const isFirefox = /Firefox/.test(userAgent);
      const isAndroid = /Android/.test(userAgent);

      let message = "";

      if (isIOS) {
        if (isSafari) {
          message =
            'Для установки приложения:\n1. Нажмите кнопку "Поделиться" внизу экрана\n2. Выберите "На экран Домой"\n3. Нажмите "Добавить"';
        } else {
          message = "Для установки на iOS используйте Safari браузер";
        }
      } else if (isAndroid) {
        if (isChrome) {
          message =
            'Для установки приложения:\n1. Нажмите на меню браузера (⋮)\n2. Выберите "Установить приложение"\n3. Нажмите "Установить"';
        } else if (isFirefox) {
          message =
            'Для установки приложения:\n1. Нажмите на меню браузера\n2. Выберите "Установить"\n3. Нажмите "Добавить на главный экран"';
        } else {
          message = "Для установки используйте Chrome или Firefox браузер";
        }
      } else {
        // Desktop
        if (isChrome) {
          message =
            'Для установки приложения:\n1. Нажмите на иконку установки в адресной строке\n2. Нажмите "Установить"';
        } else {
          message =
            "Для установки приложения используйте Chrome, Edge или другой современный браузер";
        }
      }

      alert(message);
    }
  };

  const isWash = workspace === "wash";
  const { links } = workspaces[workspace];
  const badgeRoute = isWash ? "/wash/services" : "/okleyka/unpaid";
  const badgeCount = isWash ? uncalculatedCount : outstandingCount;

  const sidebarContent = (
    <div className="flex flex-col h-full relative w-full">
      <div className="workspace-sidebar-heading">
        <div className="workspace-brand">
          <span className="workspace-brand-mark"><Droplets size={18} aria-hidden="true" /></span>
          <span>Detail Lab</span>
        </div>
        <button type="button" onClick={closeMobileMenu} className="workspace-icon-button md:hidden" aria-label="Закрыть меню">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="hidden md:block workspace-switcher-wrapper">
        <WorkspaceSwitcher workspace={workspace} />
      </div>
      <nav className="workspace-mobile-switcher" aria-label="Разделы Detail Lab">
        {Object.values(workspaces).map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={closeMobileMenu}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <nav className="workspace-sidebar-nav" aria-label={workspaces[workspace].label}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end onClick={closeMobileMenu} className="workspace-sidebar-link">
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {to === badgeRoute && badgeCount > 0 && <span className="workspace-sidebar-badge">{badgeCount > 99 ? "99+" : badgeCount}</span>}
          </NavLink>
        ))}

        {isWash && (<>
        {/* Справка и Инструкции */}
        <button
          onClick={() => {
            setIsHelpModalOpen(true);
            if (isMobileOpen) closeMobileMenu();
          }}
          className="workspace-sidebar-link w-full text-left"
        >
          <HelpCircle className="w-5 h-5" />
          <span>Справка</span>
        </button>

        {/* Заметки смены - Mobile View (Button only) */}
        <button
          onClick={() => {
            if (!currentReport) {
              toast.error("Выберите дату со сменой");
              return;
            }
            setIsNotesModalOpen(true);
            if (isMobileOpen) closeMobileMenu();
          }}
          className="workspace-sidebar-link md:hidden w-full justify-between group"
        >
          <div className="flex items-center gap-3">
            <StickyNote className="w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" />
            <span className="font-medium">Заметки</span>
          </div>
          {notes.length > 0 ? (
            <div className="flex items-center justify-center min-w-[20px] h-[20px] px-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full">
              {notes.length}
            </div>
          ) : (
            <Plus className="w-4 h-4 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity" />
          )}
        </button>

        {/* Заметки смены - Desktop View (Preview block) */}
        <div className="hidden md:block mt-5">
          <div className="flex items-center justify-between mb-2 px-2">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <StickyNote className="w-3.5 h-3.5" />
              Заметки смены
            </h3>
            <button
              onClick={() => setIsNotesModalOpen(true)}
              className="p-1 hover:bg-secondary rounded-md transition-colors"
              title="Добавить заметку"
            >
              <Plus className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>
          <div
            className="space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar pr-1 cursor-pointer"
            onClick={() => {
              if (!currentReport) {
                toast.error("Выберите дату со сменой");
                return;
              }
              setIsNotesModalOpen(true);
            }}
          >
            {notes.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-4 bg-muted/10 rounded-lg border border-border/40 border-dashed">
                Нет заметок за смену
              </div>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="text-xs bg-muted/20 border border-border/40 p-2.5 rounded-lg hover:bg-muted/40 transition-colors line-clamp-2"
                  title={note.text}
                >
                  {note.text}
                </div>
              ))
            )}
          </div>
        </div>
        </>)}
      </nav>

      {/* Настройки интерфейса (Тема и Выход) */}
      <div className="workspace-sidebar-footer">
        <div>
          <p className="text-xs text-muted-foreground mb-2 px-1">
            Тема оформления
          </p>
          <div className="segmented-control">
            <button
              onClick={() => handleThemeChange("light")}
              className={state.theme === "light" ? "active" : ""}
              aria-label="Светлая тема"
              aria-pressed={state.theme === "light"}
            >
              <Sun className="w-4 h-4 mx-auto" />
            </button>
            <button
              onClick={() => handleThemeChange("dark")}
              className={state.theme === "dark" ? "active" : ""}
              aria-label="Темная тема"
              aria-pressed={state.theme === "dark"}
            >
              <Moon className="w-4 h-4 mx-auto" />
            </button>
            <button
              onClick={() => handleThemeChange("black")}
              className={state.theme === "black" ? "active" : ""}
              aria-label="Черная тема"
              aria-pressed={state.theme === "black"}
            >
              <span className="flex items-center justify-center font-bold text-xs">
                B
              </span>
            </button>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="workspace-sidebar-link workspace-logout w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Выйти</span>
        </button>
      </div>

      {/* Кнопка установки PWA и Футер */}
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground shrink-0 px-1">
        <div>
          <p>© {new Date().getFullYear()} Detail Lab</p>
          <button
            onClick={() => setIsChangelogModalOpen(true)}
            className="mt-0.5 flex items-center gap-1.5 hover:text-foreground transition-colors group cursor-pointer text-left"
            title="Посмотреть историю обновлений"
          >
            <span>{CURRENT_VERSION}</span>
            <History className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        <button
          onClick={handleInstallPWA}
          className="p-2 rounded-lg bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
          title="Установить приложение"
          aria-label="Установить приложение"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="workspace-sidebar">
        {sidebarContent}
      </aside>

      <Drawer.Root
        open={isMobileOpen}
        onOpenChange={(open) => { if (!open) closeMobileMenu(); }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="workspace-menu-overlay md:hidden" />
          <Drawer.Content
            className="workspace-menu-sheet md:hidden"
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              restoreMenuFocus();
            }}
          >
            <Drawer.Title className="sr-only">Меню Detail Lab</Drawer.Title>
            <div className="workspace-sheet-handle" aria-hidden="true" />
            {sidebarContent}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Модальное окно заметок */}
      {isNotesModalOpen && (
        <Modal
          isOpen={isNotesModalOpen}
          onClose={() => setIsNotesModalOpen(false)}
          className="md:max-w-xl"
        >
          <div className="p-4 flex flex-col h-[75vh] max-h-[600px] bg-background/50">
            <div className="flex items-center justify-between mb-4 shrink-0 relative">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <StickyNote className="w-4 h-4" />
                </div>
                Заметки смены
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pr-2 custom-scrollbar">
              {notes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm space-y-2 pb-6">
                  <div className="p-3 bg-muted/50 rounded-full">
                    <StickyNote className="w-6 h-6 opacity-40 text-primary" />
                  </div>
                  <p className="font-medium text-xs">Здесь пока нет заметок</p>
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-card border border-border/40 rounded-xl p-3 group relative shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <p className="text-[13px] text-foreground/90 leading-relaxed whitespace-pre-wrap pr-6">
                      {note.text}
                    </p>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-border/20">
                      <span className="text-[10px] font-medium text-muted-foreground/60">
                        {new Date(note.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-destructive/50 hover:text-destructive p-1 rounded-md transition-colors opacity-100 sm:opacity-0 group-hover:opacity-100 flex items-center"
                        title="Удалить заметку"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 shrink-0 relative">
              <div className="flex items-end gap-1.5 bg-muted/20 p-1.5 rounded-xl border border-border/60 focus-within:border-primary/40 focus-within:bg-background transition-colors">
                <textarea
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddNote();
                    }
                  }}
                  placeholder="Новая заметка..."
                  className="w-full bg-transparent border-none px-2.5 py-1.5 text-[13px] focus:outline-none resize-none min-h-[36px] max-h-[100px] placeholder:text-muted-foreground/50 custom-scrollbar leading-relaxed"
                  rows={1}
                />
                <button
                  onClick={handleAddNote}
                  disabled={!newNoteText.trim()}
                  className="h-9 w-9 shrink-0 flex items-center justify-center bg-primary/90 text-primary-foreground rounded-lg disabled:opacity-40 hover:bg-primary transition-all active:scale-95 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <ChangelogModal
        isOpen={isChangelogModalOpen}
        onClose={() => setIsChangelogModalOpen(false)}
      />
      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
      />
    </>
  );
};

export default Sidebar;
