/* ============================================================================
   NOCTY — WindowControls
   Custom titlebar drag region + minimize / maximize / close buttons.
   All Tauri calls are guarded so plain `npm run dev` (web preview) keeps working.
   ============================================================================ */

import { useEffect, useRef, type ReactNode } from "react";
import { Minimize, Maximize, X } from "lucide-react";
import {
  minimizeWindow,
  toggleMaximizeWindow,
  closeWindow,
  startDragging,
} from "@/lib/tauri";

export const WindowControls = () => {
  const dragRef = useRef<HTMLDivElement>(null);

  // -webkit-app-region: drag enables native titlebar dragging on macOS.
  // On Windows, dragging is driven by startDragging() invoked on mouseDown.
  useEffect(() => {
    if (dragRef.current) {
      dragRef.current.style.setProperty("-webkit-app-region", "drag");
    }
  }, []);

  const handleDragStart = async (e: React.MouseEvent): Promise<void> => {
    if (e.button !== 0) return;
    e.preventDefault();
    await startDragging();
  };

  return (
    <div
      ref={dragRef}
      className="-mt-1 flex items-center gap-1 px-4 h-10"
      onMouseDown={handleDragStart}
    >
      <div className="flex items-center gap-2">
        <WindowButton
          icon={<Minimize size={12} strokeWidth={2.2} />}
          onClick={minimizeWindow}
          hint="Minimize"
        />
        <WindowButton
          icon={<Maximize size={12} strokeWidth={2.2} />}
          onClick={toggleMaximizeWindow}
          hint="Maximize"
        />
        <WindowButton
          icon={<X size={12} strokeWidth={2.2} />}
          onClick={closeWindow}
          hint="Close"
          accent
        />
      </div>
    </div>
  );
};

type WindowButtonProps = {
  icon: ReactNode;
  onClick: () => Promise<void> | void;
  hint?: string;
  accent?: boolean;
};

const WindowButton = ({
  icon,
  onClick,
  hint,
  accent = false,
}: WindowButtonProps) => {
  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await onClick();
  };

  return (
    <button
      onClick={handleClick}
      className={`
        relative flex h-6 w-6 items-center justify-center rounded-md
        transition-all duration-150
        ${accent ? "bg-red-500/20 text-red-400 hover:bg-red-500/40" : "text-white/60 hover:text-white hover:bg-white/10"}
      `}
      aria-label={hint}
    >
      <span className="absolute -inset-0.5 rounded-md opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none bg-white/10" />
      {icon}
    </button>
  );
};
