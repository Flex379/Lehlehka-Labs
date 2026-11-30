import css from "./AuthBar.module.css";
import Link from "next/link";

const AuthBar = () => {
  return (
    <ul className={css.list}>
      <li>
        <Link className={css.register} href="/auth/register">
          Зареєструватися
        </Link>
      </li>
      <li>
        <Link className={css.login} href="/auth/login">
          Увійти
        </Link>
      </li>
    </ul>
  );
};

export default AuthBar;
