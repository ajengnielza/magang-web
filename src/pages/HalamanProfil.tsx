
import { useProfil } from "../hooks/useProfil";

export default function HalamanProfil() {
  const { hasil, muatUlang } = useProfil();

  if (hasil.status === "memuat") {
    return (
      <section>
        <h1>Profil</h1>
        <p role="status">Memuat profil...</p>
      </section>
    );
  }

  if (hasil.status === "gagal") {
    return (
      <section>
        <h1>Profil</h1>
        <p role="alert">{hasil.error.message}</p>
        <button type="button" onClick={muatUlang}>
          Coba lagi
        </button>
      </section>
    );
  }

  const profil = hasil.data;

  return (
    <section>
      <h1>Profil</h1>
      <dl>
        <dt>Nama</dt>
        <dd>{profil.nama}</dd>

        <dt>Email</dt>
        <dd>{profil.email}</dd>

        <dt>Peran</dt>
        <dd>{profil.role}</dd>
      </dl>
    </section>
  );
}
