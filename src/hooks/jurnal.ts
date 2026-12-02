
import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useQuery,
} from "@tanstack/react-query";

import {
  ambilJurnal,
  ambilJurnalSaya,
  ambilSemuaJurnal,
} from "../api/jurnal";

import { kunciJurnal } from "../api/kunci";
import type { FilterStatus } from "../utils/parameter";

// Filter yang digunakan untuk mengambil jurnal mentor
interface FilterMentor {
  halaman: number;
  status: FilterStatus;
}

// 1. Opsi query jurnal milik pengguna
export const jurnalSayaOptions = (halaman: number) =>
  queryOptions({
    queryKey: kunciJurnal.saya(halaman),
    queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }),
  });

// 2. Opsi query jurnal mentor
export const jurnalMentorOptions = (filter: FilterMentor) =>
  queryOptions({
    queryKey: kunciJurnal.mentor(filter),
    queryFn: ({ signal }) =>
      ambilSemuaJurnal({
        halaman: filter.halaman,
        status: filter.status === "semua" ? undefined : filter.status,
        signal,
      }),
  });

// 3. Opsi query detail jurnal
export const jurnalDetailOptions = (id: number | null) =>
  queryOptions({
    queryKey: kunciJurnal.detail(id),
    queryFn:
      id === null
        ? skipToken
        : ({ signal }) => ambilJurnal(id, { signal }),
  });

// 4. Hook jurnal milik pengguna
export function useJurnalSaya(halaman: number) {
  return useQuery({
    ...jurnalSayaOptions(halaman),
    placeholderData: keepPreviousData,
  });
}

// 5. Hook jurnal mentor
export function useJurnalMentor(filter: FilterMentor) {
  return useQuery({
    ...jurnalMentorOptions(filter),
    placeholderData: keepPreviousData,
  });
}

// 6. Hook detail jurnal
export function useJurnal(id: number | null) {
  return useQuery(jurnalDetailOptions(id));
}
