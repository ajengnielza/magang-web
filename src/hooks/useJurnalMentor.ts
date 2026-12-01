
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ambilSemuaJurnal } from "../api/jurnal";
import type { FilterStatus } from "../utils/parameter";

export function useJurnalMentor(halaman: number, filter: FilterStatus) {
  return useQuery({
    queryKey: ["jurnal", "mentor", { halaman, filter }],
    queryFn: ({ signal }) =>
      ambilSemuaJurnal({
        halaman,
        status: filter === "semua" ? undefined : filter,
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}
