import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { hapusJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import FormJurnal from "../components/jurnal/FormJurnal";
import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import Kartu from "../components/ui/Kartu";
import {
  jurnalSayaOptions,
  useJurnalSaya,
} from "../hooks/jurnal";
import { bacaHalaman } from "../utils/parameter";

export default function HalamanJurnal() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  const halaman = bacaHalaman(params.get("halaman"));
  const query = useJurnalSaya(halaman);

  // Prefetch halaman berikutnya
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta.hasNext === true;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalSayaOptions(halaman + 1));
    }
  }, [adaBerikutnya, halaman, queryClient]);

  function gantiHalaman(tujuan: number) {
    setParams({ halaman: String(tujuan) });
  }

  // Menghapus jurnal dan memperbarui cache
  async function hapus(id: number) {
    await hapusJurnal(id);

    await queryClient.invalidateQueries({
      queryKey: kunciJurnal.semua,
    });
  }

  return (
    <>
      <Kartu judul="Tambah jurnal">
        <FormJurnal
          onBerhasil={() =>
            setParams({ halaman: "1" }, { replace: true })
          }
        />
      </Kartu>

      <Kartu judul="Jurnal saya">
        <HasilDaftarJurnal
          query={query}
          onGantiHalaman={gantiHalaman}
          onHapus={hapus}
        />
      </Kartu>
    </>
  );
}