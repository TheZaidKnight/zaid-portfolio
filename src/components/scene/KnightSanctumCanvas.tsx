"use client";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import FiresideHud from "@/components/overlay/FiresideHud";
import RpgDrawer from "@/components/overlay/RpgDrawer";
import SiegeHud from "@/components/overlay/SiegeHud";
import SiegeUnlock from "@/components/overlay/SiegeUnlock";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import CameraRig, { CameraResetButton } from "./CameraRig";
import Diorama from "./Diorama";
import InteractiveHotspots, { HotspotLabels, type LabelElements } from "./InteractiveHotspots";
import ProjectNotices from "./ProjectNotices";
import DiceTray from "./games/DiceTray";
import RuneMonoliths from "./games/RuneMonoliths";
import { useStoredNumber } from "./games/storage";
import { useRuneMemory } from "./games/useRuneMemory";
import { useTavernDice, type TavernDiceGame } from "./games/useTavernDice";
import { INNKEEPER, KNIGHT, type FiresideGame, type FocusId } from "./hotspots";
import InnkeeperNpc, { type InnkeeperMood } from "./npcs/InnkeeperNpc";
import KnightPersona from "./npcs/KnightPersona";
import SanctumLoader from "./SanctumLoader";
import { useSanctumSiege } from "./siege/useSanctumSiege";

// Loaded on first play, so most visitors never download it.
const loadSiege = () => import("./SanctumSiegeGame");
const SanctumSiegeGame = lazy(loadSiege);

const NIGHT = "#0b1020";
/** Reaching this level of Rune Memory reveals Sanctum Siege. */
const SIEGE_LEVEL = 5;

function innkeeperMood({ phase, winner }: TavernDiceGame): InnkeeperMood {
  if (phase === "between" || phase === "keeper") return "thinking";
  if (winner) return winner === "keeper" ? "grin" : "defeat";
  return "idle";
}

