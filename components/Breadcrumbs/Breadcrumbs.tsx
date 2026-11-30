"use client";
import css from "./Breadcrumbs.module.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navBar } from "@/lib/navigation";
import { getDiary } from "@/lib/api/clientApi";
import type { DiaryEntry, DiaryListResponse } from "@/types/diary";

interface Crumb {
  title: string;
  path: string;
  isEntry?: boolean;
}

const Breadcrumbs = () => {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const entryId =
    segments[0] === "diary" && segments.length === 2 ? segments[1] : null;
  const [entry, setEntry] = useState<DiaryEntry | null>(null);

  useEffect(() => {
    if (!entryId) return;

    const fetchEntry = async () => {
      try {
        const data: DiaryListResponse = await getDiary({
          limit: 100,
          sortOrder: "desc",
        });
        setEntry(data.diaryNotes.find((item) => item._id === entryId) ?? null);
      } catch {
        setEntry(null);
      }
    };

    fetchEntry();
  }, [entryId]);

  if (pathname === "/profile/edit") return null;

  const crumbs: Crumb[] = [{ title: "Лелека", path: "/" }];
  const section = navBar.find((item) => item.path === `/${segments[0] ?? ""}`);

  if (section) {
    crumbs.push({ title: section.title, path: section.path });
  } else if (segments[0]) {
    crumbs.push({ title: decodeURIComponent(segments[0]), path: pathname });
  }

  if (entryId && entry?._id === entryId) {
    crumbs.push({ title: entry.title, path: pathname, isEntry: true });
  }

  return (
    <nav className={css.breadcrumbs} aria-label="Навігаційний ланцюжок">
      <ol className={css.list}>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <li key={crumb.title} className={css.item}>
              {index > 0 && (
                <svg
                  className={css.separator}
                  width="24"
                  height="24"
                  aria-hidden="true"
                >
                  <use href="/icons-sprite.svg#icon-chevron-down" />
                </svg>
              )}
              {isLast ? (
                <span
                  className={crumb.isEntry ? css.entry : css.current}
                  aria-current="page"
                >
                  {crumb.title}
                </span>
              ) : (
                <Link href={crumb.path}>{crumb.title}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
