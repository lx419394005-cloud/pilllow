"use client";

import { useState } from "react";
import IntentOverlay from "@/components/intent/IntentOverlay";
import Workspace from "@/components/Workspace";

export default function Home() {
  const [intent, setIntent] = useState<{ subject: string; target: string } | null>(
    null
  );

  const handleIntentComplete = (subject: string, target: string) => {
    setIntent({ subject, target });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
      {!intent ? (
        <IntentOverlay onComplete={handleIntentComplete} />
      ) : (
        <Workspace subject={intent.subject} target={intent.target} />
      )}
    </main>
  );
}
