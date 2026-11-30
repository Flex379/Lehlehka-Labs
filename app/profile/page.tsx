"use client";

import ProfileAvatar from "@/components/ProfileAvatar/ProfileAvatar";
import ProfileEditForm from "@/components/ProfileEditForm/ProfileEditForm";
import { useAuthStore } from "@/lib/store/authStore";
import styles from "./page.module.css";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);

  if (!isAuthChecked) {
    return (
      <main className={styles.profilePage}>
        <p className={styles.status}>Завантаження профілю...</p>
      </main>
    );
  }

  if (!user) {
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
