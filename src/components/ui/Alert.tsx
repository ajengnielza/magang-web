
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-[#bfdbfe] bg-[#eff6ff] text-[#1e3a8a]",
  sukses: "border-[#bbf7d0] bg-[#f0fdf4] text-[#14532d]",
  bahaya: "border-[#fecaca] bg-[#fef2f2] text-[#7f1d1d]",
};

interface AlertProps {
  tipe: Tipe;
  children: ReactNode;
}

export default function Alert({ tipe, children }: AlertProps) {
  return (
    <div
      role={tipe === "bahaya" ? "alert" : "status"}
      className={cn(
        "mb-2.5 rounded-lg border px-3.5 py-2.5",
        GAYA_TIPE[tipe],
      )}
    >
      {children}
    </div>
  );
}
