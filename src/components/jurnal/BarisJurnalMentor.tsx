
import { useState } from "react";
import type { Jurnal } from "../../api/types";
import Button from "../ui/Button";
import FormReview from "./FormReview";
import JurnalCard from "./JurnalCard";

interface BarisJurnalMentorProps {
  jurnal: Jurnal;
}

export default function BarisJurnalMentor({
  jurnal,
}: BarisJurnalMentorProps) {
  const [sedangReview, setSedangReview] = useState(false);

  return (
    <div>
      <p>Peserta #{jurnal.pesertaId}</p>

      <JurnalCard jurnal={jurnal} />

      <Button
        variant="secondary"
        size="sm"
        aria-expanded={sedangReview}
        onClick={() => setSedangReview((sebelumnya) => !sebelumnya)}
      >
        {sedangReview ? "Tutup review" : "Review"}
      </Button>

      {sedangReview && (
        <FormReview
          jurnal={jurnal}
          onSelesai={() => setSedangReview(false)}
          onBatal={() => setSedangReview(false)}
        />
      )}
    </div>
  );
}
