import css from "./StatusBlock.module.css";

interface StatusBlockProps {
  week: number;
  daysLeft: number;
}

const StatusBlock = ({ week, daysLeft }: StatusBlockProps) => {
  return (
    <section className={css.status}>
      <div className={css.card}>
        <p className={css.label}>Тиждень</p>
        <p className={css.value}>{week}</p>
      </div>

      <div className={css.card}>
        <p className={css.label}>Днів до зустрічі</p>
        <p className={css.value}>~{daysLeft}</p>
      </div>
    </section>
  );
};

export default StatusBlock;