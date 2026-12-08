"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { BrandLabAnswers } from "@/lib/brand-lab";
import { COLORS } from "@/lib/brand-lab";
import { goalPaths, passportGoals } from "./GoalIcon";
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
  font = "Georgia",
) {
  const emphasis = font.startsWith("bold ")
    ? "bold "
    : font.startsWith("italic ")
      ? "italic "
      : "";
  ctx.font = `${emphasis}${size}px ${font.replace(/^(bold|italic) /, "")}`;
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
function expressiveChoice(
  c: CanvasRenderingContext2D,
  value: string,
  y: number,
) {
  for (const item of value.split(" + ")) {
    c.save();
    c.textAlign = "center";
    if (item === "Luxury") {
      const metal = c.createLinearGradient(0, y - 50, 0, y + 16);
      metal.addColorStop(0, "#484b52");
      metal.addColorStop(0.35, "#eeeeed");
      metal.addColorStop(0.55, "#767b83");
      metal.addColorStop(0.76, "#dddfe3");
      metal.addColorStop(1, "#555961");
      c.font = "46px Georgia";
      c.letterSpacing = "9px";
      const width = c.measureText("LUXURY").width + 28;
      c.fillStyle = "#302a2b";
      c.fillRect(450 - width / 2, y - 48, width, 66);
      c.fillStyle = metal;
      c.fillText("LUXURY", 450, y);
    } else if (item === "Bold" || item === "Streetwear") {
      c.fillStyle = "#611a30";
      c.font = "900 62px Arial Black, Arial, sans-serif";
      c.fillText(item.toUpperCase(), 450, y);
      // A second fine stroke gives system sans fonts the same substantial weight.
      c.strokeStyle = "#611a30";
      c.lineWidth = 1.5;
      c.strokeText(item.toUpperCase(), 450, y);
    } else if (item === "Creative" || item === "Handwritten") {
      c.fillStyle = "#8e4934";
      c.font = "italic 54px cursive";
      c.fillText(item, 450, y);
    } else if (item === "Minimal" || item === "Futuristic") {
      c.fillStyle = "#272426";
      c.font = "32px Arial";
      c.letterSpacing = "8px";
      c.fillText(item.toUpperCase(), 450, y);
    } else {
      const end = lines(c, item, y, 44);
      c.restore();
      y = Math.max(y + 88, end + 10);
      continue;
    }
    c.restore();
    y += 88;
  }
  return y;
}
function goalLine(c: CanvasRenderingContext2D, goal: string, y: number) {
  c.font = "36px Georgia";
  const textWidth = Math.min(c.measureText(goal).width, 570);
  const iconSize = 34,
    gap = 14;
  const left = 450 - (iconSize + gap + textWidth) / 2;
  const metrics = c.measureText(goal);
  const textMiddle =
    y -
    (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  c.save();
  c.translate(left, textMiddle - iconSize / 2);
  c.scale(iconSize / 24, iconSize / 24);
  c.strokeStyle = "#91672f";
  c.lineWidth = 1.6;
  c.lineCap = "round";
  c.lineJoin = "round";
  goalPaths(goal).forEach((path) => c.stroke(new Path2D(path)));
  c.restore();
  c.fillStyle = "#622535";
  c.textAlign = "left";
  c.fillText(goal, left + iconSize + gap, y, 570);
  return y + 48;
}
function fittedText(
  c: CanvasRenderingContext2D,
  value: string,
  y: number,
  size = 46,
  maxLines = 2,
  font = "Georgia",
) {
  c.save();
  c.font = `${size}px ${font}`;
  c.fillStyle = "#622535";
  c.textAlign = "center";
  const rows: string[] = [];
  let row = "";
  for (const word of value.split(/\s+/)) {
    const candidate = row ? `${row} ${word}` : word;
    if (row && c.measureText(candidate).width > 680) {
      rows.push(row);
      row = word;
    } else row = candidate;
  }
  if (row) rows.push(row);
  if (rows.length > maxLines) rows[maxLines - 1] += "…";
  rows.slice(0, maxLines).forEach((text, i) => c.fillText(text, 450, y + i * (size + 10), 690));
  c.restore();
}
function pageLabel(c: CanvasRenderingContext2D, label: string, y: number) {
  c.save();
  c.font = "bold 27px Arial";
  c.letterSpacing = "4px";
  c.fillStyle = "#91672f";
  c.textAlign = "center";
  c.fillText(label, 450, y);
  c.restore();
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
  if (side === 0) {
    pageLabel(c, "YOUR BRAND", 245);
    fittedText(c, a.brand || "Your next chapter", 305, 70, 2, "Georgia");
    pageLabel(c, "NAME", 425);
    fittedText(c, a.name || "Your name", 480, 51);
    pageLabel(c, "CREATIVE ROLE", 565);
    fittedText(c, a.industry || "Creative discovery", 620, 50);
    if (a.origin) {
      pageLabel(c, "FROM", 705);
      fittedText(c, a.origin, 750, 39);
    }
    const goals = passportGoals(a.stage || "Explore possibilities");
    const goalStart = a.origin ? (goals.length > 2 ? 810 : 850) : 755;
    pageLabel(c, "YOUR NEXT CHAPTER", goalStart);
    goals.slice(0, 4).forEach((goal, i) => goalLine(c, goal, goalStart + 55 + i * 48));
  } else {
    pageLabel(c, "STYLE", 245);
    expressiveChoice(c, a.direction || "Open to SALRAZA’s direction", 305);
    pageLabel(c, "TYPOGRAPHY", 440);
    expressiveChoice(c, a.typography || "Open to SALRAZA’s direction", 500);
    if (a.personality) {
      pageLabel(c, "FEEL", 575);
      fittedText(c, a.personality, 625, 43);
    }
    pageLabel(c, "CREATIVE INTERESTS", a.personality ? 735 : 600);
    fittedText(c, a.services.join(" + ") || "Let’s explore together", a.personality ? 785 : 655, 42);
    // Legacy drafts may contain color names without refined HEX values.
    const palette = a.colors.map(
      (name, i) =>
        a.paletteHexes?.[i] ||
        COLORS.find((color) => color.name === name)?.hex ||
        "#6c1830",
    );
    const paletteY = a.personality ? 865 : 800;
    pageLabel(c, "YOUR COLOR STORY", paletteY);
    const count = Math.min(palette.length, 8);
    palette.slice(0, 8).forEach((hex, i) => {
      const columns = Math.min(count, 4);
      const x = 450 - ((columns - 1) * 135 + 78) / 2 + (i % 4) * 135;
      const top = paletteY + 27 + Math.floor(i / 4) * 82;
      c.fillStyle = hex;
      c.fillRect(x, top, 78, 58);
      c.strokeStyle = "#85603455";
      c.strokeRect(x, top, 78, 58);
      c.fillStyle = "#54162b";
      c.font = "19px Arial";
      c.textAlign = "center";
      c.fillText(hex.toUpperCase(), x + 39, top + 78);
    });
    if (!count) fittedText(c, "Open to exploration", paletteY + 60, 38);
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
  // Fit the nearest edge during the entire opening arc, not only the flat spread.
  const scale = Math.min(
    1.65,
    viewport.width / 2.65,
    (0.9 * viewport.height) / (H + (viewport.height * W) / 8),
  );
  const [textures, setTextures] = useState<THREE.Texture[]>([]);
  useEffect(() => {
    let active = true;
    let result: THREE.Texture[] = [];
    Promise.all(
      [
        "/brand-lab/passport-cover.webp",
        "/brand-lab/passport-page-v3.webp",
      ].map((src) => new THREE.TextureLoader().loadAsync(src)),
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
        Math.abs(group.current.position.x - (turn === 0 ? -0.6 * scale : 0)) >
        0.0001
      )
        invalidate();
      group.current.position.x = THREE.MathUtils.damp(
        group.current.position.x,
        turn === 0 ? -0.6 * scale : 0,
        6,
        dt,
      );
    }
  });
  return (
    <group ref={group} rotation={[-0.06, 0.04, 0]} scale={scale}>
      {textures.length > 0 &&
        [0, 1].map((i) => (
          <Leaf
            key={i}
            index={i}
            turn={i === 0 ? turn : 0}
            front={i === 0 ? textures[0] : textures[2]}
            back={i === 0 ? textures[1] : textures[0]}
            cover={i === 0}
            reduced={reduced}
            onFlip={() => setTurn(turn === 0 ? 1 : 0)}
          />
        ))}
    </group>
  );
}
function PassportText({ answers: a }: { answers: BrandLabAnswers }) {
  return (
    <dl>
      <dt>Brand</dt>
      <dd>{a.brand || "Your next chapter"}</dd>
      <dt>Name</dt>
      <dd>{a.name || "Your name"}</dd>
      <dt>Career</dt>
      <dd>{a.industry || "Creative discovery"}</dd>
      {a.origin && (
        <>
          <dt>From</dt>
          <dd>{a.origin}</dd>
        </>
      )}
      <dt>Next chapter</dt>
      <dd>{passportGoals(a.stage).join(", ") || "Explore possibilities"}</dd>
      <dt>Style</dt>
      <dd>{a.direction || "Open to SALRAZA’s direction"}</dd>
      <dt>Typography</dt>
      <dd>{a.typography || "Open to SALRAZA’s direction"}</dd>
      {a.personality && (
        <>
          <dt>Feel</dt>
          <dd>{a.personality}</dd>
        </>
      )}
      <dt>Colors</dt>
      <dd>
        {a.colors
          .map(
            (name, i) =>
              `${name} ${a.paletteHexes?.[i] || COLORS.find((c) => c.name === name)?.hex || ""}`,
          )
          .join(", ") || "Open to exploration"}
      </dd>
      <dt>Creative interests</dt>
      <dd>{a.services.join(", ") || "Let’s explore together"}</dd>
    </dl>
  );
}
export function Passport3D({ answers }: { answers: BrandLabAnswers }) {
  const [turn, setTurn] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const mobilePages = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (mobile && turn === 1) mobilePages.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [mobile, turn]);
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 600px)");
    const updateMobile = () => setMobile(mobileQuery.matches);
    updateMobile();
    mobileQuery.addEventListener("change", updateMobile);
    return () => mobileQuery.removeEventListener("change", updateMobile);
  }, []);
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
      <div className="passport-mobile">
        {turn === 0 ? (
          <button className="passport-mobile-cover" type="button" onClick={() => flip(1)} aria-expanded={false}>
            <img src="/brand-lab/passport-cover.webp" alt="SALRAZA burgundy and gold creative passport cover" />
            <span>Open your passport</span>
          </button>
        ) : <button className="passport-mobile-close" type="button" onClick={() => flip(0)}>Close passport</button>}
        {turn === 1 && (
          <div className="passport-mobile-pages" ref={mobilePages}>
            <div className="passport-mobile-page">
              <p className="passport-mobile-kicker">SALRAZA · CREATIVE PASSPORT</p>
              <h2>{answers.brand || "Your next chapter"}</h2>
              <p className="passport-mobile-name">{answers.name || "Your name"}</p>
              <div className="passport-mobile-rule" />
              <span>CREATIVE ROLE</span><strong>{answers.industry || "Creative discovery"}</strong>
              {answers.origin && <><span>FROM</span><strong>{answers.origin}</strong></>}
              <span>YOUR NEXT CHAPTER</span>
              <ul>{passportGoals(answers.stage || "Explore possibilities").map((goal) => <li key={goal}>{goal}</li>)}</ul>
            </div>
            <div className="passport-mobile-page">
              <p className="passport-mobile-kicker">YOUR CREATIVE DIRECTION</p>
              <span>STYLE</span><strong className="passport-mobile-style">{answers.direction || "Open to SALRAZA’s direction"}</strong>
              <span>TYPOGRAPHY</span><strong>{answers.typography || "Open to SALRAZA’s direction"}</strong>
              {answers.personality && <><span>FEEL</span><strong>{answers.personality}</strong></>}
              <span>COLOR STORY</span>
              <div className="passport-mobile-colors">
                {answers.colors.length ? answers.colors.map((name, i) => {
                  const hex = answers.paletteHexes?.[i] || COLORS.find((color) => color.name === name)?.hex || "#6c1830";
                  return <div key={`${name}-${i}`}><i style={{ backgroundColor: hex }} /><small>{hex.toUpperCase()}</small></div>;
                }) : <strong>Open to exploration</strong>}
              </div>
              <span>CREATIVE INTERESTS</span><strong>{answers.services.join(" · ") || "Let’s explore together"}</strong>
            </div>
          </div>
        )}
      </div>
      {!mobile && <div className="passport-canvas">
        {failed ? (
          <div className="passport-fallback">
            <p>3D is unavailable on this device.</p>
            <PassportText answers={answers} />
          </div>
        ) : (
          <Canvas
            shadows
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.08, 8], fov: 28 }}
            gl={{ antialias: true, alpha: true }}
            fallback={
              <div className="passport-fallback" aria-hidden="true">
                <PassportText answers={answers} />
              </div>
            }
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                "webglcontextlost",
                () => setFailed(true),
                { once: true },
              );
            }}
          >
            <ambientLight intensity={1} />
            <directionalLight
              position={[-3, 4, 5]}
              intensity={2.2}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight
              position={[3, -1, 3]}
              color="#ffd68c"
              intensity={0.9}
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
      </div>}
      <div className="passport-screen-reader" aria-hidden={failed || undefined}>
        <PassportText answers={answers} />
      </div>
      {!mobile && <div className="passport-controls">
        <button
          onClick={() => flip(turn === 0 ? 1 : 0)}
          aria-expanded={turn === 1}
        >
          {turn === 0 ? "Open passport" : "Close passport"}
        </button>
        <span aria-live="polite">
          {turn === 0 ? "Your creative passport" : "Your creative identity"}
        </span>
      </div>}
      {!mobile && <button
        className="passport-sound"
        aria-pressed={sound}
        onClick={() => setSound(!sound)}
      >
        Paper sound {sound ? "on" : "off"}
      </button>}
      {!mobile && <p className="passport-hint">Tap the passport to open or close.</p>}
    </section>
  );
}
