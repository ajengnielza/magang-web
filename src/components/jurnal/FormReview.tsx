
import { useRef, useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import { keApiError } from "../../api/errors";
import type { ApiError } from "../../api/errors";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal, ReviewJurnalRequest } from "../../api/types";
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

type StatusKirim =
  | { status: "diam" }
  | { status: "menyimpan" }
  | { status: "gagal"; error: ApiError; umum: string[] };

interface FormReviewProps {
  jurnal: Jurnal;
  onSimpan: (review: ReviewJurnalRequest) => Promise<void>;
  onBatal: () => void;
}

export default function FormReview({
  jurnal,
  onSimpan,
  onBatal,
}: FormReviewProps) {
  const [nilai, setNilai] = useState<FormReviewState>({
    statusReview: jurnal.statusReview,
    catatan: jurnal.catatanMentor ?? "",
  });

  const [errors, setErrors] = useState<FormReviewErrors>({});
  const [status, setStatus] = useState<StatusKirim>({ status: "diam" });
  const catatanRef = useRef<HTMLTextAreaElement>(null);

  const idStatus = `status-${jurnal.id}`;
  const idCatatan = `catatan-${jurnal.id}`;
  const idError = `catatan-error-${jurnal.id}`;

  const menyimpan = status.status === "menyimpan";
  const perluCatatan = nilai.statusReview !== "belum";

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
    setNilai((sebelumnya) => ({
      ...sebelumnya,
      catatan: e.target.value,
    }));

    setErrors((sebelumnya) => ({
      ...sebelumnya,
      catatan: undefined,
    }));
  };

  const kirim: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();

    if (menyimpan) return;

    const hasil = validasiFormReview(nilai);
    setErrors(hasil);

    if (Object.keys(hasil).length > 0) {
      catatanRef.current?.focus();
      return;
    }

    setStatus({ status: "menyimpan" });

    try {
      await onSimpan(buatReview(nilai));
    } catch (err: unknown) {
      const error = keApiError(err);

      if (error.kode === "VALIDATION_ERROR") {
        const { kolom, umum } = detailKeErrorsReview(error.detail);

        setErrors(kolom);

        if (kolom.catatan) {
          catatanRef.current?.focus();
        }

        setStatus({ status: "gagal", error, umum });
      } else {
        setStatus({ status: "gagal", error, umum: [] });
      }
    }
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

      {status.status === "gagal" && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(status.error)}</p>

          {status.umum.length > 0 && (
            <ul>
              {status.umum.map((pesan, i) => (
                <li key={`${i}:${pesan}`}>{pesan}</li>
              ))}
            </ul>
          )}

          {kodeLaporan(status.error) && (
            <p>{kodeLaporan(status.error)}</p>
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
