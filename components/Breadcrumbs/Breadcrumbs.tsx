"use client";
import css from "./Breadcrumbs.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { navBar } from "@/lib/navigation";
import { getDiary } from "@/lib/api/clientApi";
import type { DiaryListResponse } from "@/types/diary";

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
  const diaryQuery = useQuery<DiaryListResponse>({
    queryKey: ["diary", "breadcrumbs"],
    queryFn: () => getDiary({ limit: 100, sortOrder: "desc" }),
    enabled: Boolean(entryId),
  });
  const entry = diaryQuery.data?.diaryNotes.find(
    (item) => item._id === entryId,
  );

  if (pathname === "/profile/edit") return null;

  const crumbs: Crumb[] = [{ title: "Лелека", path: "/" }];
  const section = navBar.find((item) => item.path === `/${segments[0] ?? ""}`);

  if (section) {
    crumbs.push({ title: section.title, path: section.path });
  } else if (segments[0]) {
    crumbs.push({ title: decodeURIComponent(segments[0]), path: pathname });
  }

  if (entryId && entry) {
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
