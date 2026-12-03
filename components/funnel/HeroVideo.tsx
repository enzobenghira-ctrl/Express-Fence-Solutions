"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import { PHONE_QUERY, REDUCED_MOTION_QUERY, wantsLessData } from "@/lib/video-prefs";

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

// <source media> picks the file while the HTML is parsed: 720p on phones, 1080p otherwise, and
// nothing at all with reduced motion (so nothing downloads). Browsers too old for <source media>
// take the first file they can play (the phone one) and leave reduced motion to the script.
const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const PHONE_MEDIA = `${MOTION_OK} and ${PHONE_QUERY}`;

/**
 * Runs inline as the <video>'s first child, before its <source>s are parsed (so before the
 * browser can start fetching: placed after </video>, Chrome had already started) and before
 * any page JavaScript:
 * - reduced motion, Data Saver or 2G → no autoplay and preload="none", so nothing downloads
 *   (the poster stays);
 * - otherwise fade the video in over the poster as soon as frames are actually playing.
 * For client-side navigation (React does not run inline scripts it inserts), Data Saver is
 * handled in render and reduced motion in the effect below, which also follows changes to it.
 */
const INLINE_SCRIPT = `(function(v){if(!v||v.tagName!=="VIDEO")return;var c=navigator.connection;\
if(matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches||(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))){\
v.removeAttribute("autoplay");v.preload="none";return}v.muted=true;\
var on=function(){v.setAttribute("data-playing","")};\
if(!v.paused&&v.readyState>2)on();else v.addEventListener("playing",on,{once:true})\
})(document.currentScript&&document.currentScript.parentElement)`;

// Runs before the browser paints the newly inserted <video>. (Plain useEffect on the server.)
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Decorative looping background video for the Hero, playing as soon as the page appears.
 * The <video> is in the server HTML (autoplay, muted, preload="auto"), so the browser starts
 * fetching it while it parses the page, on a fresh load and on client-side navigation alike.
 * The poster image underneath is the loop's first frame (and the LCP image); the video fades
 * in over it once it plays, so a slow start shows the poster, then a smooth crossfade.
 */
export default function HeroVideo({ poster, desktop, mobile }: HeroVideoConfig) {
  const ref = useRef<HTMLVideoElement>(null);
  // Data Saver / 2G. While hydrating this is false, the server value, so the markup matches
  // (the inline script has already stopped that video). On a client-side visit it is read
  // before the <video> exists, so none is created: Chrome starts fetching as soon as React
  // attaches the <source>s, before any effect could stop it.
  const lessData = useSyncExternalStore(noSubscription, wantsLessData, () => false);

  useIsomorphicLayoutEffect(() => {
    const v = ref.current;
    // Data Saver: hands off while hydrating (the re-render with lessData removes the video).
    if (!v || wantsLessData()) return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const show = () => v.setAttribute("data-playing", "");

    const apply = () => {
      if (reduced.matches) {
        // pause() on a video that hasn't loaded yet starts loading it (HTML spec), so only
        // pause one that is actually playing.
        if (!v.paused) v.pause();
        v.removeAttribute("data-playing");
        v.removeAttribute("autoplay");
        // No load() here: Chrome fetches the file on load() even with preload="none".
        v.preload = "none";
        return;
      }
      // React sets `muted` as a property only; set it before playing so every browser's
      // autoplay rules (iOS included) see a muted video.
      v.muted = true;
      v.preload = "auto";
      // No <source> matched when the page loaded (reduced motion was on): pick one now.
      if (v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) v.load();
      if (!v.paused && v.readyState > HTMLMediaElement.HAVE_CURRENT_DATA) show();
      else
        v.play().catch(() => {
          /* Autoplay refused (e.g. iOS Low Power Mode): the poster stays. */
        });
    };

    v.addEventListener("playing", show);
    apply();
    reduced.addEventListener("change", apply);
    return () => {
      v.removeEventListener("playing", show);
      reduced.removeEventListener("change", apply);
    };
  }, [lessData]);

  const posterImage = <Image src={poster} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />;
  if (lessData) return posterImage;

  return (
    <>
      {posterImage}
      <video
        ref={ref}
        className="efs-hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        disablePictureInPicture
        disableRemotePlayback
        // The inline script may add data-playing / drop autoplay before hydration.
        suppressHydrationWarning
      >
        <script dangerouslySetInnerHTML={{ __html: INLINE_SCRIPT }} />
        <source src={mobile.webm} type='video/webm; codecs="vp9"' media={PHONE_MEDIA} />
        <source src={desktop.webm} type='video/webm; codecs="vp9"' media={MOTION_OK} />
        <source src={mobile.mp4} type="video/mp4" media={PHONE_MEDIA} />
        <source src={desktop.mp4} type="video/mp4" media={MOTION_OK} />
      </video>
    </>
  );
}

const noSubscription = () => () => {};
