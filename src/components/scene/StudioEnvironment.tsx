'use client';

import React, { useEffect, useMemo } from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { FLOOR_Y } from '@/components/scene/constants';
import {
  AirConditioner,
  CoffeeBar,
  ExecutiveLounge,
  GalleryPainting,
  MainEntranceDoor,
  ReceptionArea,
  WallClock,
} from '@/components/scene/OfficeFurniture';
import {
  BossSuite,
  GameZone,
  ManagerAndHrCabins,
  SnacksAndCoffeePoint,
  WashroomSuite,
} from '@/components/scene/OfficeRooms';
import { CoffeeColleague, StaffPod, WatchmanFigure } from '@/components/scene/OfficePeople';
import {
  createCompanySignCanvas,
  createRugCanvas,
  createSkylineCanvas,
  createWallArtCanvas,
  createWhiteboardCanvas,
  createWoodFloorCanvas,
} from '@/components/scene/officeTextures';
import { ThemeMode } from '@/types/studio';

interface StudioEnvironmentProps {
  theme: ThemeMode;
}

const ROOM_HALF = 18.0;
const CEILING_Y = 5.8;
const WALL_HEIGHT = CEILING_Y - FLOOR_Y;
const WALL_CENTER_Y = FLOOR_Y + WALL_HEIGHT / 2;

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.68, 20]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.27, 16]} />
        <meshStandardMaterial color="#3b2f26" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.04, 0.72, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 1.02, 0.08]} rotation={[0.16, 0, -0.22]} castShadow>
        <cylinderGeometry args={[0.018, 0.028, 0.56, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <dodecahedronGeometry args={[0.36, 1]} />
        <meshStandardMaterial color="#2f6b47" roughness={0.78} />
      </mesh>
      <mesh position={[0.22, 1.25, 0.14]} scale={[0.85, 0.75, 0.85]} castShadow>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color="#3d8058" roughness={0.76} />
      </mesh>
      <mesh position={[-0.2, 1.2, -0.1]} scale={[0.82, 0.72, 0.82]} castShadow>
        <dodecahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color="#265739" roughness={0.8} />
      </mesh>
      <mesh position={[0.04, 1.62, -0.06]} scale={[0.72, 0.65, 0.72]} castShadow>
        <dodecahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color="#499366" roughness={0.75} />
      </mesh>
    </group>
  );
}

