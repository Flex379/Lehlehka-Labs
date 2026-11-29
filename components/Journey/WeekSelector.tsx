"use client";

import { useEffect, useRef } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { FreeMode, Mousewheel } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import styles from "./WeekSelector.module.css";

interface WeekSelectorProps {
  currentWeek: number;
  selectedWeek: number;
  onSelectWeek: (weekNumber: number) => void;
}

export default function WeekSelector({
  currentWeek,
  selectedWeek,
  onSelectWeek,
}: WeekSelectorProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    swiperRef.current?.slideTo(selectedWeek - 1, 300);
  }, [selectedWeek]);

  return (
    <section className={styles.selector} aria-label="Вибір тижня вагітності">
      <Swiper
        className={styles.slider}
        modules={[FreeMode, Mousewheel]}
        slidesPerView="auto"
        spaceBetween={16}
        centeredSlides
        centeredSlidesBounds
        freeMode
        mousewheel={{ forceToAxis: true, releaseOnEdges: true }}
        grabCursor
        touchEventsTarget="container"
        focusableElements="input, select, option, textarea, video, label"
        touchStartPreventDefault={false}
        watchOverflow
        resistanceRatio={0.5}
        initialSlide={selectedWeek - 1}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          swiper.slideTo(selectedWeek - 1, 0);
        }}
      >
        {Array.from({ length: 42 }, (_, index) => {
          const week = index + 1;
          const isCurrent = week === currentWeek;
          const isSelected = week === selectedWeek;
          const isFuture = week > currentWeek;

          return (
            <SwiperSlide
              key={week}
              className={[styles.slide, isFuture && styles.futureSlide]
                .filter(Boolean)
                .join(" ")}
            >
              <button
                type="button"
                className={[
                  styles.week,
                  isSelected && styles.selected,
                  isFuture && styles.future,
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={`${week}-й тиждень${isCurrent ? ", поточний" : ""}`}
                aria-current={isSelected ? "step" : undefined}
                disabled={isFuture}
                onClick={(event) => {
                  if (!event.defaultPrevented) {
                    onSelectWeek(week);
                  }
                }}
              >
                <span className={styles.number}>{week}</span>
                <span className={styles.caption}>Тиждень</span>
              </button>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
