import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import FilterJurnalMentor from "../components/jurnal/FilterJurnalMentor";
import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import TabelJurnalMentor from "../components/jurnal/TabelJurnalMentor";
import Kartu from "../components/ui/Kartu";
import { jurnalMentorOptions, useJurnalMentor } from "../hooks/jurnal";
import type { FilterStatus } from "../utils/parameter";
import { bacaParamJurnal, keFilterApi, ubahParam } from "../utils/paramJurnal";
import type { Arah, SortJurnal } from "../utils/paramJurnal";

export default function HalamanMentorJurnal() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  // URL adalah input dari luar: dibaca lewat whitelist. useMemo menjaga identitas agar efek tidak berulang
  const p = useMemo(() => bacaParamJurnal(params), [params]);
  const filterApi = useMemo(() => keFilterApi(p), [p]);

  const query = useJurnalMentor(filterApi); // kunci query memuat SEMUA parameter

  // Prefetch halaman berikutnya DENGAN filter dan urutan yang sama
  const adaBerikutnya = !query.isPlaceholderData && query.data?.meta.hasNext === true;
  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalMentorOptions({ ...filterApi, page: p.halaman + 1 }));
    }
  }, [adaBerikutnya, filterApi, p.halaman, queryClient]);

  const adaFilter = p.status !== undefined || p.dari !== undefined || p.sampai !== undefined;

  function gantiHalaman(tujuan: number) {
    setParams((lama) => ubahParam(lama, { halaman: String(tujuan) })); // push: Back kembali ke halaman sebelumnya
  }

  function urutKe(kolom: SortJurnal) {
    // Klik kolom yang sedang aktif membalik arah; kolom lain mulai dari terbaru
    const arahBaru: Arah = p.urut === kolom ? (p.arah === "asc" ? "desc" : "asc") : "desc";
    setParams((lama) => ubahParam(lama, { urut: kolom, arah: arahBaru }, { resetHalaman: true }));
  }

  function ubahStatus(nilai: FilterStatus) {
    setParams((lama) =>
      ubahParam(lama, { status: nilai === "semua" ? undefined : nilai }, { resetHalaman: true }),
    );
  }

  // replace: kontrol tanggal berubah berulang saat diisi, jangan memenuhi riwayat
  function ubahDari(nilai: string) {
    setParams((lama) => ubahParam(lama, { dari: nilai }, { resetHalaman: true }), { replace: true });
  }

  function ubahSampai(nilai: string) {
    setParams((lama) => ubahParam(lama, { sampai: nilai }, { resetHalaman: true }), { replace: true });
  }

  function resetFilter() {
    setParams((lama) =>
      ubahParam(lama, { status: undefined, dari: undefined, sampai: undefined }, { resetHalaman: true }),
    );
  }

  return (
    <>
      <h1>Panel Mentor</h1>

      <Kartu judul="Filter">
        <FilterJurnalMentor
          status={p.status ?? "semua"}
          dari={p.dari}
          sampai={p.sampai}
          adaFilter={adaFilter}
          onStatus={ubahStatus}
          onDari={ubahDari}
          onSampai={ubahSampai}
          onReset={resetFilter}
        />
      </Kartu>

      <Kartu judul="Semua jurnal">
        <HasilDaftarJurnal
          query={query}
          onGantiHalaman={gantiHalaman}
          pesanKosong={adaFilter ? "Tidak ada jurnal yang cocok dengan filter." : "Belum ada jurnal."}
          tampilkan={(daftar) => (
            <TabelJurnalMentor daftar={daftar} urut={p.urut} arah={p.arah} onUrut={urutKe} />
          )}
        />
      </Kartu>
    </>
  );
}