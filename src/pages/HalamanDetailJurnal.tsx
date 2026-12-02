import { useParams } from "react-router";
import DetailJurnal from "../components/jurnal/DetailJurnal";
import { useJurnal } from "../hooks/jurnal";
import { bacaId } from "../utils/parameter";
import Halaman404 from "./Halaman404";

export default function HalamanDetailJurnal() {
  const { id } = useParams<{ id: string }>();
  const nomor = bacaId(id);
  const query = useJurnal(nomor);

  if (nomor === null) {
    return <Halaman404 />;
  }

  return <DetailJurnal query={query} />;
}