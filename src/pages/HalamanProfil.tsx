
import { useProfil } from "../hooks/useProfil";
import styles from "./HalamanProfil.module.css";

export default function HalamanProfil() {
  const { hasil, muatUlang } = useProfil();

  if (hasil.status === "memuat") {
    return (
      <main className={styles.halaman}>
        <p role="status" className={styles.status}>
          Memuat profil...
        </p>
      </main>
    );
  }

  if (hasil.status === "gagal") {
    return (
      <main className={styles.halaman}>
        <section className={styles.kartuError}>
          <h1>Profil</h1>
          <p role="alert">{hasil.error.message}</p>
          <button type="button" onClick={muatUlang}>
            Coba lagi
          </button>
        </section>
      </main>
    );
  }

  const profil = hasil.data;

  return (
    <main className={styles.halaman}>
      <section className={styles.hero}>
        <span className={styles.label}>AKUN SAYA</span>
        <h1>Profil Saya</h1>
        <p>Informasi akun dan identitas pengguna.</p>
      </section>

      <section className={styles.kartu}>
        <div className={styles.avatar}>
          {profil.nama.charAt(0).toUpperCase()}
        </div>

        <h2>{profil.nama}</h2>
        <span className={styles.role}>{profil.role}</span>

        <div className={styles.detail}>
          <div className={styles.item}>
            <span className={styles.labelDetail}>Nama Lengkap</span>
            <strong>{profil.nama}</strong>
          </div>

          <div className={styles.item}>
            <span className={styles.labelDetail}>Email</span>
            <strong>{profil.email}</strong>
          </div>

          <div className={styles.item}>
            <span className={styles.labelDetail}>Peran Akun</span>
            <strong>{profil.role}</strong>
          </div>
        </div>
      </section>
    </main>
  );
}
