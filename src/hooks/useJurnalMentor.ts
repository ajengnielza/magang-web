import { useCallback, useEffect, useState } from "react";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import { ambilSemuaJurnal } from "../api/jurnal";
import type { FilterStatus } from "../utils/parameter";
import type { StatusPermintaan } from "./statusPermintaan";
import type { HasilJurnal } from "./useJurnalSaya";

type Selesai =
  | { kunci: string; status: "berhasil"; data: HasilJurnal }
  | { kunci: string; status: "gagal"; error: ApiError };

export function useJurnalMentor(halaman: number, filter: FilterStatus) {
  const [versi, setVersi] = useState(0);
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  const kunci = `${halaman}:${filter}:${versi}`;

  useEffect(() => {
    const pengendali = new AbortController();

    ambilSemuaJurnal({
      halaman,
      status: filter === "semua" ? undefined : filter,
      signal: pengendali.signal,
    })
      .then((data) => setSelesai({ kunci, status: "berhasil", data }))
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return;

        setSelesai({
          kunci,
          status: "gagal",
          error: keApiError(err),
        });
      });

    return () => pengendali.abort();
  }, [halaman, filter, kunci]);

  const hasil: StatusPermintaan<HasilJurnal> =
    selesai !== null && selesai.kunci === kunci
      ? selesai
      : { status: "memuat" };

  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { hasil, muatUlang };
}