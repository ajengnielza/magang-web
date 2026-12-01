
import type { ReactNode } from "react";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import type { StatusPermintaan } from "../../hooks/statusPermintaan";
import type { HasilJurnal } from "../../hooks/useJurnalSaya";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import DaftarJurnal from "./DaftarJurnal";

interface HasilDaftarJurnalProps {
  hasil: StatusPermintaan<HasilJurnal>;
  onMuatUlang: () => void;
  onGantiHalaman: (halaman: number) => void;
  onHapus?: (id: number) => void;
  pesanKosong?: string;
  tampilkan?: (daftar: readonly Jurnal[]) => ReactNode;
}

export default function HasilDaftarJurnal({
  hasil,
  onMuatUlang,
  onGantiHalaman,
  onHapus,
  pesanKosong,
  tampilkan,
}: HasilDaftarJurnalProps) {
  switch (hasil.status) {
    case "memuat":
      return <p role="status">Memuat jurnal...</p>;

    case "gagal": {
      const laporan = kodeLaporan(hasil.error);

      return (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(hasil.error)}</p>
          {laporan && <p>{laporan}</p>}
          <Button size="sm" onClick={onMuatUlang}>
            Coba lagi
          </Button>
        </Alert>
      );
    }

    case "berhasil": {
      const { daftar, meta } = hasil.data;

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

      return (
        <>
          {tampilkan ? (
            tampilkan(daftar)
          ) : (
            <DaftarJurnal jurnal={daftar} onHapus={onHapus} />
          )}

          <nav aria-label="Halaman">
            <Button
              size="sm"
              variant="secondary"
              disabled={!meta.hasPrev}
              onClick={() => onGantiHalaman(meta.page - 1)}
            >
              Sebelumnya
            </Button>

            <span>
              Halaman {meta.page} dari {meta.totalPages}
            </span>

            <Button
              size="sm"
              variant="secondary"
              disabled={!meta.hasNext}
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
