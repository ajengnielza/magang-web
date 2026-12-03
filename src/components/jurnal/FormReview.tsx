
import { useRef, useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";

import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { useReviewJurnal } from "../../hooks/jurnal";
import { detailKeErrorsReview } from "../../utils/detailError";
import {
  adalahStatusReview,
  buatReview,
  validasiFormReview,
} from "../../utils/validasiReview";
import type {
  FormReviewErrors,
  FormReviewState,
} from "../../utils/validasiReview";

import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "./FormReview.module.css";

interface FormReviewProps {
  jurnal: Jurnal;
  onSelesai: () => void;
  onBatal: () => void;
}

export default function FormReview({
  jurnal,
  onSelesai,
  onBatal,
}: FormReviewProps) {
  const review = useReviewJurnal();

  const [nilai, setNilai] = useState<FormReviewState>({
    statusReview: jurnal.statusReview,
    catatan: jurnal.catatanMentor ?? "",
  });

  const [errors, setErrors] = useState<FormReviewErrors>({});
  const catatanRef = useRef<HTMLTextAreaElement>(null);

  const idStatus = `status-${jurnal.id}`;
  const idCatatan = `catatan-${jurnal.id}`;
  const idError = `catatan-error-${jurnal.id}`;

  const menyimpan = review.isPending;
  const perluCatatan = nilai.statusReview !== "belum";

  const umum =
    review.isError && review.error.kode === "VALIDATION_ERROR"
      ? detailKeErrorsReview(review.error.detail).umum
      : [];

  const ubahStatus: ChangeEventHandler<HTMLSelectElement> = (e) => {
    const pilihan = e.target.value;

    if (!adalahStatusReview(pilihan)) return;

    setNilai((sebelumnya) => ({
      ...sebelumnya,
      statusReview: pilihan,
    }));

    setErrors({});
  };

  const ubahCatatan: ChangeEventHandler<HTMLTextAreaElement> = (e) => {
    const { value } = e.target;

    setNilai((sebelumnya) => ({
      ...sebelumnya,
      catatan: value,
    }));

    setErrors((sebelumnya) => ({
      ...sebelumnya,
      catatan: undefined,
    }));
  };

  const kirim: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();

    if (menyimpan) return;

    const hasil = validasiFormReview(nilai);
    setErrors(hasil);

    if (Object.keys(hasil).length > 0) {
      catatanRef.current?.focus();
      return;
    }

    review.mutate(
      {
        id: jurnal.id,
        review: buatReview(nilai),
      },
      {
        onSuccess: () => {
          onSelesai();
        },

        onError: (error) => {
          if (error.kode === "VALIDATION_ERROR") {
            const { kolom } = detailKeErrorsReview(error.detail);

            setErrors(kolom);

            if (kolom.catatan) {
              catatanRef.current?.focus();
            }
          }
        },
      }
    );
  };

  return (
    <form className={styles.form} onSubmit={kirim} noValidate>
      <div className={styles.kolom}>
        <label className={styles.label} htmlFor={idStatus}>
          Status review
        </label>

        <select
          id={idStatus}
          className={styles.input}
          value={nilai.statusReview}
          onChange={ubahStatus}
        >
          <option value="belum">Belum direview</option>
          <option value="disetujui">Disetujui</option>
          <option value="revisi">Perlu revisi</option>
        </select>

        {errors.statusReview && (
          <p role="alert" className={styles.error}>
            {errors.statusReview}
          </p>
        )}
      </div>

      {perluCatatan ? (
        <div className={styles.kolom}>
          <label className={styles.label} htmlFor={idCatatan}>
            Catatan mentor (wajib, minimal 5 karakter)
          </label>

          <textarea
            id={idCatatan}
            ref={catatanRef}
            rows={3}
            className={styles.input}
            value={nilai.catatan}
            onChange={ubahCatatan}
            aria-invalid={errors.catatan ? true : undefined}
            aria-describedby={errors.catatan ? idError : undefined}
          />

          {errors.catatan && (
            <p id={idError} role="alert" className={styles.error}>
              {errors.catatan}
            </p>
          )}
        </div>
      ) : (
        <p className={styles.petunjuk}>
          Catatan mentor akan dikosongkan saat jurnal dikembalikan ke belum
          direview.
        </p>
      )}

      {review.isError && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(review.error)}</p>

          {umum.length > 0 && (
            <ul>
              {umum.map((pesan, i) => (
                <li key={`${i}:${pesan}`}>{pesan}</li>
              ))}
            </ul>
          )}

          {kodeLaporan(review.error) && (
            <p>{kodeLaporan(review.error)}</p>
          )}
        </Alert>
      )}

      <div className={styles.aksi}>
        <Button type="submit" size="sm" disabled={menyimpan}>
          {menyimpan ? "Menyimpan..." : "Simpan review"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={menyimpan}
          onClick={onBatal}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}
