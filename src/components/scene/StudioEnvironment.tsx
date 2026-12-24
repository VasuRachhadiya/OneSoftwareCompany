'use client';

import React, { useEffect, useMemo } from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { FLOOR_Y } from '@/components/scene/constants';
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

const ROOM_HALF = 11.4;
const CEILING_Y = 5.2;
const WALL_HEIGHT = CEILING_Y - FLOOR_Y;
const WALL_CENTER_Y = FLOOR_Y + WALL_HEIGHT / 2;

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Minimalist matte ceramic pot */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.68, 20]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.62} />
      </mesh>
      {/* Soil disc */}
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.27, 16]} />
        <meshStandardMaterial color="#3b2f26" roughness={0.95} />
      </mesh>
      {/* Woody stems */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.04, 0.72, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 1.02, 0.08]} rotation={[0.16, 0, -0.22]} castShadow>
        <cylinderGeometry args={[0.018, 0.028, 0.56, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.85} />
      </mesh>
      {/* Layered office foliage */}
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
      {/* Low credenza base cabinet */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.9, 0.6]} />
        <meshStandardMaterial color={wood} roughness={0.55} />
      </mesh>
      {/* Metal cabinet legs */}
      {[-1.2, 1.2].map((lx) => (
        <mesh key={lx} position={[lx, 0.06, 0]}>
          <boxGeometry args={[0.08, 0.12, 0.5]} />
          <meshStandardMaterial color={frame} roughness={0.35} metalness={0.7} />
        </mesh>
      ))}
      {/* Open shelving uprights */}
      {[-1.32, 0, 1.32].map((ux) => (
        <mesh key={ux} position={[ux, 1.9, -0.08]} castShadow>
          <boxGeometry args={[0.06, 2.1, 0.36]} />
          <meshStandardMaterial color={frame} roughness={0.4} metalness={0.75} />
        </mesh>
      ))}
      {/* Shelves */}
      {[1.45, 2.15, 2.85].map((sy, sIdx) => (
        <group key={sy}>
          <mesh position={[0, sy, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[2.76, 0.06, 0.4]} />
            <meshStandardMaterial color={wood} roughness={0.52} />
          </mesh>
          {/* Warm LED under-shelf strip */}
          <mesh position={[0, sy - 0.036, 0.05]}>
            <boxGeometry args={[2.48, 0.014, 0.02]} />
            <meshBasicMaterial color={isDark ? '#fde68a' : '#fffbeb'} />
          </mesh>
          {/* Hardcover books & studio props */}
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
      {/* Tabletop coffee mug & binder */}
      <mesh position={[0.72, 0.99, 0.08]} castShadow>
        <cylinderGeometry args={[0.06, 0.052, 0.13, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[-0.78, 0.98, 0.06]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.28]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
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
  const winWidth = 13.4;
  const winHeight = 4.65;
  const winCenterY = FLOOR_Y + 0.95 + winHeight / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Sky & city skyline panorama behind glass */}
      <mesh position={[0, winCenterY, -0.35]}>
        <planeGeometry args={[winWidth + 0.6, winHeight + 0.5]} />
        <meshBasicMaterial map={skyTexture} toneMapped={false} />
      </mesh>

      {/* Solid left and right wall piers flanking the window bay */}
      <mesh position={[-9.05, WALL_CENTER_Y, 0]} receiveShadow>
        <boxGeometry args={[4.7, WALL_HEIGHT, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[9.05, WALL_CENTER_Y, 0]} receiveShadow>
        <boxGeometry args={[4.7, WALL_HEIGHT, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Low wall knee panel below window */}
      <mesh position={[0, FLOOR_Y + 0.48, 0]} receiveShadow>
        <boxGeometry args={[winWidth, 0.96, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* Window sill ledge */}
      <mesh position={[0, FLOOR_Y + 0.97, 0.08]} receiveShadow>
        <boxGeometry args={[winWidth + 0.1, 0.08, 0.42]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#cbd5e1'} roughness={0.45} />
      </mesh>
      {/* Header wall soffit above window */}
      <mesh position={[0, CEILING_Y - 0.62, 0]} receiveShadow>
        <boxGeometry args={[winWidth, 1.24, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Vertical aluminum window mullions */}
      {[-6.7, -3.35, 0, 3.35, 6.7].map((mx) => (
        <mesh key={mx} position={[mx, winCenterY, 0]}>
          <boxGeometry args={[0.14, winHeight, 0.16]} />
          <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.75} />
        </mesh>
      ))}
      {/* Horizontal transom bar */}
      <mesh position={[0, winCenterY + 1.15, 0]}>
        <boxGeometry args={[winWidth, 0.1, 0.14]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Subtle translucent architectural window glass tint */}
      <mesh position={[0, winCenterY, -0.02]}>
        <planeGeometry args={[winWidth, winHeight]} />
        <meshStandardMaterial
          color={isDark ? '#38bdf8' : '#e0f2fe'}
          transparent
          opacity={isDark ? 0.06 : 0.08}
          roughness={0.08}
          metalness={0.2}
        />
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

    const rug = new THREE.CanvasTexture(createRugCanvas(theme));
    rug.colorSpace = THREE.SRGBColorSpace;

    const sky = new THREE.CanvasTexture(createSkylineCanvas(theme));
    sky.colorSpace = THREE.SRGBColorSpace;

    const board = new THREE.CanvasTexture(createWhiteboardCanvas());
    board.colorSpace = THREE.SRGBColorSpace;

    const artA = new THREE.CanvasTexture(createWallArtCanvas('a'));
    artA.colorSpace = THREE.SRGBColorSpace;

    const artB = new THREE.CanvasTexture(createWallArtCanvas('b'));
    artB.colorSpace = THREE.SRGBColorSpace;

    const sign = new THREE.CanvasTexture(createCompanySignCanvas(theme));
    sign.colorSpace = THREE.SRGBColorSpace;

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
      <fog attach="fog" args={[isDark ? '#1b2232' : '#dce6f2', 22, 42]} />

      {/* Warm, natural modern office lighting rig */}
      <ambientLight intensity={isDark ? 0.58 : 0.85} color={isDark ? '#e8edf5' : '#ffffff'} />
      <hemisphereLight
        intensity={isDark ? 0.65 : 0.92}
        color={isDark ? '#fff5e6' : '#ffffff'}
        groundColor={isDark ? '#3a2d24' : '#d6c1a3'}
      />

      {/* Sunlight / warm key light streaming from window side */}
      <directionalLight
        position={[6.5, 9.5, 5.5]}
        intensity={isDark ? 1.5 : 2.1}
        color={isDark ? '#fff1db' : '#fffaf0'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />

      {/* Soft warm ceiling conference pendant light */}
      <pointLight
        position={[0, 3.8, 0]}
        intensity={isDark ? 9.5 : 5.5}
        distance={14}
        decay={1.8}
        color={isDark ? '#ffedd5' : '#fffdf7'}
      />

      {/* Cool fill from city window vista */}
      <pointLight
        position={[0, 2.4, -9]}
        intensity={isDark ? 5.2 : 6.0}
        distance={18}
        color={isDark ? '#93c5fd' : '#e0f2fe'}
      />

      {/* Procedural environment map (no external network fetches) */}
      <Environment key={theme} resolution={256} frames={1} environmentIntensity={isDark ? 0.48 : 0.68}>
        <Lightformer
          form="rect"
          intensity={isDark ? 2.2 : 3.2}
          color={isDark ? '#fff1db' : '#ffffff'}
          scale={[12, 12, 1]}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.8 : 2.5}
          color={isDark ? '#93c5fd' : '#e0f2fe'}
          scale={[14, 6, 1]}
          position={[0, 3, -11]}
          rotation={[0, 0, 0]}
        />
      </Environment>

      {/* Real hardwood plank office floor */}
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_HALF * 2 + 1, ROOM_HALF * 2 + 1]} />
        <meshStandardMaterial
          map={textures.wood}
          roughness={isDark ? 0.48 : 0.58}
          metalness={0.05}
        />
      </mesh>

      {/* Tailored woven circular conference rug anchoring the table */}
      <mesh position={[0, FLOOR_Y + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5.45, 72]} />
        <meshStandardMaterial map={textures.rug} roughness={0.95} metalness={0} />
      </mesh>

      {/* Soft contact shadow under the conference table */}
      <ContactShadows
        position={[0, FLOOR_Y + 0.018, 0]}
        opacity={isDark ? 0.52 : 0.34}
        scale={16}
        blur={2.2}
        far={5}
        resolution={512}
        color={isDark ? '#0b0e14' : '#334155'}
      />

      {/* === 4 ENCLOSED ARCHITECTURAL OFFICE WALLS === */}

      {/* Back wall (-Z): Panoramic floor-to-ceiling city window bay */}
      <OfficeWindowWall
        position={[0, 0, -ROOM_HALF]}
        rotationY={0}
        skyTexture={textures.sky}
        isDark={isDark}
      />

      {/* Right wall (+X): Panoramic floor-to-ceiling window bay */}
      <OfficeWindowWall
        position={[ROOM_HALF, 0, 0]}
        rotationY={-Math.PI / 2}
        skyTexture={textures.sky}
        isDark={isDark}
      />

      {/* Left wall (-X): Wood slat acoustic feature wall + Company Sign + Bookshelf Credenza */}
      <group position={[-ROOM_HALF, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, WALL_CENTER_Y, 0]} receiveShadow>
          <boxGeometry args={[ROOM_HALF * 2 + 0.4, WALL_HEIGHT, 0.28]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        {/* Warm vertical timber acoustic slats */}
        {Array.from({ length: 28 }, (_, i) => {
          const sx = -5.4 + i * 0.4;
          return (
            <mesh key={i} position={[sx, WALL_CENTER_Y, 0.19]} castShadow>
              <boxGeometry args={[0.14, WALL_HEIGHT - 0.3, 0.1]} />
              <meshStandardMaterial color={slatWoodColor} roughness={0.62} />
            </mesh>
          );
        })}
        {/* Architectural company nameplate sign */}
        <mesh position={[0, 2.75, 0.27]}>
          <boxGeometry args={[5.4, 1.06, 0.08]} />
          <meshStandardMaterial map={textures.sign} roughness={0.35} />
        </mesh>
        {/* Bookshelf credenza beneath sign */}
        <OfficeBookshelf position={[0, FLOOR_Y, 0.65]} isDark={isDark} />
        {/* Framed modern office wall art flanking slats */}
        <mesh position={[-7.6, 2.1, 0.18]}>
          <boxGeometry args={[1.66, 2.16, 0.08]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#1e293b'} roughness={0.4} />
        </mesh>
        <mesh position={[-7.6, 2.1, 0.23]}>
          <planeGeometry args={[1.48, 1.98]} />
          <meshStandardMaterial map={textures.artA} roughness={0.6} />
        </mesh>
        <mesh position={[7.6, 2.1, 0.18]}>
          <boxGeometry args={[1.66, 2.16, 0.08]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#1e293b'} roughness={0.4} />
        </mesh>
        <mesh position={[7.6, 2.1, 0.23]}>
          <planeGeometry args={[1.48, 1.98]} />
          <meshStandardMaterial map={textures.artB} roughness={0.6} />
        </mesh>
      </group>

      {/* Front wall (+Z): Glass sprint whiteboard + credenza + architectural framing */}
      <group position={[0, 0, ROOM_HALF]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, WALL_CENTER_Y, 0]} receiveShadow>
          <boxGeometry args={[ROOM_HALF * 2 + 0.4, WALL_HEIGHT, 0.28]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        {/* Wall-mounted glass whiteboard with sticky notes */}
        <mesh position={[0, 1.75, 0.17]}>
          <boxGeometry args={[6.8, 3.4, 0.06]} />
          <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.75, 0.21]}>
          <planeGeometry args={[6.56, 3.16]} />
          <meshStandardMaterial map={textures.board} roughness={0.22} />
        </mesh>
        <OfficeBookshelf position={[-6.8, FLOOR_Y, 0.65]} isDark={isDark} />
        <OfficeBookshelf position={[6.8, FLOOR_Y, 0.65]} isDark={isDark} />
      </group>

      {/* Perimeter floor baseboards */}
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

      {/* Corner architectural columns framing the glass bays */}
      {[
        [-ROOM_HALF + 0.3, -ROOM_HALF + 0.3],
        [ROOM_HALF - 0.3, -ROOM_HALF + 0.3],
        [-ROOM_HALF + 0.3, ROOM_HALF - 0.3],
        [ROOM_HALF - 0.3, ROOM_HALF - 0.3],
      ].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, WALL_CENTER_Y, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.72, WALL_HEIGHT, 0.72]} />
          <meshStandardMaterial color={isDark ? '#1e2736' : '#dfe4ec'} roughness={0.78} />
        </mesh>
      ))}

      {/* Potted indoor plants softening every corner */}
      <PottedPlant position={[-9.2, FLOOR_Y, -9.2]} scale={1.15} />
      <PottedPlant position={[9.2, FLOOR_Y, -9.2]} scale={1.25} />
      <PottedPlant position={[-9.4, FLOOR_Y, 8.6]} scale={1.08} />
      <PottedPlant position={[9.2, FLOOR_Y, 8.8]} scale={1.18} />

      {/* Solid office ceiling with architectural timber acoustic baffles & recessed downlights */}
      <mesh position={[0, CEILING_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_HALF * 2 + 1, ROOM_HALF * 2 + 1]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.9} />
      </mesh>
      {[-8, -5.5, 5.5, 8].map((bx) => (
        <mesh key={bx} position={[bx, CEILING_Y - 0.14, 0]}>
          <boxGeometry args={[0.24, 0.24, ROOM_HALF * 2 - 0.5]} />
          <meshStandardMaterial color={slatWoodColor} roughness={0.68} />
        </mesh>
      ))}
      {/* Subtle ceiling downlight cans */}
      {[
        [-6.5, -6.5], [0, -6.5], [6.5, -6.5],
        [-6.5, 0], [6.5, 0],
        [-6.5, 6.5], [0, 6.5], [6.5, 6.5],
      ].map(([lx, lz], idx) => (
        <mesh key={idx} position={[lx, CEILING_Y - 0.03, lz]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.22, 16]} />
          <meshBasicMaterial color={isDark ? '#fef3c7' : '#ffffff'} />
        </mesh>
      ))}

      {/* Conference pendant ring fixture PHYSICALLY hung from ceiling canopy by 4 steel cables */}
      <group position={[0, 4.15, 0]}>
        {/* Outer brushed pendant housing */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.32, 0.09, 16, 84]} />
          <meshStandardMaterial
            color={isDark ? '#1e293b' : '#f1f5f9'}
            roughness={0.32}
            metalness={0.72}
          />
        </mesh>
        {/* Warm LED diffuser strip underneath pendant */}
        <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.32, 0.04, 12, 84]} />
          <meshStandardMaterial
            color="#fff7ed"
            emissive={isDark ? '#fde68a' : '#fffdf5'}
            emissiveIntensity={isDark ? 1.45 : 1.1}
            toneMapped={false}
          />
        </mesh>
        {/* Ceiling canopy mount */}
        <mesh position={[0, CEILING_Y - 4.15 - 0.04, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.08, 32]} />
          <meshStandardMaterial color={isDark ? '#334155' : '#cbd5e1'} metalness={0.8} roughness={0.25} />
        </mesh>
        {/* 4 real suspension cables tying ring to ceiling */}
        {cableOffsets.map(([kx, kz], i) => (
          <mesh key={i} position={[kx, (CEILING_Y - 4.15) / 2, kz]}>
            <cylinderGeometry args={[0.01, 0.01, CEILING_Y - 4.15, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
