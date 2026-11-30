import css from "./MomTipCard.module.css";

interface MomTipCardProps {
  tip: string;
}

const MomTipCard = ({ tip }: MomTipCardProps) => {
  return (
    <section className={css.card}>
      <h2 className={css.title}>Порада для мами</h2>
      <p className={css.text}>{tip}</p>
    </section>
  );
};

export default MomTipCard;