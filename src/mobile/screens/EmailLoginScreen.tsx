"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import CitizenAuthPanel from "../../components/CitizenAuthPanel";
import type { CitizenAuthUser } from "../../services/users";

interface Props {
  onSuccess: (user: CitizenAuthUser) => void;
}

/** Sign-in step inside the mobile onboarding flow. Shares the same email + password + OTP logic as the web login. */
export default function EmailLoginScreen({ onSuccess }: Props) {
  return (
    <div className="flex-1 flex flex-col px-6 py-8">
      <div className="flex items-center gap-2.5 mb-8">
        <span className="w-9 h-9 rounded-2xl bg-navy-700 text-white flex items-center justify-center">
          <ShieldCheck className="w-5 h-5" />
        </span>
        <span className="font-display text-xl font-semibold text-ink">MindSafe</span>
      </div>
      <CitizenAuthPanel onAuthenticated={onSuccess} />
    </div>
  );
}
