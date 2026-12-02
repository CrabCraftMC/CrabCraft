"use client";

import NumberFlow from "@number-flow/react";

const plainNumber = { useGrouping: false } as const;
const digitTiming: EffectTiming = { duration: 470, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const opacityTiming: EffectTiming = { duration: 200, easing: "ease-out" };

export default function LeaderboardNumber({ value }: { value: number }) {
  return (
    <NumberFlow
      value={value}
      format={plainNumber}
      locales="en-GB"
      isolate
      className="tabular-nums"
      transformTiming={digitTiming}
      opacityTiming={opacityTiming}
    />
  );
}
