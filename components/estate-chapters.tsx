"use client";

import { useEffect, useRef, useState } from "react";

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

const videoSrc = "/1796516305957478.mp4?v=2";

function ChapterVideo({ startAt }: { startAt: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let started = false;
    let shown = -1;

    const showProgress = (next: number) => {
      const value = Math.max(0, Math.min(100, next));
      if (value === shown) return;
      shown = value;
      setProgress(value);
    };

    const update = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      let end = 0;
      if (video.buffered.length) end = video.buffered.end(video.buffered.length - 1);
      showProgress(Math.round((end / video.duration) * 100));
    };

    const markReady = () => {
      if (cancelled || !started) return;
      if (startAt > 0 && video.currentTime + 0.4 < startAt) return;
      showProgress(100);
      setReady(true);
    };

    const play = () => {
      if (!cancelled) video.play().catch(() => {});
    };

    const begin = () => {
      if (cancelled || started) return;
      started = true;

      if (startAt <= 0) {
        if (video.readyState >= 3) markReady();
        play();
        return;
      }

      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        play();
        if (video.readyState >= 2) markReady();
      };
      video.addEventListener("seeked", onSeeked);
      try {
        video.currentTime = startAt;
      } catch {
        play();
      }
    };

    const onCanPlay = () => markReady();
    const onError = () => {
      if (!cancelled) setFailed(true);
    };

    video.addEventListener("progress", update);
    video.addEventListener("loadedmetadata", begin);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("error", onError);

    if (video.readyState >= 1) begin();
    if (video.readyState >= 3) markReady();

    return () => {
      cancelled = true;
      video.removeEventListener("progress", update);
      video.removeEventListener("loadedmetadata", begin);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("error", onError);
    };
  }, [startAt]);

  const waiting = !ready && !failed;

  return (
    <>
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
      <div
        className={`chapter-load${ready ? " is-ready" : ""}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ready ? 100 : progress}
        aria-label={failed ? "Video unavailable" : "Loading video"}
        aria-hidden={ready}
      >
        <div className="chapter-load-track">
          <span className={waiting && progress === 0 ? "is-wait" : ""} style={progress > 0 ? { width: `${progress}%` } : undefined} />
        </div>
        <p>{failed ? "Unable to load" : progress > 0 && !ready ? `${progress}%` : ready ? "Ready" : "Loading"}</p>
      </div>
    </>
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
