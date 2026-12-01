
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { buatJurnal } from "../api/jurnal";
import type { JurnalBaru } from "../api/types";
import FormJurnal from "../components/jurnal/FormJurnal";
import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import Kartu from "../components/ui/Kartu";
import { useJurnalSaya } from "../hooks/useJurnalSaya";
import { bacaHalaman } from "../utils/parameter";

export default function HalamanJurnal() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  const halaman = bacaHalaman(params.get("halaman"));
  const query = useJurnalSaya(halaman);

  function gantiHalaman(tujuan: number) {
    setParams({ halaman: String(tujuan) });
  }

  async function tambah(data: JurnalBaru): Promise<void> {
    await buatJurnal(data);

    setParams({ halaman: "1" }, { replace: true });

    await queryClient.invalidateQueries({
      queryKey: ["jurnal"],
    });
  }

  return (
    <>
      <Kartu judul="Tambah jurnal">
        <FormJurnal onTambah={tambah} />
      </Kartu>

      <Kartu judul="Jurnal saya">
        <HasilDaftarJurnal
          query={query}
          onGantiHalaman={gantiHalaman}
        />
      </Kartu>
    </>
  );
}
