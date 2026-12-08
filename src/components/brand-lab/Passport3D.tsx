"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { BrandLabAnswers } from "@/lib/brand-lab";
import "./passport-3d.css";
const W = 1.2,
  H = 1.6,
  N = 24;
function geometry(depth: number) {
  const g = new THREE.BoxGeometry(W, H, depth, N, 2);
  g.translate(W / 2, 0, 0);
  const indices: number[] = [],
    weights: number[] = [];
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = Math.max(0, Math.min(W, pos.getX(i)));
    const segment = Math.min(N - 1, Math.floor((x / W) * N));
    const fraction = (x / W) * N - segment;
    indices.push(segment, segment + 1, 0, 0);
    weights.push(1 - fraction, fraction, 0, 0);
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
  return g;
}
function lines(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  size = 35,
  color = "#622535",
) {
  ctx.font = `${size}px Georgia`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  let row = "";
  const out: string[] = [];
  for (const word of text.split(" ")) {
    if (ctx.measureText(row + word).width > 660 && row) {
      out.push(row.trim());
      row = "";
    }
    row += word + " ";
  }
  out.push(row.trim());
  out.slice(0, 3).forEach((v, i) => ctx.fillText(v, 450, y + i * (size + 14)));
  return y + out.slice(0, 3).length * (size + 14);
}
function pageTexture(
  image: HTMLImageElement,
  a: BrandLabAnswers,
  side: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const c = canvas.getContext("2d")!;
  c.drawImage(image, 0, 0, 900, 1200);
  let y = 405;
  if (side === 0) {
    y = lines(c, a.brand || "Your next chapter", y, 52);
    y = lines(c, a.name || "Your name", y + 30, 32);
    y = lines(c, a.industry || "Creative discovery", y + 15, 26);
    y = lines(c, "YOUR VISION", y + 65, 20, "#9b743e");
    lines(c, a.stage || "Open to possibilities", y + 25, 27);
    lines(c, "A story worth seeing.", 870, 29, "#9b743e");
  } else {
    const rows = [
      ["STYLE", a.direction || "Open to SALRAZA’s direction"],
      ["TYPOGRAPHY", a.typography || "Open to SALRAZA’s direction"],
      ["NEXT MOVE", a.stage || "Explore"],
      [
        "CREATIVE INTERESTS",
        a.services.join(" + ") || "Let’s explore together",
      ],
    ];
    for (const [label, value] of rows) {
      y = lines(c, label, y, 17, "#9b743e");
      y = lines(c, value, y + 5, 26) + 22;
    }
    const palette = a.paletteHexes || [];
    palette.slice(0, 8).forEach((hex, i) => {
      c.fillStyle = hex;
      c.beginPath();
      c.arc(450 - (palette.length - 1) * 22 + i * 44, 920, 15, 0, Math.PI * 2);
      c.fill();
    });
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function Leaf({
  index,
  turn,
  front,
  back,
  cover,
  reduced,
  onFlip,
}: {
  index: number;
  turn: number;
  front: THREE.Texture;
  back: THREE.Texture;
  cover: boolean;
  reduced: boolean;
  onFlip: () => void;
}) {
  const mesh = useMemo(() => {
    const bones = Array.from({ length: N + 1 }, () => new THREE.Bone());
    bones.forEach((b, i) => {
      b.position.x = i ? W / N : 0;
      if (i) bones[i - 1].add(b);
    });
    const edge = new THREE.MeshStandardMaterial({
      color: cover ? "#4f1024" : "#dfcba5",
      roughness: 0.8,
    });
    const face = (map: THREE.Texture) => {
      let foil: THREE.CanvasTexture | null = null;
      if (cover) {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 342;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(map.image as CanvasImageSource, 0, 0, 256, 342);
        const pixels = ctx.getImageData(0, 0, 256, 342);
        for (let i = 0; i < pixels.data.length; i += 4) {
          const [r, g, b] = [
            pixels.data[i],
            pixels.data[i + 1],
            pixels.data[i + 2],
          ];
          const v = r > g * 1.08 && g > b * 1.3 && g > 65 ? 230 : 0;
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v;
        }
        ctx.putImageData(pixels, 0, 0);
        foil = new THREE.CanvasTexture(canvas);
      }
      return new THREE.MeshPhysicalMaterial({
        map,
        roughness: cover ? 0.42 : 0.82,
        metalness: cover ? 0.9 : 0,
        metalnessMap: foil,
        clearcoat: cover ? 0.3 : 0,
        bumpMap: cover ? map : null,
        bumpScale: cover ? 0.004 : 0,
      });
    };
    const m = new THREE.SkinnedMesh(geometry(cover ? 0.025 : 0.008), [
      edge,
      edge,
      edge,
      edge,
      face(front),
      face(back),
    ]);
    m.add(bones[0]);
    m.bind(new THREE.Skeleton(bones));
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }, [front, back, cover]);
  const amount = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const meshRef = useRef<THREE.SkinnedMesh>(null);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.MeshPhysicalMaterial[]).forEach((m) => {
        m.metalnessMap?.dispose();
        m.dispose();
      });
      mesh.skeleton.dispose();
    },
    [mesh],
  );
  useFrame((_, dt) => {
    const target = index < turn ? 1 : 0;
    amount.current = reduced
      ? target
      : THREE.MathUtils.damp(amount.current, target, 5, Math.min(dt, 0.05));
    const t = amount.current;
    if (Math.abs(t - target) > 0.0001) invalidate();
    const curl = Math.sin(t * Math.PI) * (cover ? 0.14 : 0.65);
    if (!meshRef.current) return;
    meshRef.current.skeleton.bones.forEach((bone, i) => {
      if (i === 0) bone.rotation.y = -Math.PI * t;
      else {
        bone.rotation.y = ((Math.sin((i / N) * Math.PI) * curl) / N) * 4;
        bone.rotation.x = ((Math.sin((i / N) * Math.PI) * curl) / N) * 0.4;
      }
    });
    meshRef.current.position.z = (index < turn ? index : -index) * 0.014;
  });
  return (
    <primitive
      object={mesh}
      ref={meshRef}
      onClick={(e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        onFlip();
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    />
  );
}
function Book({
  a,
  turn,
  setTurn,
  reduced,
}: {
  a: BrandLabAnswers;
  turn: number;
  setTurn: (n: number) => void;
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const viewport = useThree((state) => state.viewport);
  const invalidate = useThree((state) => state.invalidate);
  const scale = Math.min(1.35, viewport.width / 2.7);
  const [textures, setTextures] = useState<THREE.Texture[]>([]);
  useEffect(() => {
    let active = true;
    let result: THREE.Texture[] = [];
    Promise.all(
      ["/brand-lab/passport-cover.webp", "/brand-lab/passport-page.webp"].map(
        (src) => new THREE.TextureLoader().loadAsync(src),
      ),
    ).then(([cover, paper]) => {
      cover.colorSpace = paper.colorSpace = THREE.SRGBColorSpace;
      const image = paper.image as HTMLImageElement;
      result = [
        cover,
        pageTexture(image, a, 0),
        pageTexture(image, a, 1),
        paper,
      ];
      if (active) setTextures(result);
      else result.forEach((t) => t.dispose());
    });
    return () => {
      active = false;
      result.forEach((t) => t.dispose());
    };
  }, [a]);
  useFrame((_, dt) => {
    if (group.current) {
      if (
        Math.abs(
          group.current.position.x -
            (turn === 0 ? -0.6 * scale : turn === 4 ? 0.6 * scale : 0),
        ) > 0.0001
      )
        invalidate();
      group.current.position.x = THREE.MathUtils.damp(
        group.current.position.x,
        turn === 0 ? -0.6 * scale : turn === 4 ? 0.6 * scale : 0,
        6,
        dt,
      );
    }
  });
  return (
    <group ref={group} rotation={[-0.06, 0.04, 0]} scale={scale}>
      {textures.length > 0 &&
        [0, 1, 2, 3].map((i) => (
          <Leaf
            key={i}
            index={i}
            turn={turn}
            front={i === 0 || i === 3 ? textures[0] : textures[2]}
            back={i === 3 ? textures[0] : textures[Math.min(3, i + 1)]}
            cover={i === 0 || i === 3}
            reduced={reduced}
            onFlip={() => setTurn(i < turn ? i : i + 1)}
          />
        ))}
    </group>
  );
}
export function Passport3D({ answers }: { answers: BrandLabAnswers }) {
  const [turn, setTurn] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = () => setReduced(mq.matches);
    listener();
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);
  function flip(n: number) {
    setTurn(n);
    if (sound) {
      try {
        const ctx = audio.current || new AudioContext();
        audio.current = ctx;
        void ctx.resume();
        const buffer = ctx.createBuffer(
          1,
          ctx.sampleRate * 0.16,
          ctx.sampleRate,
        );
        const values = buffer.getChannelData(0);
        for (let i = 0; i < values.length; i++)
          values[i] =
            (Math.random() * 2 - 1) *
            Math.sin((i / values.length) * Math.PI) *
            0.08;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1700;
        source.connect(filter);
        filter.connect(ctx.destination);
        source.start();
      } catch {}
    }
  }
  return (
    <section
      className="passport-three"
      aria-label="Interactive 3D creative passport"
    >
      <div className="passport-canvas">
        {failed ? (
          <p>
            3D is unavailable on this device. Your complete passport summary is
            available below.
          </p>
        ) : (
          <Canvas
            shadows
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.12, 4.4], fov: 38 }}
            gl={{ antialias: true, alpha: true }}
            fallback={
              <p>Your device does not support 3D. Use the summary below.</p>
            }
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                "webglcontextlost",
                () => setFailed(true),
                { once: true },
              );
            }}
          >
            <ambientLight intensity={1.5} />
            <directionalLight
              position={[-3, 4, 5]}
              intensity={3.4}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight
              position={[3, -1, 3]}
              color="#ffd68c"
              intensity={1.6}
            />
            <Suspense fallback={null}>
              <Book a={answers} turn={turn} setTurn={flip} reduced={reduced} />
            </Suspense>
            <mesh position={[0, 0, -0.2]} receiveShadow>
              <planeGeometry args={[20, 20]} />
              <shadowMaterial opacity={0.25} />
            </mesh>
          </Canvas>
        )}
      </div>
      <div className="passport-controls">
        <button
          onClick={() => flip(Math.max(0, turn - 1))}
          disabled={turn === 0}
        >
          Previous
        </button>
        <span aria-live="polite">
          {turn === 0
            ? "Closed cover"
            : turn === 4
              ? "Back cover"
              : `Spread ${turn} of 3`}
        </span>
        <button
          onClick={() => flip(Math.min(4, turn + 1))}
          disabled={turn === 4}
        >
          {turn === 0 ? "Open passport" : "Turn page"}
        </button>
        <button onClick={() => flip(0)} disabled={turn === 0}>
          Close
        </button>
      </div>
      <button
        className="passport-sound"
        aria-pressed={sound}
        onClick={() => setSound(!sound)}
      >
        Paper sound {sound ? "on" : "off"}
      </button>
      <p className="passport-hint">
        Tap a page to turn it. Your summary is also readable below.
      </p>
    </section>
  );
}

