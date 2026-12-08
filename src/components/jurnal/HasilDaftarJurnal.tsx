
import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { ApiError } from "../../api/errors";
import type { HasilJurnal } from "../../api/jurnal";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import DaftarJurnal from "./DaftarJurnal";

interface HasilDaftarJurnalProps {
  query: UseQueryResult<HasilJurnal, ApiError>;
  onGantiHalaman: (halaman: number) => void;
  onHapus?: (id: number) => void;
  pesanKosong?: string;
  tampilkan?: (daftar: readonly Jurnal[]) => ReactNode;
}

export default function HasilDaftarJurnal({
  query,
  onGantiHalaman,
  onHapus,
  pesanKosong = "Belum ada jurnal. Tulis jurnal pertamamu!",
  tampilkan,
}: HasilDaftarJurnalProps) {
  switch (query.status) {
    case "pending":
      return (
        <p role="status">
          {query.fetchStatus === "paused"
            ? "Menunggu koneksi..."
            : "Memuat jurnal..."}
        </p>
      );

    case "error": {
      const laporan = kodeLaporan(query.error);

      return (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(query.error)}</p>

          {laporan && <p>{laporan}</p>}

          <Button size="sm" onClick={() => query.refetch()}>
            Coba lagi
          </Button>
        </Alert>
      );
    }

    case "success": {
      const { daftar, meta } = query.data;

      if (daftar.length === 0) {
        if (meta.total === 0) {
          return <p>{pesanKosong}</p>;
        }

        return (
          <>
            <p>Halaman ini kosong.</p>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => onGantiHalaman(1)}
            >
              Ke halaman pertama
            </Button>
          </>
        );
      }

      const sedangBerpindah = query.isPlaceholderData;

      return (
        <>
          {query.isFetching && (
            <p role="status">Memperbarui...</p>
          )}

          {query.fetchStatus === "paused" && (
            <p role="status">
              Menunggu koneksi, menampilkan data terakhir.
            </p>
          )}

          {tampilkan ? (
            tampilkan(daftar)
          ) : (
            <DaftarJurnal jurnal={daftar} onHapus={onHapus} />
          )}

          <nav aria-label="Halaman">
            <Button
              size="sm"
              variant="secondary"
              disabled={sedangBerpindah || !meta.hasPrev}
              onClick={() => onGantiHalaman(meta.page - 1)}
            >
              Sebelumnya
            </Button>

            <span>
              {" "}Halaman {meta.page} dari {meta.totalPages}{" "}
            </span>

            <Button
              size="sm"
              variant="secondary"
              disabled={sedangBerpindah || !meta.hasNext}
              onClick={() => onGantiHalaman(meta.page + 1)}
            >
              Berikutnya
            </Button>
          </nav>
        </>
      );
    }
  }
}
