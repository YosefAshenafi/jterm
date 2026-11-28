import { ReactNode } from "react";
import { useStore } from "../state/store";
import { SidebarView } from "../state/store";
import { ExplorerIcon, GitBranchIcon, PinIcon, SearchIcon } from "./icons";
import { hint } from "../platform";

const ITEMS: { view: SidebarView; label: string; icon: ReactNode }[] = [
  { view: "explorer", label: `Explorer  ·  ${hint("⌘B")}`, icon: <ExplorerIcon /> },
  { view: "search", label: `Search  ·  ${hint("⌘⇧F")}`, icon: <SearchIcon /> },
  { view: "git", label: `Source Control  ·  ${hint("⌘⇧G")}`, icon: <GitBranchIcon /> },
];

/** Vertical icon rail that switches the sidebar between Explorer / Search /
 * Source Control. Re-clicking the search icon refocuses its input. */
export function ActivityBar() {
  const { sidebarView, openSidebarView, gitChangesCount, sidebarOpen, setSidebarOpen, setSidebarPeek } =
    useStore();
  const togglePin = () => {
    if (sidebarOpen) setSidebarOpen(false);
    else {
      setSidebarOpen(true);
      setSidebarPeek(false);
    }
  };
  return (
    <div className="activity-bar">
      {ITEMS.map((it) => (
        <button
          key={it.view}
          className={`activity-btn${sidebarView === it.view ? " active" : ""}`}
          title={it.label}
          aria-label={it.label}
          aria-pressed={sidebarView === it.view}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => openSidebarView(it.view)}
        >
          {it.icon}
          {it.view === "git" && gitChangesCount > 0 && (
            <span className="activity-badge">{gitChangesCount}</span>
          )}
        </button>
      ))}
      <button
        className={`activity-btn activity-pin${sidebarOpen ? " active" : ""}`}
        title={sidebarOpen ? "Unpin sidebar (auto-hide)" : "Pin sidebar open"}
        aria-label={sidebarOpen ? "Unpin sidebar" : "Pin sidebar open"}
        aria-pressed={sidebarOpen}
        onPointerDown={(e) => e.preventDefault()}
        onClick={togglePin}
      >
        <PinIcon />
      </button>
    </div>
  );
}
