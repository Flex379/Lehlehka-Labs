export interface NavItem {
  title: string;
  path: string;
  id: string;
}

export const navBar: NavItem[] = [
  { title: "Мій день", path: "/", id: "icon-calendar-today" },
  { title: "Подорож", path: "/journey", id: "icon-conversion-path" },
  { title: "Щоденник", path: "/diary", id: "icon-book" },
  { title: "Профіль", path: "/profile", id: "icon-account-circle" },
];
