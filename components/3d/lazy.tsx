"use client";

import dynamic from "next/dynamic";

/** WebGL scenes load only in the browser, after the page is interactive. */
export const LazyPlayerStage = dynamic(() => import("./player-stage"), { ssr: false });
export const LazyBallStage = dynamic(() => import("./ball-stage"), { ssr: false });

/** Home hero: the static crest stays visible until the 3D crest takes over. */
export const LazyHeroStage = dynamic(() => import("./hero-stage"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/bars-crest.webp" alt="" width={300} height={300} className="w-[62%]" />
    </div>
  ),
});

export const LazyLeopardStage = dynamic(() => import("./leopard-stage"), { ssr: false });
export const LazyNewspaperStage = dynamic(() => import("./newspaper-stage"), { ssr: false });
export const LazyPitchStage = dynamic(() => import("./pitch-stage"), { ssr: false });
