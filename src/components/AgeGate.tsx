import { useState } from "react";
import { useAgeVerified } from "@/lib/storage";
import logoAsset from "@/assets/logo-vapespot.webp.asset.json";

export function AgeGate({ children }: { children: React.ReactNode }) {
  const { verified, verify } = useAgeVerified();
  const [denied, setDenied] = useState(false);

  return (
    <>
      {children}
      {!verified && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 py-10">
          <div className="w-full max-w-sm flex flex-col items-center text-center">
            <img
              src={logoAsset.url}
              alt="Vape Spot"
              className="h-12 w-auto object-contain"
            />

            <div className="mt-10 flex items-center gap-3 text-neutral-300">
              <span className="h-px w-16 bg-neutral-200" />
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
              <span className="h-px w-16 bg-neutral-200" />
            </div>

            <h1 className="mt-10 text-3xl font-bold text-black tracking-tight">
              Are you 18 or older?
            </h1>
            <p className="mt-4 text-base leading-relaxed text-neutral-500">
              You must be 18 years or older
              <br />
              to access this website.
            </p>

            <div className="mt-10 w-full space-y-3">
              <button
                onClick={verify}
                className="w-full h-14 rounded-xl bg-black text-white font-semibold text-base active:opacity-90 transition"
              >
                Yes, I am 18 or older
              </button>
              <button
                onClick={() => setDenied(true)}
                className="w-full h-14 rounded-xl bg-white text-black font-semibold text-base border border-black active:bg-neutral-50 transition"
              >
                No, I am under 18
              </button>
            </div>

            {denied && (
              <p className="mt-6 text-sm text-red-600">
                You must be 18+ to access this catalogue.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
