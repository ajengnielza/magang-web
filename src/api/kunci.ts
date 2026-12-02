
import type { FilterStatus } from "../utils/parameter";

// Kumpulan kunci untuk semua data jurnal
export const kunciJurnal = {
  // Kunci induk untuk semua query jurnal
  semua: ["jurnal"] as const,

  // Kunci untuk jurnal milik pengguna berdasarkan halaman
  saya: (halaman: number) =>
    ["jurnal", "saya", { halaman }] as const,

  // Kunci untuk jurnal mentor berdasarkan halaman dan status
  mentor: (filter: {
    halaman: number;
    status: FilterStatus;
  }) => ["jurnal", "mentor", filter] as const,

  // Kunci untuk detail jurnal berdasarkan ID
  detail: (id: number | null) =>
    ["jurnal", "detail", id] as const,
};

// Kumpulan kunci untuk data profil
export const kunciProfil = {
  saya: ["profil"] as const,
};
