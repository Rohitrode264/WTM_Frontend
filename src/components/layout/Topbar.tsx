import { Menu, Bell } from 'lucide-react';

interface TopbarProps {
  title: string;
  onMenuClick: () => void;
}

const Topbar = ({ title, onMenuClick }: TopbarProps) => {
  return (
    <header className="bg-white border-b border-slate-100 px-4 sm:px-6 h-16 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-900">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors relative">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
