"use client";

import { useQuery } from "@tanstack/react-query";
import { getGreeting, getPublicGreeting } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import type { WeekGreetingResponse } from "@/types/api";
import TasksReminderCard from "@/components/TasksReminderCard/TasksReminderCard";
import MomTipCard from "@/components/MomTipCard/MomTipCard";
import StatusBlock from "@/components/StatusBlock/StatusBlock";
import FeelingCheckCard from "@/components/FeelingCheckCard/FeelingCheckCard";
import GreetingBlock from "@/components/GreetingBlock/GreetingBlock";
import BabyTodayCard from "@/components/BabyTodayCard/BabyTodayCard";
import css from "./Dashboard.module.css";

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);

  const { data, isPending, isError } = useQuery<WeekGreetingResponse | null>({
    queryKey: ["dashboard", isAuthenticated, user?._id, user?.dueDate],
    queryFn: () => (isAuthenticated ? getGreeting() : getPublicGreeting()),
    enabled: isAuthChecked,
    retry: false,
  });

  if (!isAuthChecked || isPending) {
    return (
      <div className={css.dashboard}>
        <p>Завантаження...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={css.dashboard}>
        <p role="alert">Не вдалося завантажити дані. Спробуйте пізніше.</p>
      </div>
    );
  }

  if (!data?.babyToday) {
    return (
      <div className={css.dashboard}>
        <p>Дані поки що відсутні.</p>
      </div>
    );
  }

  return (
    <div className={css.dashboard}>
      <GreetingBlock greeting={user ? `Вітаємо, ${user.name}!` : "Вітаємо!"} />

      <div className={css.columns}>
        <div className={css.leftColumn}>
          <StatusBlock
            week={data.curWeekToPregnant}
            daysLeft={data.daysBeforePregnant}
          />

          <BabyTodayCard
            image={data.babyToday.image}
            size={`${data.babyToday.babySize} см`}
            weight={`${data.babyToday.babyWeight} г`}
            activity={data.babyToday.babyActivity}
            description={data.babyToday.babyDevelopment}
          />

          <MomTipCard tip={data.momHint} />
        </div>

        <div className={css.rightColumn}>
          <TasksReminderCard
            isAuthenticated={isAuthenticated}
            userId={user?._id}
          />

          <FeelingCheckCard
            recommendation="Занотуйте незвичні відчуття у тілі."
            isAuthenticated={isAuthenticated}
          />
        </div>
      </div>
    </div>
  );
}
