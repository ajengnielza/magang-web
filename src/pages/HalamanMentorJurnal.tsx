
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import BarisJurnalMentor from "../components/jurnal/BarisJurnalMentor";
import FilterStatusJurnal from "../components/jurnal/FilterStatusJurnal";
import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import Kartu from "../components/ui/Kartu";
import {
  jurnalMentorOptions,
  useJurnalMentor,
} from "../hooks/jurnal";
import {
  bacaFilterStatus,
  bacaHalaman,
} from "../utils/parameter";
import type { FilterStatus } from "../utils/parameter";

export default function HalamanMentorJurnal() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  // URL adalah input dari luar: keduanya divalidasi.
  const halaman = bacaHalaman(params.get("halaman"));
  const filter = bacaFilterStatus(params.get("status"));

  const query = useJurnalMentor({
    halaman,
    status: filter,
  });

  // Prefetch halaman berikutnya dengan filter yang sama.
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta.hasNext === true;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(
        jurnalMentorOptions({
          halaman: halaman + 1,
          status: filter,
        })
      );
    }
  }, [adaBerikutnya, halaman, filter, queryClient]);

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

  return (
    <>
      <h1>Panel Mentor</h1>

      <Kartu judul="Filter">
        <FilterStatusJurnal
          nilai={filter}
          onUbah={ubahFilter}
        />
      </Kartu>

      <Kartu judul="Semua jurnal">
        <HasilDaftarJurnal
          query={query}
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
              />
            ))
          }
        />
      </Kartu>
    </>
  );
}