function OfficeBookshelf({
  position,
  rotationY = 0,
  isDark,
}: {
  position: [number, number, number];
  rotationY?: number;
  isDark: boolean;
}) {
  const wood = isDark ? '#3a2b22' : '#b8946e';
  const frame = isDark ? '#1e293b' : '#475569';
  const books = ['#0ea5e9', '#d97706', '#e11d48', '#10b981', '#6366f1', '#f8fafc', '#f59e0b'];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.9, 0.6]} />
        <meshStandardMaterial color={wood} roughness={0.55} />
      </mesh>
      {[-1.2, 1.2].map((lx) => (
        <mesh key={lx} position={[lx, 0.06, 0]}>
          <boxGeometry args={[0.08, 0.12, 0.5]} />
          <meshStandardMaterial color={frame} roughness={0.35} metalness={0.7} />
        </mesh>
      ))}
      {[-1.32, 0, 1.32].map((ux) => (
        <mesh key={ux} position={[ux, 1.9, -0.08]} castShadow>
          <boxGeometry args={[0.06, 2.1, 0.36]} />
          <meshStandardMaterial color={frame} roughness={0.4} metalness={0.75} />
        </mesh>
      ))}
      {[1.45, 2.15, 2.85].map((sy, sIdx) => (
        <group key={sy}>
          <mesh position={[0, sy, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[2.76, 0.06, 0.4]} />
            <meshStandardMaterial color={wood} roughness={0.52} />
          </mesh>
          <mesh position={[0, sy - 0.036, 0.05]}>
            <boxGeometry args={[2.48, 0.014, 0.02]} />
            <meshBasicMaterial color={isDark ? '#fde68a' : '#fffbeb'} />
          </mesh>
          {[-1.02, -0.86, -0.7, -0.45, 0.36, 0.52, 0.85, 1.0].map((bx, bIdx) => (
            <mesh
              key={bx}
              position={[bx, sy + 0.17 + ((bIdx + sIdx) % 2) * 0.02, -0.08]}
              castShadow
            >
              <boxGeometry args={[0.1, 0.28 + ((bIdx + sIdx) % 3) * 0.05, 0.24]} />
              <meshStandardMaterial
                color={books[(bIdx + sIdx * 2) % books.length]}
                roughness={0.65}
              />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0.72, 0.99, 0.08]} castShadow>
        <cylinderGeometry args={[0.06, 0.052, 0.13, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
    </group>
  );
}

function OfficeWindowWall({
  position,
  rotationY,
  skyTexture,
  isDark,
}: {
  position: [number, number, number];
  rotationY: number;
  skyTexture: THREE.CanvasTexture;
  isDark: boolean;
}) {
  const frameColor = isDark ? '#1e293b' : '#475569';
  const wallColor = isDark ? '#222b3b' : '#eef1f5';
  const winWidth = 20.8;
  const winHeight = 5.2;
  const winCenterY = FLOOR_Y + 0.92 + winHeight / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Sky & city skyline panorama behind floor-to-ceiling glass */}
      <mesh position={[0, winCenterY, -0.4]}>
        <planeGeometry args={[winWidth + 1.0, winHeight + 0.6]} />
        <meshBasicMaterial map={skyTexture} toneMapped={false} />
      </mesh>

      {/* Solid left/right wall piers framing panoramic windows (sealed flush to ROOM_HALF=18) */}
      <mesh position={[-14.3, WALL_CENTER_Y, 0]} receiveShadow>
        <boxGeometry args={[7.8, WALL_HEIGHT, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[14.3, WALL_CENTER_Y, 0]} receiveShadow>
        <boxGeometry args={[7.8, WALL_HEIGHT, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Knee wall & marble window sill */}
      <mesh position={[0, FLOOR_Y + 0.46, 0]} receiveShadow>
        <boxGeometry args={[winWidth, 0.92, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.94, 0.08]} receiveShadow>
        <boxGeometry args={[winWidth + 0.1, 0.08, 0.42]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#cbd5e1'} roughness={0.42} />
      </mesh>
      {/* Header soffit */}
      <mesh position={[0, CEILING_Y - 0.62, 0]} receiveShadow>
        <boxGeometry args={[winWidth, 1.24, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Slim architectural window mullions */}
      {[-10.4, -5.2, 0, 5.2, 10.4].map((mx) => (
        <mesh key={mx} position={[mx, winCenterY, 0]}>
          <boxGeometry args={[0.14, winHeight, 0.16]} />
          <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, winCenterY + 1.35, 0]}>
        <boxGeometry args={[winWidth, 0.1, 0.14]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.78} />
      </mesh>

      {/* Translucent glass pane */}
      <mesh position={[0, winCenterY, -0.02]}>
        <planeGeometry args={[winWidth, winHeight]} />
        <meshStandardMaterial
          color={isDark ? '#38bdf8' : '#e0f2fe'}
          transparent
          opacity={isDark ? 0.05 : 0.07}
          roughness={0.08}
          metalness={0.22}
        />
      </mesh>

      {/* Soft cinematic sunbeam/skylight wash falling across floor */}
      <mesh position={[0, FLOOR_Y + 1.9, 2.2]} rotation={[0.58, 0, 0]}>
        <planeGeometry args={[winWidth * 0.72, 4.2]} />
        <meshBasicMaterial
          color={isDark ? '#60a5fa' : '#fffbeb'}
          transparent
          opacity={isDark ? 0.032 : 0.07}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** Framed glass executive suite divider adding movie-office architectural depth */
function GlassPartition({ position, rotationY, isDark }: { position: [number, number, number]; rotationY: number; isDark: boolean }) {
  const frame = isDark ? '#1e293b' : '#475569';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, FLOOR_Y + 2.5, 0]}>
        <planeGeometry args={[3.6, 5.0]} />
        <meshStandardMaterial
          color={isDark ? '#93c5fd' : '#e0f2fe'}
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[-1.8, 0, 1.8].map((fx) => (
        <mesh key={fx} position={[fx, FLOOR_Y + 2.5, 0]}>
          <boxGeometry args={[0.09, 5.0, 0.1]} />
          <meshStandardMaterial color={frame} metalness={0.78} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, FLOOR_Y + 5.0, 0]}>
        <boxGeometry args={[3.72, 0.12, 0.12]} />
        <meshStandardMaterial color={frame} metalness={0.78} roughness={0.3} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.06, 0]}>
        <boxGeometry args={[3.72, 0.12, 0.12]} />
        <meshStandardMaterial color={frame} metalness={0.78} roughness={0.3} />
      </mesh>
      {/* Brushed door handle accent */}
      <mesh position={[0.25, FLOOR_Y + 1.5, 0.08]}>
        <cylinderGeometry args={[0.02, 0.02, 0.72, 8]} />
        <meshStandardMaterial color="#b49463" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}

export function StudioEnvironment({ theme }: StudioEnvironmentProps) {
  const isDark = theme === 'dark';

  const textures = useMemo(() => {
    const wood = new THREE.CanvasTexture(createWoodFloorCanvas(theme));
    wood.colorSpace = THREE.SRGBColorSpace;
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
    wood.repeat.set(9, 9);
    wood.anisotropy = 8;

    const rug = new THREE.CanvasTexture(createRugCanvas(theme));
    rug.colorSpace = THREE.SRGBColorSpace;
    rug.anisotropy = 8;

    const sky = new THREE.CanvasTexture(createSkylineCanvas(theme));
    sky.colorSpace = THREE.SRGBColorSpace;
    sky.anisotropy = 8;

    const board = new THREE.CanvasTexture(createWhiteboardCanvas());
    board.colorSpace = THREE.SRGBColorSpace;
    board.anisotropy = 8;

    const artA = new THREE.CanvasTexture(createWallArtCanvas('a'));
    artA.colorSpace = THREE.SRGBColorSpace;
    artA.anisotropy = 8;

    const artB = new THREE.CanvasTexture(createWallArtCanvas('b'));
    artB.colorSpace = THREE.SRGBColorSpace;
    artB.anisotropy = 8;

    const sign = new THREE.CanvasTexture(createCompanySignCanvas(theme));
    sign.colorSpace = THREE.SRGBColorSpace;
    sign.anisotropy = 8;

    return { wood, rug, sky, board, artA, artB, sign };
  }, [theme]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  const wallColor = isDark ? '#252f42' : '#eef1f5';
  const baseboardColor = isDark ? '#141a26' : '#cbd5e1';
  const slatWoodColor = isDark ? '#543c2c' : '#c7a278';
  const ceilingColor = isDark ? '#1d2433' : '#f8fafc';
  const cableOffsets: Array<[number, number]> = [
    [2.35, 2.35],
    [-2.35, 2.35],
    [2.35, -2.35],
    [-2.35, -2.35],
  ];

  return (
    <group>
      <color attach="background" args={[isDark ? '#1b2232' : '#dce6f2']} />
      <fog attach="fog" args={[isDark ? '#1b2232' : '#dce6f2', 26, 48]} />

      {/* Cinematic architectural lighting */}
      <ambientLight intensity={isDark ? 0.6 : 0.86} color={isDark ? '#e8edf5' : '#ffffff'} />
      <hemisphereLight
        intensity={isDark ? 0.68 : 0.94}
        color={isDark ? '#fff5e6' : '#ffffff'}
        groundColor={isDark ? '#3a2d24' : '#d6c1a3'}
      />

      <directionalLight
        position={[7.5, 10.5, 6.5]}
        intensity={isDark ? 1.55 : 2.15}
        color={isDark ? '#fff1db' : '#fffaf0'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={2.5}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0003}
      />

      {/* Warm conference table chandelier light */}
      <pointLight
        position={[0, 3.8, 0]}
        intensity={isDark ? 11 : 6}
        distance={16}
        decay={1.8}
        color={isDark ? '#ffedd5' : '#fffdf7'}
      />

      {/* Cozy lounge accent lamp light */}
      <pointLight
        position={[8.2, 1.5, -7.2]}
        intensity={isDark ? 6.5 : 2.8}
        distance={11}
        decay={2}
        color="#fde68a"
      />

      {/* Warm lobby glow over reception */}
      <pointLight
        position={[-7.8, 2.5, -8.5]}
        intensity={isDark ? 6.0 : 3.2}
        distance={12}
        decay={2}
        color="#fef3c7"
      />

      <Environment key={theme} resolution={256} frames={1} environmentIntensity={isDark ? 0.5 : 0.68}>
        <Lightformer
          form="rect"
          intensity={isDark ? 2.4 : 3.2}
          color={isDark ? '#fff1db' : '#ffffff'}
          scale={[14, 14, 1]}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.8 : 2.6}
          color={isDark ? '#93c5fd' : '#e0f2fe'}
          scale={[16, 6, 1]}
          position={[0, 3, -12]}
          rotation={[0, 0, 0]}
        />
      </Environment>

      {/* Hardwood plank floor */}
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_HALF * 2 + 1, ROOM_HALF * 2 + 1]} />
        <meshStandardMaterial
          map={textures.wood}
          roughness={isDark ? 0.46 : 0.58}
          metalness={0.05}
        />
      </mesh>

      {/* Tailored octagonal woven rug beneath the command table & all 8 executive chairs */}
      <mesh position={[0, FLOOR_Y + 0.012, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} receiveShadow>
        <circleGeometry args={[6.15, 8]} />
        <meshStandardMaterial map={textures.rug} roughness={0.95} metalness={0} />
      </mesh>

      <ContactShadows
        position={[0, FLOOR_Y + 0.018, 0]}
        opacity={isDark ? 0.5 : 0.34}
        scale={22}
        blur={2.2}
        far={6}
        resolution={512}
        color={isDark ? '#0b0e14' : '#334155'}
      />

      {/* === 4 ENCLOSED PENTHOUSE OFFICE WALLS === */}
      <OfficeWindowWall
        position={[0, 0, -ROOM_HALF]}
        rotationY={0}
        skyTexture={textures.sky}
        isDark={isDark}
      />

      <OfficeWindowWall
        position={[ROOM_HALF, 0, 0]}
        rotationY={-Math.PI / 2}
        skyTexture={textures.sky}
        isDark={isDark}
      />

      {/* Left wall (-X): Wood slat acoustic feature wall + Company Plaque + Credenza */}
      <group position={[-ROOM_HALF, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, WALL_CENTER_Y, 0]} receiveShadow>
          <boxGeometry args={[ROOM_HALF * 2 + 0.4, WALL_HEIGHT, 0.28]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        {Array.from({ length: 30 }, (_, i) => {
          const sx = -5.8 + i * 0.4;
          return (
            <mesh key={i} position={[sx, WALL_CENTER_Y, 0.19]} castShadow>
              <boxGeometry args={[0.14, WALL_HEIGHT - 0.3, 0.1]} />
              <meshStandardMaterial color={slatWoodColor} roughness={0.62} />
            </mesh>
          );
        })}
        <mesh position={[0, 2.9, 0.27]}>
          <boxGeometry args={[5.8, 1.12, 0.08]} />
          <meshStandardMaterial map={textures.sign} roughness={0.35} />
        </mesh>
        <OfficeBookshelf position={[0, FLOOR_Y, 0.65]} isDark={isDark} />
        <mesh position={[-8.6, 2.1, 0.18]}>
          <boxGeometry args={[1.66, 2.16, 0.08]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#1e293b'} roughness={0.4} />
        </mesh>
        <mesh position={[-8.6, 2.1, 0.23]}>
          <planeGeometry args={[1.48, 1.98]} />
          <meshStandardMaterial map={textures.artA} roughness={0.6} />
        </mesh>
        <mesh position={[8.6, 2.1, 0.18]}>
          <boxGeometry args={[1.66, 2.16, 0.08]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#1e293b'} roughness={0.4} />
        </mesh>
        <mesh position={[8.6, 2.1, 0.23]}>
          <planeGeometry args={[1.48, 1.98]} />
          <meshStandardMaterial map={textures.artB} roughness={0.6} />
        </mesh>
      </group>

      {/* Front wall (+Z): Glass Sprint Whiteboard + Live Clock + AC + Main Entrance Door + Watchman */}
      <group position={[0, 0, ROOM_HALF]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, WALL_CENTER_Y, 0]} receiveShadow>
          <boxGeometry args={[ROOM_HALF * 2 + 0.4, WALL_HEIGHT, 0.28]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.85, 0.17]}>
          <boxGeometry args={[7.2, 3.3, 0.06]} />
          <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0.21]}>
          <planeGeometry args={[6.96, 3.06]} />
          <meshStandardMaterial map={textures.board} roughness={0.22} />
        </mesh>
        <OfficeBookshelf position={[-7.8, FLOOR_Y, 0.65]} isDark={isDark} />

        {/* Razor-sharp Main Office Real-Time Analog + Digital Wall Clock centered cleanly above whiteboard */}
        <WallClock position={[0, 4.48, 0.24]} theme={theme} scale={1.12} />

        {/* Split Inverter AC Unit mounted high on front wall */}
        <AirConditioner position={[-10.2, 4.65, 0.35]} />

        {/* Gallery paintings flanking entrance & whiteboard */}
        <GalleryPainting position={[-5.1, 2.0, 0.2]} variant="c" width={1.7} height={2.1} />
        <GalleryPainting position={[5.1, 2.0, 0.2]} variant="a" width={1.7} height={2.1} />

        {/* Main Glass Double Entrance Door on front wall */}
        <MainEntranceDoor position={[9.2, FLOOR_Y, 0.18]} />
      </group>

      {/* Uniformed Security Watchman / Doorman standing beside the main entrance door */}
      <WatchmanFigure position={[-6.4, FLOOR_Y, 16.3]} rotationY={Math.PI - 0.32} />

      {/* Second Split Inverter AC Unit mounted high on left feature wall */}
      <AirConditioner position={[-ROOM_HALF + 0.36, 4.7, 0]} rotationY={Math.PI / 2} />

      {/* Additional framed gallery painting on left-side pier beside back window */}
      <GalleryPainting position={[-14.2, 2.0, -ROOM_HALF + 0.22]} variant="c" width={1.9} height={2.35} />

      {/* === DEDICATED CAMPUS OFFICE ROOMS === */}

      {/* 1. Separate Private Boss / CEO Suite — VASU RACHHADIYA (North-West Corner) */}
      <BossSuite position={[-13.4, FLOOR_Y, -13.8]} rotationY={0.18} theme={theme} />

      {/* 2. Reception Desk & Interactive Receptionist (North Lobby) */}
      <ReceptionArea position={[0, FLOOR_Y, -14.2]} rotationY={0} theme={theme} />

      {/* 3. Manager & HR Private Glass Cabins (North-East Bay) */}
      <ManagerAndHrCabins position={[11.6, FLOOR_Y, -14.4]} rotationY={-0.14} theme={theme} />

      {/* 4. Plush Executive Sofa Lounge & Reading Bay (East Sunlit Window) */}
      <ExecutiveLounge position={[12.8, FLOOR_Y, 0.4]} rotationY={-Math.PI / 2} theme={theme} />

      {/* 5. Dedicated Coffee Point & Snacks / Pantry Area (West Wall) */}
      <SnacksAndCoffeePoint position={[-15.2, FLOOR_Y, 0.2]} rotationY={Math.PI / 2} theme={theme} />
      <CoffeeBar position={[-15.4, FLOOR_Y, 5.8]} rotationY={Math.PI / 2} theme={theme} />
      <CoffeeColleague position={[-13.3, FLOOR_Y, 4.8]} rotationY={1.15} />

      {/* 6. Game & Chill Zone — Ping-Pong, Foosball & Beanbags (South-West Corner) */}
      <GameZone position={[-12.6, FLOOR_Y, 13.0]} rotationY={0.48} theme={theme} />

      {/* 7. Modern Executive Washroom built FLUSH into the South-East office walls (door faces North into office) */}
      <WashroomSuite position={[14.7, FLOOR_Y, 15.2]} rotationY={Math.PI} theme={theme} />

      {/* 8. Support / Operations Staff Pod (ambient colleagues near main hall) */}
      <StaffPod position={[-8.4, FLOOR_Y, 6.2]} rotationY={0.35} theme={theme} />

      {/* Baseboards */}
      {[
        { pos: [0, FLOOR_Y + 0.09, -ROOM_HALF + 0.15] as [number, number, number], rot: 0 },
        { pos: [0, FLOOR_Y + 0.09, ROOM_HALF - 0.15] as [number, number, number], rot: Math.PI },
        { pos: [-ROOM_HALF + 0.15, FLOOR_Y + 0.09, 0] as [number, number, number], rot: Math.PI / 2 },
        { pos: [ROOM_HALF - 0.15, FLOOR_Y + 0.09, 0] as [number, number, number], rot: -Math.PI / 2 },
      ].map((b, idx) => (
        <mesh key={idx} position={b.pos} rotation={[0, b.rot, 0]}>
          <boxGeometry args={[ROOM_HALF * 2, 0.18, 0.08]} />
          <meshStandardMaterial color={baseboardColor} roughness={0.65} />
        </mesh>
      ))}

      {/* Corner architectural columns */}
      {[
        [-ROOM_HALF + 0.3, -ROOM_HALF + 0.3],
        [ROOM_HALF - 0.3, -ROOM_HALF + 0.3],
        [-ROOM_HALF + 0.3, ROOM_HALF - 0.3],
        [ROOM_HALF - 0.3, ROOM_HALF - 0.3],
      ].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, WALL_CENTER_Y, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.74, WALL_HEIGHT, 0.74]} />
          <meshStandardMaterial color={isDark ? '#1e2736' : '#dfe4ec'} roughness={0.78} />
        </mesh>
      ))}

      {/* Potted indoor plants softening corners & framing lobby/rooms */}
      <PottedPlant position={[-16.2, FLOOR_Y, -16.2]} scale={1.25} />
      <PottedPlant position={[16.2, FLOOR_Y, -16.2]} scale={1.32} />
      <PottedPlant position={[-5.2, FLOOR_Y, -15.4]} scale={1.12} />
      <PottedPlant position={[5.2, FLOOR_Y, -15.4]} scale={1.12} />
      <PottedPlant position={[10.8, FLOOR_Y, 12.4]} scale={1.15} />
      <PottedPlant position={[-16.2, FLOOR_Y, 15.8]} scale={1.15} />

      {/* Ceiling + timber acoustic baffles + recessed downlights */}
      <mesh position={[0, CEILING_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_HALF * 2 + 1, ROOM_HALF * 2 + 1]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.9} />
      </mesh>
      {[-9.5, -6.5, 6.5, 9.5].map((bx) => (
        <mesh key={bx} position={[bx, CEILING_Y - 0.14, 0]}>
          <boxGeometry args={[0.24, 0.24, ROOM_HALF * 2 - 0.6]} />
          <meshStandardMaterial color={slatWoodColor} roughness={0.68} />
        </mesh>
      ))}
      {[
        [-8, -8], [0, -8], [8, -8],
        [-8, 0], [8, 0],
        [-8, 8], [0, 8], [8, 8],
      ].map(([lx, lz], idx) => (
        <mesh key={idx} position={[lx, CEILING_Y - 0.03, lz]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.24, 16]} />
          <meshBasicMaterial color={isDark ? '#fef3c7' : '#ffffff'} />
        </mesh>
      ))}

      {/* Suspended Octagonal Halo Chandelier matching the new Octagonal Table */}
      <group position={[0, 4.35, 0]}>
        <mesh rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[3.55, 0.095, 16, 8]} />
          <meshStandardMaterial
            color={isDark ? '#1e293b' : '#f1f5f9'}
            roughness={0.32}
            metalness={0.75}
          />
        </mesh>
        <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
          <torusGeometry args={[3.55, 0.04, 12, 8]} />
          <meshStandardMaterial
            color="#fff7ed"
            emissive={isDark ? '#fde68a' : '#fffdf5'}
            emissiveIntensity={isDark ? 1.45 : 1.05}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, CEILING_Y - 4.35 - 0.04, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.08, 8]} />
          <meshStandardMaterial color={isDark ? '#334155' : '#cbd5e1'} metalness={0.8} roughness={0.25} />
        </mesh>
        {cableOffsets.map(([kx, kz], i) => (
          <mesh key={i} position={[kx, (CEILING_Y - 4.35) / 2, kz]}>
            <cylinderGeometry args={[0.011, 0.011, CEILING_Y - 4.35, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
