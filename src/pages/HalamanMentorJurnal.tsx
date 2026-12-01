
import { useSearchParams } from "react-router";
import { reviewJurnal } from "../api/jurnal";
import type { ReviewJurnalRequest } from "../api/types";
import BarisJurnalMentor from "../components/jurnal/BarisJurnalMentor";
import FilterStatusJurnal from "../components/jurnal/FilterStatusJurnal";
import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import Kartu from "../components/ui/Kartu";
import { useJurnalMentor } from "../hooks/useJurnalMentor";
import { bacaHalaman } from "../utils/parameter";
import { adalahFilterStatus } from "../utils/guard";
import type { FilterStatus } from "../types/jurnal";

export default function HalamanMentorJurnal() {
  const [params, setParams] = useSearchParams();

  // Membaca dan memvalidasi parameter URL
  const halaman = bacaHalaman(params.get("halaman"));
  const statusParam = params.get("status");

  const filter: FilterStatus =
    statusParam !== null && adalahFilterStatus(statusParam)
      ? statusParam
      : "semua";

  const { hasil, muatUlang } = useJurnalMentor(halaman, filter);

  function gantiHalaman(tujuan: number) {
    const baru = new URLSearchParams(params);
    baru.set("halaman", String(tujuan));
    setParams(baru);
  }

  function ubahFilter(nilai: FilterStatus) {
    const baru = new URLSearchParams();

    if (nilai !== "semua") {
      baru.set("status", nilai);
    }

    setParams(baru);
  }

  async function review(
    id: number,
    data: ReviewJurnalRequest
  ): Promise<void> {
    await reviewJurnal(id, data);
    muatUlang();
  }

  return (
    <>
      <h1>Panel Mentor</h1>

      <Kartu judul="Filter">
        <FilterStatusJurnal nilai={filter} onUbah={ubahFilter} />
      </Kartu>

      <Kartu judul="Semua jurnal">
        <HasilDaftarJurnal
          hasil={hasil}
          onMuatUlang={muatUlang}
          onGantiHalaman={gantiHalaman}
          pesanKosong={
            filter === "semua"
              ? "Belum ada jurnal."
              : "Tidak ada jurnal dengan status ini."
          }
          tampilkan={(daftar) =>
            daftar.map((j) => (
              <BarisJurnalMentor
                key={j.id}
                jurnal={j}
                onReview={review}
              />
            ))
          }
        />
      </Kartu>
    </>
  );
}
