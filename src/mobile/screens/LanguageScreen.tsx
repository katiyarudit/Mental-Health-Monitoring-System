"use client";

import React, { useState } from "react";
import { Search, Volume2, Volume1, ArrowRight, Check } from "lucide-react";

interface Props {
  onNext: () => void;
}

const LANGUAGES = [
  { code: "en", name: "English", english: "English" },
  { code: "hi", name: "हिंदी", english: "Hindi" },
  { code: "mr", name: "मराठी", english: "Marathi" },
  { code: "bn", name: "বাংলা", english: "Bengali" },
  { code: "ta", name: "தமிழ்", english: "Tamil" },
  { code: "te", name: "తెలుగు", english: "Telugu" },
];

export default function LanguageScreen({ onNext }: Props) {
  const [selected, setSelected] = useState("hi");
  const [search, setSearch] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);

  const filteredLanguages = LANGUAGES.filter(
    (lang) =>
      lang.name.toLowerCase().includes(search.toLowerCase()) ||
      lang.english.toLowerCase().includes(search.toLowerCase())
  );

  const handlePlayAudio = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    setPlaying(code);
    setTimeout(() => setPlaying(null), 1500);
  };

  const handleContinue = () => {
    const chosen = LANGUAGES.find((l) => l.code === selected);
    if (chosen && typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_language", chosen.english);
    }
    onNext();
  };

  return (
    <div className="flex flex-col h-full bg-surface px-5 pt-7 pb-6">
      {/* Header */}
      <div className="mb-4 shrink-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          Step 1 of 3
        </p>
        <h1 className="text-2xl font-bold font-display text-navy-950 leading-tight">
          Choose your language
        </h1>
        <p className="text-sm text-slate-600 mt-1">अपनी भाषा चुनें</p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4 shrink-0">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search language..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-semibold text-navy-950 outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-500/15 transition-colors shadow-2xs placeholder:text-slate-400"
        />
      </div>

      {/* Language List */}
      <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto pb-4 pr-0.5">
        {filteredLanguages.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => setSelected(lang.code)}
              className={`w-full flex items-center p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.98] cursor-pointer ${
                isSelected
                  ? "border-navy-700 bg-white shadow-md shadow-navy-900/5"
                  : "border-slate-200/80 bg-white hover:border-navy-200 shadow-2xs"
              }`}
            >
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xl font-bold font-display leading-snug ${
                    isSelected ? "text-navy-950" : "text-slate-800"
                  }`}
                >
                  {lang.name}
                </p>
                <p className="text-xs font-medium text-slate-500">{lang.english}</p>
              </div>

              {/* Audio Preview Button */}
              <span
                role="button"
                tabIndex={0}
                aria-label={`Preview ${lang.english} pronunciation`}
                onClick={(e) => handlePlayAudio(e, lang.code)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handlePlayAudio(e as unknown as React.MouseEvent, lang.code);
                  }
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 transition-colors shrink-0 ${
                  playing === lang.code
                    ? "bg-navy-100 text-navy-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {playing === lang.code ? (
                  <Volume1 className="w-5 h-5 animate-pulse" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </span>

              {/* Selection Indicator */}
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? "border-navy-700 bg-navy-700 text-white"
                    : "border-slate-300 bg-slate-50"
                }`}
              >
                {isSelected && <Check className="w-4 h-4 stroke-[2.5]" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer / Continue CTA */}
      <div className="shrink-0 pt-2">
        <button
          onClick={handleContinue}
          className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display shadow-lg shadow-navy-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
