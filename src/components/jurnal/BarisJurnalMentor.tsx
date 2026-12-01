
import { useState } from "react";
import type { Jurnal, ReviewJurnalRequest } from "../../api/types";
import Button from "../ui/Button";
import FormReview from "./FormReview";
import JurnalCard from "./JurnalCard";

interface BarisJurnalMentorProps {
  jurnal: Jurnal;
  onReview: (id: number, review: ReviewJurnalRequest) => Promise<void>;
}

export default function BarisJurnalMentor({
  jurnal,
  onReview,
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
        onClick={() => setSedangReview((s) => !s)}
      >
        {sedangReview ? "Tutup review" : "Review"}
      </Button>

      {sedangReview && (
        <FormReview
          jurnal={jurnal}
          onSimpan={async (review) => {
            await onReview(jurnal.id, review);
            setSedangReview(false);
          }}
          onBatal={() => setSedangReview(false)}
        />
      )}
    </div>
  );
}
