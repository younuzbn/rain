"use client";

import { useEffect, useRef } from "react";

const chapters = [
  {
    title: "kakkanad",
    place: "Kochi",
    coords: ["10.0088° N", "76.3330° E"],
    text: "An entire home in Satellite Township, Padamughal, kept for one group at a time.",
    startAt: 0,
  },
  {
    title: "the house",
    place: "Near Infopark",
    coords: ["10.0088° N", "76.3330° E"],
    text: "Three rooms, a maid room, a full kitchen, and a quiet compound a short drive from the airport.",
    startAt: 10,
  },
];

const videoSrc = "/1796516305957478.mp4";

function ChapterVideo({ startAt }: { startAt: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let started = false;

    const play = () => {
      if (!cancelled) video.play().catch(() => {});
    };

    const begin = () => {
      if (cancelled || started) return;
      started = true;

      if (startAt <= 0) {
        play();
        return;
      }

      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        play();
      };
      video.addEventListener("seeked", onSeeked);
      video.currentTime = startAt;
    };

    if (video.readyState >= 1) begin();
    else video.addEventListener("loadedmetadata", begin);

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", begin);
    };
  }, [startAt]);

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      autoPlay={startAt === 0}
    >
      <source src={videoSrc} type="video/mp4" />
    </video>
  );
}

export function EstateChapters() {
  return (
    <section className="estate-chapters" aria-label="The house in Kakkanad, Kochi">
      {chapters.map((chapter) => (
        <article key={chapter.title} className="estate-chapter">
          <div className="estate-chapter-media">
            <ChapterVideo startAt={chapter.startAt} />
          </div>
          <div className="estate-chapter-shade" aria-hidden="true" />

          <div className="chapter-meta">
            <p>
              {chapter.coords[0]}
              <br />
              {chapter.coords[1]}
            </p>
            <p>{chapter.place}</p>
          </div>

          <div className="estate-chapter-copy">
            <h2>{chapter.title}</h2>
            <div className="chapter-aside">
              <p>{chapter.text}</p>
              <span>Rain Homestay</span>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
