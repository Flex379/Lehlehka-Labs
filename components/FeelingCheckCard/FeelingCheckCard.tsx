"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AddDiaryEntryModal from "@/components/AddDiaryEntryModal/AddDiaryEntryModal";
import css from "./FeelingCheckCard.module.css";

interface FeelingCheckCardProps {
  recommendation: string;
  isAuthenticated: boolean;
}

const FeelingCheckCard = ({
  recommendation,
  isAuthenticated,
}: FeelingCheckCardProps) => {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddEntry = () => {
    if (!isAuthenticated) {
      router.push("/auth/register");
      return;
    }

    setIsModalOpen(true);
  };

  return (
    <section className={css.card}>
      <div className={css.content}>
        <h2 className={css.title}>Як ви себе почуваєте?</h2>

        <div>
          <p className={css.label}>Рекомендація на сьогодні:</p>
          <p className={css.text}>{recommendation}</p>
        </div>
      </div>

      <button type="button" className={css.button} onClick={handleAddEntry}>
        Зробити запис у щоденник
      </button>

      {isAuthenticated && isModalOpen && (
        <AddDiaryEntryModal onClose={() => setIsModalOpen(false)} />
      )}
    </section>
  );
};

export default FeelingCheckCard;
