
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { buatJurnal } from "../api/jurnal";
import type { JurnalBaru } from "../api/types";
import { useJurnalSaya } from "../hooks/useJurnalSaya";
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FormJurnal from "../components/jurnal/FormJurnal";
import DaftarJurnal from "../components/jurnal/DaftarJurnal";

export default function DaftarJurnalPage() {
  const [halaman, setHalaman] = useState(1);
  const queryClient = useQueryClient();

  const query = useJurnalSaya(halaman);

  async function tambahJurnal(data: JurnalBaru): Promise<void> {
    await buatJurnal(data);
    setHalaman(1);

    await queryClient.invalidateQueries({
      queryKey: ["jurnal"],
    });
  }

  switch (query.status) {
    case "pending":
      return <p role="status">Memuat jurnal...</p>;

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

      return (
        <main>
          <h1>Jurnal saya</h1>

          <FormJurnal onTambah={tambahJurnal} />

          {daftar.length === 0 ? (
            <p>Belum ada jurnal. Tulis jurnal pertamamu!</p>
          ) : (
            <DaftarJurnal jurnal={daftar} />
          )}

          <nav aria-label="Halaman jurnal">
            <Button
              size="sm"
              variant="secondary"
              disabled={query.isPlaceholderData || !meta.hasPrev}
              onClick={() => setHalaman((h) => h - 1)}
            >
              Sebelumnya
            </Button>

            <span>
              {" "}
              Halaman {meta.page} dari {meta.totalPages}{" "}
            </span>

            <Button
              size="sm"
              variant="secondary"
              disabled={query.isPlaceholderData || !meta.hasNext}
              onClick={() => setHalaman((h) => h + 1)}
            >
              Berikutnya
            </Button>
          </nav>
        </main>
      );
    }
  }
}
