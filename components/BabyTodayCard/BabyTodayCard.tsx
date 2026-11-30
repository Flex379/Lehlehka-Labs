import Image from "next/image";
import css from "./BabyTodayCard.module.css";

interface BabyTodayCardProps {
  image: string;
  size: string;
  weight: string;
  activity: string;
  description: string;
}

const BabyTodayCard = ({
  image,
  size,
  weight,
  activity,
  description,
}: BabyTodayCardProps) => {
  return (
    <section className={css.card}>
      <div className={css.content}>
        <h2 className={css.title}>Малюк сьогодні</h2>

        <div className={css.info}>
          <Image
            loading="eager"
            fetchPriority="high"
            className={css.image}
            src={image}
            alt="Ілюстрація розміру малюка"
            width={257}
            height={194}
          />

          <div className={css.details}>
            <p>
              <strong>Розмір:</strong> {size}
            </p>
            <p>
              <strong>Вага:</strong> {weight}
            </p>
            <p>
              <strong>Активність:</strong> {activity}
            </p>
          </div>
        </div>
      </div>

      <p className={css.description}>{description}</p>
    </section>
  );
};

export default BabyTodayCard;
