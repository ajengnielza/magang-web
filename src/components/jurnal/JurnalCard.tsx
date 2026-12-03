
import { useState } from "react";
import { formatTanggal } from "../../utils/format";
import { adalahUrlHttp } from "../../utils/url";
import Button from "../ui/Button";
import styles from "./JurnalCard.module.css";
import StatusBadge from "./StatusBadge";
import { useNavigate } from "react-router";
import type { Jurnal } from "../../api/types";

interface JurnalCardProps {
  jurnal: Jurnal;
  onHapus?: (id: number) => void;
}

export default function JurnalCard({
  jurnal,
  onHapus,
}: JurnalCardProps) {
  const [terbuka, setTerbuka] = useState(false);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);

  const jumlahLampiran = jurnal.lampiran?.length ?? 0;

  const link =
    jurnal.linkCommit !== null && adalahUrlHttp(jurnal.linkCommit)
      ? jurnal.linkCommit
      : null;

  const adaDetail =
    Boolean(jurnal.hambatan) ||
    Boolean(jurnal.catatanMentor) ||
    jumlahLampiran > 0 ||
    link !== null;

  const detailTampil = terbuka && adaDetail;

  const navigate = useNavigate();

  return (
    <article className={styles.kartu}>
      <div className={styles.kepala}>
        <time dateTime={jurnal.createdAt}>
          {formatTanggal(jurnal.createdAt)}
        </time>

        <StatusBadge status={jurnal.statusReview} />
      </div>

      <p className={styles.kegiatan}>{jurnal.kegiatan}</p>

      <div className={styles.aksi}>
        {adaDetail && (
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={detailTampil}
            onClick={() => setTerbuka((t) => !t)}
          >
            {detailTampil ? "Sembunyikan detail" : "Tampilkan detail"}
          </Button>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/jurnal/${jurnal.id}`)}
        >
          Buka halaman
        </Button>

        {onHapus && !konfirmasiHapus && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setKonfirmasiHapus(true)}
          >
            Hapus
          </Button>
        )}
      </div>

      {onHapus && konfirmasiHapus && (
        <div
          className={styles.konfirmasi}
          role="group"
          aria-label="Konfirmasi hapus jurnal"
        >
          <span>Yakin menghapus jurnal ini?</span>

          <Button
            variant="danger"
            size="sm"
            onClick={() => onHapus(jurnal.id)}
          >
            Ya, hapus
          </Button>

          <Button
            variant="secondary"
            size="sm"
            autoFocus
            onClick={() => setKonfirmasiHapus(false)}
          >
            Batal
          </Button>
        </div>
      )}

      {detailTampil && (
        <div className={styles.detail}>
          {jurnal.hambatan && <p>Hambatan: {jurnal.hambatan}</p>}

          {jurnal.catatanMentor && (
            <p>Catatan mentor: {jurnal.catatanMentor}</p>
          )}

          {(jumlahLampiran > 0 || link !== null) && (
            <p className={styles.tambahan}>
              {jumlahLampiran > 0 && (
                <span>Lampiran ({jumlahLampiran})</span>
              )}

              {jumlahLampiran > 0 && link !== null && " · "}

              {link !== null && (
                <a href={link} target="_blank" rel="noreferrer">
                  Lihat commit
                </a>
              )}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
