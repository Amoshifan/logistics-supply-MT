import type { FC } from "react";
import { Bell, Menu, UserCircle } from "lucide-react";

interface HeaderProps {
  toggleSidebar: () => void;
  title: string;
}

const Header: FC<HeaderProps> = ({ toggleSidebar, title }) => {
  return (
    <header className="bg-white border-b border-slate-100 h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleSidebar}
          className="p-2 hover:bg-slate-100 rounded-lg md:hidden"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu size={20} className="text-slate-600" />
        </button>
        <h2 className="text-xl font-semibold text-slate-800 hidden sm:block capitalize">
          {title.replace("-", " ")}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-full relative transition-colors"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-slate-700">Daniel Abba</p>
            <p className="text-xs text-slate-400">Logistics Manager</p>
          </div>
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
            <UserCircle size={24} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
