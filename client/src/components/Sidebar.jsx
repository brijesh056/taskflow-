import { NavLink } from "react-router-dom";
import { HiOutlineSquares2X2, HiOutlineViewColumns, HiOutlineUserGroup, HiOutlineXMark } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: HiOutlineSquares2X2 },
  { to: "/boards", label: "Boards", icon: HiOutlineViewColumns },
];

const Sidebar = ({ mobileOpen, onClose }) => {
  const { user } = useAuth();

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-brand-gradient text-white shadow-card"
        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
    }`;

  const content = (
    <>
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-card shrink-0">
          <span className="text-white font-display font-bold text-lg">T</span>
        </div>
        <span className="font-display font-bold text-lg text-slate-800 dark:text-white">
          TaskFlow
        </span>
        <button onClick={onClose} className="ml-auto lg:hidden text-slate-400">
          <HiOutlineXMark size={22} />
        </button>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClasses} onClick={onClose}>
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
        {user?.role === "admin" && (
          <NavLink to="/team" className={linkClasses} onClick={onClose}>
            <HiOutlineUserGroup size={20} />
            Team
          </NavLink>
        )}
      </nav>

      <div className="mt-auto pt-6 px-2">
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/15 dark:to-accent/15 p-4">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Signed in as {user?.role}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {user?.email}
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 lg:p-4 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        {content}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <aside className="relative w-64 h-full p-4 flex flex-col bg-white dark:bg-slate-900 shadow-xl animate-in">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
