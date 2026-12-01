
import { useCallback, useEffect, useState } from "react";
import { ambilProfil } from "../api/auth";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import type { StatusPermintaan } from "./statusPermintaan";

type HasilProfil = Awaited<ReturnType<typeof ambilProfil>>;

type Selesai =
  | { kunci: number; status: "berhasil"; data: HasilProfil }
  | { kunci: number; status: "gagal"; error: ApiError };

export function useProfil() {
  const [versi, setVersi] = useState(0);
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  useEffect(() => {
    const pengendali = new AbortController();
    const kunciPermintaan = versi;

    ambilProfil({ signal: pengendali.signal })
      .then((data) => {
        setSelesai({
          kunci: kunciPermintaan,
          status: "berhasil",
          data,
        });
      })
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return;

        setSelesai({
          kunci: kunciPermintaan,
          status: "gagal",
          error: keApiError(err),
        });
      });

    return () => pengendali.abort();
  }, [versi]);

  const hasil: StatusPermintaan<HasilProfil> =
    selesai !== null && selesai.kunci === versi
      ? selesai
      : { status: "memuat" };

  const muatUlang = useCallback(() => {
    setVersi((v) => v + 1);
  }, []);

  return { hasil, muatUlang };
}
