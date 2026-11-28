"use client";

import ProfileAvatar from "@/components/ProfileAvatar/ProfileAvatar";
import ProfileEditForm from "@/components/ProfileEditForm/ProfileEditForm";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import styles from "./page.module.css";

export default function ProfilePage() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return (
      <main className={styles.profilePage}>
        <p className={styles.status}>Завантаження профілю...</p>
      </main>
    );
  }

  if (isError || !user) {
    return (
      <main className={styles.profilePage}>
        <p className={styles.status}>
          Не вдалося завантажити профіль. Спробуйте ще раз.
        </p>
      </main>
    );
  }

  return (
    <main className={styles.profilePage}>
      <ProfileAvatar
        key={user.avatarUrl ?? "no-avatar"}
        name={user.name}
        email={user.email}
        avatarUrl={user.avatarUrl}
      />

      <ProfileEditForm user={user} />
    </main>
  );
}
