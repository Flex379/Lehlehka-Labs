import css from "./GreetingBlock.module.css";

interface GreetingBlockProps {
  greeting: string;
}

const GreetingBlock = ({ greeting }: GreetingBlockProps) => {
  return <h1 className={css.title}>{greeting}</h1>;
};

export default GreetingBlock;