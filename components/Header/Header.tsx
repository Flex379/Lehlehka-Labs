import css from "./Header.module.css";
import Link from "next/link";
import Image from "next/image";

interface HeaderProps {
  onOpenMenu: () => void;
}

const Header = ({ onOpenMenu }: HeaderProps) => {
  return (
    <header className={css.header}>
      <Link href="/">
        <Image
          src="/lehlehkaLogo.svg"
          alt="Лелека"
          width={84}
          height={36}
          loading="eager"
        />
      </Link>

      <button
        type="button"
        className={css.burger}
        aria-label="Відкрити меню"
        onClick={onOpenMenu}
      >
        <svg width="32" height="32" aria-hidden="true">
          <use href="/icons-sprite.svg#icon-menu" />
        </svg>
      </button>
    </header>
  );
};

export default Header;
