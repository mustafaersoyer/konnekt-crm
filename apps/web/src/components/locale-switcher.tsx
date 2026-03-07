"use client";

import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { locales, localeNames, type Locale } from "@/i18n/config";

const COOKIE_NAME = "NEXT_LOCALE";

function setLocaleCookie(locale: Locale) {
  document.cookie = `${COOKIE_NAME}=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
}

interface LocaleSwitcherProps {
  compact?: boolean;
}

export function LocaleSwitcher({ compact }: LocaleSwitcherProps) {
  const currentLocale = useLocale() as Locale;
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as Locale;
    if (next === currentLocale) return;
    setLocaleCookie(next);
    router.refresh();
  }

  if (compact) {
    return (
      <div className="relative inline-flex items-center">
        <Globe size={14} className="pointer-events-none absolute left-0 text-sidebar-text/70" />
        <select
          value={currentLocale}
          onChange={handleChange}
          className="cursor-pointer appearance-none bg-transparent py-0.5 pl-5 pr-1 text-[11px] text-sidebar-text/70 outline-none hover:text-sidebar-text-active"
        >
          {locales.map((loc) => (
            <option key={loc} value={loc}>
              {localeNames[loc]}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center gap-1.5">
      <Globe size={15} className="pointer-events-none text-sidebar-text" />
      <select
        value={currentLocale}
        onChange={handleChange}
        className="cursor-pointer appearance-none bg-transparent py-1 pr-2 text-[12.5px] text-sidebar-text outline-none hover:text-sidebar-text-active"
      >
        {locales.map((loc) => (
          <option key={loc} value={loc}>
            {localeNames[loc]}
          </option>
        ))}
      </select>
    </div>
  );
}
