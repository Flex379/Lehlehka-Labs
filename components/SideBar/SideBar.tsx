"use client";
import css from "./SideBar.module.css";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { navBar } from "@/lib/navigation";
import { getGreeting } from "@/lib/api/clientApi";
import { journeyQueryKeys, journeyQueryOptions } from "@/lib/queries/journey";
import { useAuthStore } from "@/lib/store/authStore";
import type { WeekGreetingResponse } from "@/types/api";
import AuthBar from "../AuthBar/AuthBar";
import UserBar from "../UserBar/UserBar";
import TaskLoader from "../TasksReminderCard/TaskLoader";

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

const SideBar = ({ isOpen, onClose }: SideBarProps) => {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);
  const greetingQuery = useQuery<WeekGreetingResponse>({
    ...journeyQueryOptions,
    queryKey: journeyQueryKeys.greeting,
    queryFn: getGreeting,
    enabled: isAuthenticated,
  });
  const currentWeek = greetingQuery.data?.curWeekToPregnant ?? 1;

  const getHref = (path: string) => {
    if (!isAuthenticated) return "/auth/login";
    if (path === "/journey") return `/journey/${currentWeek}`;
    return path;
  };

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 1024px)");

    const handleKeyDown = (event: KeyboardEvent) => {
      const isModalOpen = document.querySelector('[aria-modal="true"]');

      if (event.key === "Escape" && !isModalOpen) onClose();
    };

    const handleDesktop = () => {
      if (desktop.matches) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleDesktop);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleDesktop);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <>
      <div
        className={
          isOpen ? `${css.backdrop} ${css.backdropOpen}` : css.backdrop
        }
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={isOpen ? `${css.sideBar} ${css.open}` : css.sideBar}>
        <div className={css.top}>
          <Link href="/" onClick={onClose}>
            <Image
              src="/lehlehkaLogo.svg"
              alt="Лелека"
              width={105}
              height={45}
              loading="eager"
            />
          </Link>

          <button
            type="button"
            className={css.close}
            aria-label="Закрити меню"
            onClick={onClose}
          >
            <svg width="32" height="32" aria-hidden="true">
              <use href="/icons-sprite.svg#icon-close" />
            </svg>
          </button>
        </div>

        <nav className={css.nav}>
          <ul className={css.list}>
            {navBar.map((item) => {
              const isActive =
                item.path === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.path);

              return (
                <li key={item.path}>
                  <Link
                    className={
                      isActive ? `${css.link} ${css.active}` : css.link
                    }
                    aria-current={isActive ? "page" : undefined}
                    href={getHref(item.path)}
                    onClick={onClose}
                  >
                    <svg width="24" height="24" aria-hidden="true">
                      <use href={`/icons-sprite.svg#${item.id}`} />
                    </svg>
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={css.bottom}>
          {!isAuthChecked && <TaskLoader />}
          {isAuthChecked && (isAuthenticated ? <UserBar /> : <AuthBar />)}
        </div>
      </aside>
    </>
  );
};

export default SideBar;
