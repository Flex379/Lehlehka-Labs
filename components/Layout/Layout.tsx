"use client";

import css from "./Layout.module.css";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Header from "../Header/Header";
import SideBar from "../SideBar/SideBar";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMenuOpen(false);
  }

  const isAuthPage = pathname.startsWith("/auth");
  const isOnboardingPage = pathname === "/profile/edit";

  if (isAuthPage || isOnboardingPage) {
    return children;
  }

  return (
    <div className={css.layout}>
      <Header onOpenMenu={() => setIsMenuOpen(true)} />
      <SideBar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      <div className={css.content}>
        <Breadcrumbs />
        {children}
      </div>
    </div>
  );
};

export default Layout;
