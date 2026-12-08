
import { Navigate, Route, Routes } from "react-router";
import LayoutAplikasi from "./components/layout/LayoutAplikasi";
import Halaman403 from "./pages/Halaman403";
import Halaman404 from "./pages/Halaman404";
import HalamanDetailJurnal from "./pages/HalamanDetailJurnal";
import HalamanJurnal from "./pages/HalamanJurnal";
import HalamanLampiran from "./pages/HalamanLampiran";
import HalamanLogin from "./pages/HalamanLogin";
import HalamanMentorJurnal from "./pages/HalamanMentorJurnal";
import HalamanProfil from "./pages/HalamanProfil";
import RutePrivat from "./routes/RutePrivat";
import RuteRole from "./routes/RuteRole";
import HalamanJurnalBaru from "./pages/HalamanJurnalBaru";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/403" element={<Halaman403 />} />

      <Route element={<RutePrivat />}>
        <Route element={<LayoutAplikasi />}>
          <Route index element={<Navigate to="/jurnal" replace />} />
          <Route path="jurnal" element={<HalamanJurnal />} />
          <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
          <Route
            path="jurnal/:id/lampiran/:nomor"
            element={<HalamanLampiran />}
          />
          <Route path="jurnal" element={<HalamanJurnal />} />
          <Route path="jurnal/baru" element={<HalamanJurnalBaru />} />
          <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
          <Route path="profil" element={<HalamanProfil />} />

          <Route element={<RuteRole peran={["mentor"]} />}>
            <Route
              path="mentor/jurnal"
              element={<HalamanMentorJurnal />}
            />
          </Route>

          <Route path="*" element={<Halaman404 />} />
        </Route>
      </Route>
    </Routes>
  );
}
