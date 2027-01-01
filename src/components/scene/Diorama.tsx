"use client";
import { memo } from "react";
import Campfire from "./Campfire";
import Courtyard from "./environment/Courtyard";
import NightSky from "./environment/NightSky";
import Ruins from "./environment/Ruins";
import { HOTSPOTS, type FocusId } from "./hotspots";
import { RELICS } from "./relics";

interface DioramaProps {
  focus: FocusId | null;
  hovered: FocusId | null;
  reducedMotion: boolean;
}

/** Everything you see but don't click. Memoized, so game updates don't redraw it. */
export default memo(function Diorama({ focus, hovered, reducedMotion }: DioramaProps) {
  const active = (id: FocusId) => id === focus || id === hovered;
  return (
    <>
      <NightSky reducedMotion={reducedMotion} />
      <Courtyard bladeActive={active("about")} reducedMotion={reducedMotion} />
      <Ruins reducedMotion={reducedMotion} />
      <Campfire active={active("campfire")} reducedMotion={reducedMotion} />
      {HOTSPOTS.map(({ id, position, rotationY, color }) => {
        const Relic = RELICS[id];
        return (
          <group key={id} position={position} rotation-y={rotationY}>
            <Relic active={active(id)} color={color} reducedMotion={reducedMotion} />
          </group>
        );
      })}
    </>
  );
});
