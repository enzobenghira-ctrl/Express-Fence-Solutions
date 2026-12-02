"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export interface HeroVideoFiles {
  webm: string;
  mp4: string;
}

export interface HeroVideoConfig {
  /** First frame of the loop: shown at once, and for good when reduced motion is on. */
  poster: string;
  /** 1080p, for screens wider than 767 px. */
  desktop: HeroVideoFiles;
  /** 720p, for phones. */
  mobile: HeroVideoFiles;
}

const PHONE = "(max-width: 767px)";
// The poster is the loop's first frame, so a later start is invisible; it keeps the video
// (download + decoder start-up) out of the way while the page is still settling.
const START_AFTER_LOAD_MS = 2500;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Decorative looping background video for the Hero. The poster image is what loads first
 * (it's the LCP image); the <video> is only added a moment after the page has finished
 * loading, so it never competes with the page's own content. Visitors who ask for reduced
 * motion, or for less data (Data Saver, 2G), keep the poster and never download the video.
 */
/** Data Saver on, or a 2G-class connection (Network Information API; absent in Safari). */
function wantsLessData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || c?.effectiveType === "2g" || c?.effectiveType === "slow-2g";
}

export default function HeroVideo({ poster, desktop, mobile }: HeroVideoConfig) {
  const [files, setFiles] = useState<HeroVideoFiles | null>(null);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION);
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const start = () => {
      if (cancelled || reduced.matches || wantsLessData()) return;
      setFiles(window.matchMedia(PHONE).matches ? mobile : desktop);
    };
    const afterLoad = () => {
      timer = setTimeout(start, START_AFTER_LOAD_MS);
    };
    const onMotionChange = () => {
      if (reduced.matches) {
        ref.current?.pause();
        setPlaying(false);
        setFiles(null);
      } else {
        start();
      }
    };

    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    reduced.addEventListener("change", onMotionChange);
    return () => {
      cancelled = true;
      window.removeEventListener("load", afterLoad);
      reduced.removeEventListener("change", onMotionChange);
      clearTimeout(timer);
    };
  }, [desktop, mobile]);

  // React sets `muted` as a property only; set it explicitly before playing so every
  // browser's autoplay rules (iOS included) see a muted video.
  useEffect(() => {
    const v = ref.current;
    if (!v || !files) return;
    v.muted = true;
    v.play().catch(() => {
      /* Autoplay refused (e.g. iOS Low Power Mode): the poster stays. */
    });
  }, [files]);

  return (
    <>
      <Image src={poster} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
      {files && (
        <video
          ref={ref}
          key={files.mp4}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          tabIndex={-1}
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => setPlaying(true)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            // Fades in over the identical poster once frames are actually playing.
            opacity: playing ? 1 : 0,
            transition: "opacity 0.6s ease",
          }}
        >
          <source src={files.webm} type='video/webm; codecs="vp9"' />
          <source src={files.mp4} type="video/mp4" />
        </video>
      )}
    </>
  );
}
