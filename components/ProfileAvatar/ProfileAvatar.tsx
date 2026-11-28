"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";

import { uploadAvatar } from "@/lib/api/clientApi";
import { CURRENT_USER_QUERY_KEY } from "@/lib/hooks/useCurrentUser";

import styles from "./ProfileAvatar.module.css";

type ProfileAvatarProps = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

export default function ProfileAvatar({
  name,
  email,
  avatarUrl,
}: ProfileAvatarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Будь ласка, виберіть зображення.");
      event.target.value = "";
      return;
    }

    setErrorMessage("");

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setIsUploading(true);

    try {
      await uploadAvatar(file);

      await queryClient.invalidateQueries({
        queryKey: CURRENT_USER_QUERY_KEY,
      });
    } catch {
      setPreview(avatarUrl);
      setErrorMessage("Не вдалося завантажити фото. Спробуйте ще раз.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <section className={styles.profile}>
      <div className={styles.avatar}>
        {preview ? (
          <Image
            src={preview}
            alt="Аватар користувача"
            fill
            unoptimized
            className={styles.avatarImage}
          />
        ) : (
          <span className={styles.avatarPlaceholder}>
            {name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className={styles.avatarContent}>
        <div className={styles.userInfo}>
          <h1 className={styles.name}>{name}</h1>
          <p className={styles.email}>{email}</p>
        </div>

        <button
          type="button"
          className={styles.uploadButton}
          onClick={handleUploadClick}
          disabled={isUploading}
        >
          {isUploading ? "Завантаження..." : "Завантажити нове фото"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className={styles.fileInput}
          onChange={handleAvatarChange}
        />

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </section>
  );
}
