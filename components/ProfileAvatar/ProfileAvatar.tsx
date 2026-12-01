"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { uploadAvatar } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";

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
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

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
      const data: { avatarUrl: string } = await uploadAvatar(file);

      if (user) {
        setUser({ ...user, avatarUrl: data.avatarUrl });
      }

      setPreview(data.avatarUrl);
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
            unoptimized={preview.startsWith("blob:")}
            className={styles.avatarImage}
            loading="eager"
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
