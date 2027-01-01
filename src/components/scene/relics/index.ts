import type { ComponentType } from "react";
import type { HotspotId } from "../hotspots";
import HallOfDeeds from "./HallOfDeeds";
import NoticeBoard from "./NoticeBoard";
import Oathblade from "./Oathblade";
import SendingStone from "./SendingStone";

export interface RelicProps {
  /** The relic is hovered or focused, so it should look brighter. */
  active: boolean;
  color: string;
  reducedMotion: boolean;
}

/**
 * The look of each relic. Position, facing, clicks, hover and labels live in
 * hotspots.ts and InteractiveHotspots, so a relic can be replaced on its own.
 *
 * To use a model, put it in public/models and write a component such as:
 *
 *   function OathbladeModel(props: RelicProps) {
 *     const { scene } = useGLTF("/models/oathblade.glb");
 *     return <primitive object={scene} />;
 *   }
 *
 * then set `about: OathbladeModel` below. Models should stand on y = 0, face +z
 * and fit the relic's `hitbox` in hotspots.ts. The loading screen waits for them.
 */
export const RELICS: Record<HotspotId, ComponentType<RelicProps>> = {
  about: Oathblade,
  projects: NoticeBoard,
  experience: HallOfDeeds,
  contact: SendingStone,
};
