"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PHONE_QUERY, REDUCED_MOTION_QUERY, wantsLessData } from "@/lib/video-prefs";

interface VideoFiles {
  webm: string;
  mp4: string;
}

export interface ProofVideoConfig {
  /** First frame of the loop. On phones it's cropped to match the phone file (see CSS). */
  poster: string;
  /** Full-width frame, for screens wider than 767 px. */
  desktop: VideoFiles;
  /** 16:9 crop, for phones. */
  mobile: VideoFiles;
}

/** Start downloading when the band is this close to the viewport. */
const LOAD_MARGIN = "400px 0px";

/**
 * Decorative looping video band under the partner logos. Nothing loads until the band
 * scrolls near the viewport (the poster is a lazy image and the <video> is only added then),
 * so it never touches the top of the page's load. It plays only while on screen and pauses
 * off-screen. Reduced motion, Data Saver and 2G keep the poster.
 */
export default function PartnersProofVideo({ poster, desktop, mobile }: ProofVideoConfig) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  const [files, setFiles] = useState<VideoFiles | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    if (reduced.matches || wantsLessData()) return;

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setFiles(window.matchMedia(PHONE_QUERY).matches ? mobile : desktop);
        near.disconnect();
      },
      { rootMargin: LOAD_MARGIN },
    );
    const visible = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      const v = video.current;
      if (!v) return;
      if (entry.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    near.observe(el);
    visible.observe(el);

    const onMotionChange = () => {
      if (!reduced.matches) return;
      video.current?.pause();
      setPlaying(false);
      setFiles(null);
    };
    reduced.addEventListener("change", onMotionChange);
    return () => {
      near.disconnect();
      visible.disconnect();
      reduced.removeEventListener("change", onMotionChange);
    };
  }, [desktop, mobile]);

  // Once the files are in, start playing if the band is already on screen. `muted` is set
  // as a property too, since React doesn't reliably reflect it for autoplay rules (iOS).
  useEffect(() => {
    const v = video.current;
    if (!v || !files) return;
    v.muted = true;
    if (onScreen.current) v.play().catch(() => {});
  }, [files]);

  return (
    <div ref={frame} className="efs-proof-frame">
      <Image src={poster} alt="" fill sizes="(max-width: 1280px) 100vw, 1216px" className="efs-proof-poster" style={{ objectFit: "cover" }} />
      {files && (
        <video
          ref={video}
          key={files.mp4}
          muted
          loop
          playsInline
          preload="auto"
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
    </div>
  );
}
