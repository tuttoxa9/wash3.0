import type React from "react";
import { useRef } from "react";
import { Drawer } from "vaul";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  /** If true, the sheet takes up to 95vh (for large content) */
  fullHeight?: boolean;
  /** Optional title displayed at top with drag handle */
  title?: string;
  /** If true, the outer container won't scroll automatically, letting children manage their own scrolling layout */
  disableScroll?: boolean;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  children,
  className = "",
  fullHeight = false,
  title,
  disableScroll = false,
}) => {
  const returnFocus = useRef<HTMLElement | null>(null);

  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="workspace-dialog-overlay" />
        <Drawer.Content
          className={`workspace-dialog ${fullHeight ? "workspace-dialog-tall" : ""}
            ${className}`}
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            if (returnFocus.current?.isConnected) {
              event.preventDefault();
              returnFocus.current.focus();
            }
          }}
        >
          <div className="shrink-0 md:hidden" aria-hidden="true">
            <div className="workspace-sheet-handle" />
          </div>

          <Drawer.Title className={title ? "workspace-dialog-title" : "sr-only"}>
            {title ?? "Диалог Detail Lab"}
          </Drawer.Title>

          <div className={`flex flex-1 flex-col min-h-0 w-full ${disableScroll ? "overflow-hidden" : "overflow-y-auto overflow-x-hidden workspace-dialog-scroll"}`}>
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};

export default BottomSheet;
