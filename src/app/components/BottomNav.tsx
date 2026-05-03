import { NavLink, useLocation } from "react-router";
import { Home, BookOpen, Clock, Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const navItems = [
  { to: "/", icon: Home, label: "home" },
  { to: "/results", icon: Sparkles, label: "study" },
  { to: "/history", icon: Clock, label: "history" },
];

export function BottomNav() {
  const location = useLocation();
  const { t: tr } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 z-50" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="flex items-center justify-around px-4 py-2">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive =
            to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className="flex flex-col items-center gap-0.5 px-5 py-2 rounded-2xl transition-all"
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive ? "bg-violet-100" : ""
                }`}
              >
                <Icon
                  size={20}
                  className={isActive ? "text-violet-600" : "text-gray-400"}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
              </div>
              <span
                className={`text-[10px] transition-all ${
                  isActive ? "text-violet-600" : "text-gray-400"
                }`}
                style={{ fontWeight: isActive ? 600 : 400 }}
              >
                {tr(`nav.${label}`)}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}