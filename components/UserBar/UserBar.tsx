"use client";
import css from "./UserBar.module.css";
import Image from "next/image";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { logout } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import { journeyQueryKeys } from "@/lib/queries/journey";
import ConfirmationModal from "../ConfirmationModal/ConfirmationModal";
import TaskLoader from "../TasksReminderCard/TaskLoader";

const UserBar = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsModalOpen(false);
    setIsLoading(true);

    try {
      await logout();
    } catch {
      toast.error("Не вдалося вийти з акаунта");
    } finally {
      queryClient.removeQueries({ queryKey: journeyQueryKeys.all });
      clearIsAuthenticated();
      router.push("/");
    }
  };

  if (!user) return null;

  return (
    <div className={css.userBar}>
      <div className={css.profile}>
        <Image
          className={css.avatar}
          src={user.avatarUrl}
          alt={user.name}
          width={40}
          height={40}
          loading="eager"
        />

        <div className={css.info}>
          <p>{user.name}</p>
          <p>{user.email}</p>
        </div>
      </div>

      <button
        type="button"
        className={css.logout}
        aria-label="Вийти"
        disabled={isLoading}
        onClick={() => setIsModalOpen(true)}
      >
        {isLoading ? (
          <TaskLoader />
        ) : (
          <svg width="24" height="24" aria-hidden="true">
            <use href="/icons-sprite.svg#icon-logout" />
          </svg>
        )}
      </button>

      {isModalOpen &&
        createPortal(
          <ConfirmationModal
            title="Ви точно хочете вийти?"
            confirmButtonText="Так"
            cancelButtonText="Ні"
            onConfirm={handleLogout}
            onCancel={() => setIsModalOpen(false)}
          />,
          document.body,
        )}
    </div>
  );
};

export default UserBar;
