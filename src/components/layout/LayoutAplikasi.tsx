
import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../auth/useAuth";
import { cx } from "../../utils/cx";
import Button from "../ui/Button";
import LencanaJumlahJurnal from "../jurnal/LencanaJumlahJurnal";
import styles from "./LayoutAplikasi.module.css";

function kelasTautan({ isActive }: { isActive: boolean }): string {
  return cx(styles.tautan, isActive && styles.aktif);
}

export default function LayoutAplikasi() {
  const { auth, keluar } = useAuth();
  const navigate = useNavigate();

  async function tekanKeluar() {
    await keluar();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <nav aria-label="Utama" className={styles.nav}>
            <div className={styles.grupJurnal}>
              <NavLink to="/jurnal" className={kelasTautan}>
                Jurnal
              </NavLink>
              <LencanaJumlahJurnal />
            </div>

            <NavLink to="/profil" className={kelasTautan}>
              Profil
            </NavLink>

            {auth.status === "masuk" &&
              auth.pengguna.role === "mentor" && (
                <NavLink to="/mentor/jurnal" className={kelasTautan}>
                  Panel Mentor
                </NavLink>
              )}
          </nav>

          <div className={styles.akun}>
            {auth.status === "masuk" && (
              <span className={styles.namaPengguna}>
                {auth.pengguna.nama}
              </span>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={tekanKeluar}
            >
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}