export default function KnightSanctumCanvas({ onExit }: { onExit: () => void }) {
  const reducedMotion = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<{ focus: FocusId | null; request: number }>({
    focus: null,
    request: 0,
  });
  const [hovered, setHovered] = useState<FocusId | null>(null);
  const [projectId, setProjectId] = useState(projects[0].id);
  const labels: LabelElements = useRef({});
  const { focus, request } = view;
  const playing = focus === "campfire";

  const [game, setGame] = useState<FiresideGame>("dice");
  const dice = useTavernDice(reducedMotion);
  const siege = useSanctumSiege();
  const [siegeUnlocked, saveUnlocked] = useStoredNumber("sanctum-siege-unlocked");
  const [announcing, setAnnouncing] = useState(false);
  const revealSiege = useCallback(
    (level: number) => {
      if (level < SIEGE_LEVEL || siegeUnlocked) return;
      saveUnlocked(1);
      setAnnouncing(true);
      void loadSiege();
    },
    [siegeUnlocked, saveUnlocked]
  );
  const runes = useRuneMemory({ held: announcing, onLevel: revealSiege });
  const { reset: resetDice } = dice;
  const { reset: resetRunes } = runes;

  const select = useCallback((id: FocusId | null) => {
    setView((current) => ({ focus: id, request: current.request + 1 }));
    setHovered(null);
    resetDice();
    resetRunes();
  }, [resetDice, resetRunes]);
  const changeGame = useCallback(
    (next: FiresideGame) => {
      setGame(next);
      resetDice();
      resetRunes();
    },
    [resetDice, resetRunes]
  );
  const openProject = useCallback(
    (id: string) => {
      setProjectId(id);
      select("projects");
    },
    [select]
  );
  const reset = useCallback(() => select(null), [select]);
  const closeUnlock = useCallback(() => setAnnouncing(false), []);
  const { start: startSiege, exit: leaveSiege } = siege;
  const enterSiege = useCallback(() => {
    setAnnouncing(false);
    reset();
    startSiege();
  }, [reset, startSiege]);
  const exitSiege = useCallback(() => {
    leaveSiege();
    reset();
  }, [leaveSiege, reset]);
  // The siege quiets the courtyard just as the campfire games do: no labels, no clicks on relics.
  const sceneFocus = siege.active ? "campfire" : focus;
  const dueling = playing && game === "dice";
  const innkeeperSpot = dueling ? INNKEEPER.tray : INNKEEPER.fire;
  const page = useRef<HTMLElement>(null);
  const markReady = useCallback(() => setReady(true), []);

  return (
    <SceneErrorBoundary fallback={<SceneUnavailable onExit={onExit} />}>
      <main ref={page} className="fixed inset-0 overflow-hidden bg-[#0b1020]">
        <h1 className="sr-only">
          {profile.name}, {profile.roles.join(", ")}
        </h1>

        <Canvas
          shadows="percentage"
          dpr={[1, 1.75]}
          camera={{ position: [0, 13, 26], fov: 42, near: 0.1, far: 160 }}
        >
          <color attach="background" args={[NIGHT]} />
          <fog attach="fog" args={[NIGHT, 28, 110]} />

          {/* Cool ambient moonlight */}
          <hemisphereLight args={["#7d9ce0", "#1c1822", 0.9]} />
          <directionalLight position={[-9, 11, -9]} color="#86a8ff" intensity={1.3} />
          {/* Warm key */}
          <directionalLight
            castShadow
            position={[8, 12, 7]}
            color="#ffc68a"
            intensity={2.3}
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.03}
          >
            <orthographicCamera attach="shadow-camera" args={[-12, 12, 12, -12, 1, 34]} />
          </directionalLight>

          <Suspense fallback={null}>
            <Diorama focus={focus} hovered={hovered} reducedMotion={reducedMotion} />
            <DiceTray thrown={dice.thrown} reducedMotion={reducedMotion} />
            {playing && game === "runes" && (
              <RuneMonoliths game={runes} reducedMotion={reducedMotion} />
            )}
            {siege.active ? (
              <Suspense fallback={null}>
                <SanctumSiegeGame
                  key={siege.run}
                  inputRef={siege.inputRef}
                  onReport={siege.report}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            ) : (
              <>
                <KnightPersona
                  position={KNIGHT.position}
                  rotation={[0, KNIGHT.rotationY, 0]}
                  reducedMotion={reducedMotion}
                />
                <InnkeeperNpc
                  mood={dueling ? innkeeperMood(dice) : "idle"}
                  position={innkeeperSpot.position}
                  rotationY={innkeeperSpot.rotationY}
                  via={INNKEEPER.via}
                  reducedMotion={reducedMotion}
                />
              </>
            )}
            <InteractiveHotspots
              focus={sceneFocus}
              hovered={hovered}
              labels={labels}
              page={page}
              reducedMotion={reducedMotion}
              onHover={setHovered}
              onSelect={select}
            />
            <ProjectNotices
              openId={focus === "projects" ? projectId : null}
              enabled={!playing && !siege.active}
              onOpen={openProject}
            />
            <SceneReady onReady={markReady} />
          </Suspense>

          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={3}
            maxDistance={52}
            minPolarAngle={0.35}
            maxPolarAngle={1.47}
          />
          <CameraRig
            focus={focus}
            game={playing ? game : null}
            siege={siege.active}
            request={request}
            reducedMotion={reducedMotion}
          />
        </Canvas>

        <HotspotLabels
          focus={sceneFocus}
          hovered={hovered}
          labels={labels}
          onHover={setHovered}
          onSelect={select}
        />

        <div
          className={`pointer-events-none absolute left-4 top-20 z-30 sm:left-6 sm:top-5 ${
            siege.active ? "hidden" : focus ? "max-sm:hidden" : ""
          }`}
        >
          <p className="font-display text-lg font-semibold text-champagne sm:text-xl">{profile.handle}</p>
          <p className="text-xs text-sand sm:text-sm">{profile.roles[0]}</p>
        </div>

        <div
          className={`absolute bottom-5 left-4 z-30 flex items-center gap-4 sm:left-6 ${
            siege.active ? "hidden" : playing ? "max-md:hidden" : ""
          }`}
        >
          <CameraResetButton onReset={reset} />
          {!focus && (
            <p className="pointer-events-none text-xs text-sand">
              Drag to look around. Select an object to open it.
            </p>
          )}
        </div>

        <AnimatePresence>
          {playing && (
            <FiresideHud
              key="fireside"
              game={game}
              onGameChange={changeGame}
              dice={dice}
              runes={runes}
              onSiege={siegeUnlocked ? enterSiege : undefined}
              onClose={reset}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {siege.active && <SiegeHud key="siege" game={siege} onExit={exitSiege} />}
        </AnimatePresence>
        <AnimatePresence>
          {announcing && (
            <SiegeUnlock key="unlock" onLaunch={enterSiege} onDismiss={closeUnlock} reducedMotion={reducedMotion} />
          )}
        </AnimatePresence>
        <RpgDrawer
          active={playing ? null : focus}
          projectId={projectId}
          onProjectChange={setProjectId}
          onClose={reset}
        />

        <AnimatePresence>
          {!ready && (
            <motion.div key="loader" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
              <SanctumLoader />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </SceneErrorBoundary>
  );
}

/** Mounts once everything in the Suspense boundary has loaded, including future .glb models. */
function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

/** Catches WebGL start-up failures, e.g. on machines without GPU acceleration. */
class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SceneUnavailable({ onExit }: { onExit: () => void }) {
  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center gap-5 bg-[#0b1020] px-6 text-center">
      <h1 className="font-display text-2xl text-champagne">The Sanctum can’t open here</h1>
      <p className="max-w-md text-sm text-sand">
        This browser couldn’t start 3D graphics. The portfolio page has all the same information.
      </p>
      <button
        type="button"
        onClick={onExit}
        className="rounded-lg bg-burnt px-5 py-2.5 text-sm font-semibold text-espresso hover:bg-burnt-bright"
      >
        Back to portfolio
      </button>
    </main>
  );
}
