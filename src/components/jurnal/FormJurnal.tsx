
import { useRef, useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";

import { keApiError } from "../../api/errors";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import { useBuatJurnal } from "../../hooks/jurnal";
import { detailKeErrors } from "../../utils/detailError";
import { adalahKunci } from "../../utils/form";
import { validasiFormJurnal } from "../../utils/validasiJurnal";
import type {
  FormJurnalErrors,
  FormJurnalState,
} from "../../utils/validasiJurnal";

import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "./FormJurnal.module.css";

interface FormJurnalProps {
  onBerhasil?: () => void;
}

const NILAI_AWAL: FormJurnalState = {
  kegiatan: "",
  hambatan: "",
  linkCommit: "",
};

export default function FormJurnal({ onBerhasil }: FormJurnalProps) {
  const buat = useBuatJurnal();

  const [nilai, setNilai] = useState<FormJurnalState>(NILAI_AWAL);
  const [errors, setErrors] = useState<FormJurnalErrors>({});

  const kegiatanRef = useRef<HTMLTextAreaElement>(null);
  const hambatanRef = useRef<HTMLTextAreaElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  const menyimpan = buat.isPending;

  const umum =
    buat.isError && buat.error.kode === "VALIDATION_ERROR"
      ? detailKeErrors(buat.error.detail).umum
      : [];

  const ubah: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (
    e
  ) => {
    const { name, value } = e.target;

    if (!adalahKunci(NILAI_AWAL, name)) return;

    setNilai((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }));

    setErrors((sebelumnya) => ({
      ...sebelumnya,
      [name]: undefined,
    }));
  };

  function fokusKeKolomPertamaYangSalah(kolom: FormJurnalErrors) {
    if (kolom.kegiatan) kegiatanRef.current?.focus();
    else if (kolom.hambatan) hambatanRef.current?.focus();
    else if (kolom.linkCommit) linkRef.current?.focus();
  }

  const kirim: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();

    if (menyimpan) return;

    const hasil = validasiFormJurnal(nilai);
    setErrors(hasil);

    if (Object.keys(hasil).length > 0) {
      fokusKeKolomPertamaYangSalah(hasil);
      return;
    }

    try {
      await buat.mutateAsync({
        kegiatan: nilai.kegiatan.trim(),
        hambatan: nilai.hambatan.trim() || undefined,
        linkCommit: nilai.linkCommit.trim() || undefined,
      });

      setNilai(NILAI_AWAL);
      setErrors({});
      onBerhasil?.();
    } catch (err) {
      const error = keApiError(err);

      if (error.kode === "VALIDATION_ERROR") {
        const { kolom } = detailKeErrors(error.detail);
        setErrors(kolom);
        fokusKeKolomPertamaYangSalah(kolom);
      }
    }
  };

  return (
    <form className={styles.form} onSubmit={kirim} noValidate>
      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="kegiatan">
          Kegiatan hari ini
        </label>
        <textarea
          id="kegiatan"
          name="kegiatan"
          rows={3}
          ref={kegiatanRef}
          className={styles.input}
          value={nilai.kegiatan}
          onChange={ubah}
          aria-invalid={errors.kegiatan ? true : undefined}
          aria-describedby={errors.kegiatan ? "kegiatan-error" : undefined}
        />
        {errors.kegiatan && (
          <p id="kegiatan-error" role="alert" className={styles.error}>
            {errors.kegiatan}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="hambatan">
          Hambatan (opsional)
        </label>
        <textarea
          id="hambatan"
          name="hambatan"
          rows={2}
          ref={hambatanRef}
          className={styles.input}
          value={nilai.hambatan}
          onChange={ubah}
          aria-invalid={errors.hambatan ? true : undefined}
          aria-describedby={errors.hambatan ? "hambatan-error" : undefined}
        />
        {errors.hambatan && (
          <p id="hambatan-error" role="alert" className={styles.error}>
            {errors.hambatan}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="linkCommit">
          Link commit (opsional)
        </label>
        <input
          id="linkCommit"
          name="linkCommit"
          ref={linkRef}
          className={styles.input}
          value={nilai.linkCommit}
          onChange={ubah}
          aria-invalid={errors.linkCommit ? true : undefined}
          aria-describedby={errors.linkCommit ? "linkCommit-error" : undefined}
        />
        {errors.linkCommit && (
          <p id="linkCommit-error" role="alert" className={styles.error}>
            {errors.linkCommit}
          </p>
        )}
      </div>

      {buat.isError && (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(buat.error)}</p>

          {umum.length > 0 && (
            <ul>
              {umum.map((u, i) => (
                <li key={`${i}:${u}`}>{u}</li>
              ))}
            </ul>
          )}

          {kodeLaporan(buat.error) && <p>{kodeLaporan(buat.error)}</p>}
        </Alert>
      )}

      <div>
        <Button type="submit" disabled={menyimpan}>
          {menyimpan ? "Menyimpan..." : "Simpan jurnal"}
        </Button>
      </div>
    </form>
  );
}
