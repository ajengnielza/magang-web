import type { ReviewJurnalRequest, StatusReview } from "../api/types";

export interface FormReviewState {
  statusReview: StatusReview;
  catatan: string;
}

export type FormReviewErrors = Partial<
  Record<keyof FormReviewState, string>
>;

export function adalahStatusReview(x: string): x is StatusReview {
  return x === "belum" || x === "disetujui" || x === "revisi";
}

export function validasiFormReview(
  nilai: FormReviewState
): FormReviewErrors {
  const errors: FormReviewErrors = {};
  const catatan = nilai.catatan.trim();

  if (nilai.statusReview !== "belum") {
    if (catatan.length < 5) {
      errors.catatan = "Catatan wajib diisi, minimal 5 karakter";
    } else if (catatan.length > 1000) {
      errors.catatan = "Catatan maksimal 1000 karakter";
    }
  }

  return errors;
}

export function buatReview(
  nilai: FormReviewState
): ReviewJurnalRequest {
  if (nilai.statusReview === "belum") {
    return { statusReview: "belum" };
  }

  return {
    statusReview: nilai.statusReview,
    catatan: nilai.catatan.trim(),
  };
}