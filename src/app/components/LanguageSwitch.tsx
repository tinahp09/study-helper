import { Languages, RotateCcw } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export function LanguageSwitch() {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 transition-all"
    >
      <Languages size={14} className="text-white" />
      <span className="text-white text-xs" style={{ fontWeight: 500 }}>
        {language === "en" ? "FA" : "EN"}
      </span>
    </button>
  );
}