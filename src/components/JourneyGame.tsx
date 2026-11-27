import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX
} from 'lucide-react';
import type { JourneyMilestone, PortfolioData } from '../data/defaultPortfolio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY';

interface JourneyGameProps {
  data: PortfolioData;
  onExitToPortfolio: () => void;
}

interface OrbItem {
  id: number;
  x: number;
  y: number;
  collected: boolean;
}

interface HurdleItem {
  x: number;
  width: number;
  height: number;
  label: string;
}

const STAGE_SPACING = 380;
const START_PADDING = 160;
const GROUND_RATIO = 0.78;

function playTone(
  ctx: AudioContext | null,
  enabled: boolean,
  freq: number,
  duration = 0.12,
  type: OscillatorType = 'sine',
  gainVal = 0.06
) {
  if (!enabled || !ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors when autoplay is restricted
  }
}

export function JourneyGame({ data, onExitToPortfolio }: JourneyGameProps) {
  const milestones = useMemo(
    () => [...data.journeyMilestones].sort((a, b) => a.stageNumber - b.stageNumber),
    [data.journeyMilestones]
  );

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [activeMilestoneIndex, setActiveMilestoneIndex] = useState(0);
  const [xp, setXp] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const worldLength = useMemo(
    () => START_PADDING + Math.max(1, milestones.length) * STAGE_SPACING + 220,
    [milestones.length]
  );

  const keysRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false
  });

  const simRef = useRef<{
    roverX: number;
    roverY: number;
    vy: number;
    facing: 1 | -1;
    wheelAngle: number;
    scanAngle: number;
    orbs: OrbItem[];
    hurdles: HurdleItem[];
    unlockedSet: Set<string>;
    scoreXp: number;
    lastStageIdx: number;
  }>({
    roverX: 70,
    roverY: 0,
    vy: 0,
    facing: 1,
    wheelAngle: 0,
    scanAngle: 0,
    orbs: [],
    hurdles: [],
    unlockedSet: new Set<string>(),
    scoreXp: 0,
    lastStageIdx: 0
  });

  const initWorldEntities = useCallback(() => {
    const orbs: OrbItem[] = [];
    const hurdles: HurdleItem[] = [];
    let orbId = 1;
    milestones.forEach((_, i) => {
      const stageX = START_PADDING + i * STAGE_SPACING;
      orbs.push({ id: orbId++, x: stageX - 140, y: 58, collected: false });
      orbs.push({ id: orbId++, x: stageX - 75, y: 102, collected: false });
      if (i > 0) {
        hurdles.push({
          x: stageX - 185,
          width: 24,
          height: 30,
          label: i % 2 === 0 ? '47kΩ' : '10µF'
        });
      }
    });

    const firstId = milestones[0]?.id;
    const firstSet = new Set<string>(firstId ? [firstId] : []);
    const initialXp = milestones[0]?.xpReward || 0;

    simRef.current = {
      roverX: START_PADDING - 20,
      roverY: 0,
      vy: 0,
      facing: 1,
      wheelAngle: 0,
      scanAngle: 0,
      orbs,
      hurdles,
      unlockedSet: firstSet,
      scoreXp: initialXp,
      lastStageIdx: 0
    };
    setUnlockedIds(Array.from(firstSet));
    setActiveMilestoneIndex(0);
    setXp(initialXp);
  }, [milestones]);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    return audioCtxRef.current;
  }, []);

  const startGame = useCallback(() => {
    ensureAudio();
    initWorldEntities();
    setGameState('PLAYING');
    playTone(audioCtxRef.current, soundEnabled, 523.25, 0.14, 'triangle', 0.06);
  }, [ensureAudio, initWorldEntities, soundEnabled]);

  const jumpToStage = useCallback(
    (index: number) => {
      if (index < 0 || index >= milestones.length) return;
      ensureAudio();
      const targetX = START_PADDING + index * STAGE_SPACING;
      simRef.current.roverX = targetX;
      simRef.current.roverY = 0;
      simRef.current.vy = 0;
      const ms = milestones[index];
      if (ms && !simRef.current.unlockedSet.has(ms.id)) {
        simRef.current.unlockedSet.add(ms.id);
        simRef.current.scoreXp += ms.xpReward;
        setUnlockedIds(Array.from(simRef.current.unlockedSet));
        setXp(simRef.current.scoreXp);
        playTone(audioCtxRef.current, soundEnabled, 659.25, 0.18, 'triangle', 0.07);
      }
      simRef.current.lastStageIdx = index;
      setActiveMilestoneIndex(index);
      if (gameState === 'TITLE_MENU') {
        setGameState('PLAYING');
      }
    },
    [ensureAudio, gameState, milestones, soundEnabled]
  );

  useEffect(() => {
    initWorldEntities();
  }, [initWorldEntities]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        keysRef.current.jump = true;
      } else if (e.key === 'p' || e.key === 'P') {
        setGameState('PAUSED');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysRef.current.jump = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dpr = window.devicePixelRatio || 1;
      const cssWidth = canvas.clientWidth || 960;
      const cssHeight = canvas.clientHeight || 360;
      if (canvas.width !== Math.floor(cssWidth * dpr) || canvas.height !== Math.floor(cssHeight * dpr)) {
        canvas.width = Math.floor(cssWidth * dpr);
        canvas.height = Math.floor(cssHeight * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sim = simRef.current;

      if (gameState === 'PLAYING') {
        const speed = 265;
        if (keysRef.current.left) {
          sim.roverX = Math.max(40, sim.roverX - speed * dt);
          sim.facing = -1;
          sim.wheelAngle -= dt * 10;
        }
        if (keysRef.current.right) {
          sim.roverX = Math.min(worldLength - 80, sim.roverX + speed * dt);
          sim.facing = 1;
          sim.wheelAngle += dt * 10;
        }
        if (keysRef.current.jump && sim.roverY <= 0.5) {
          sim.vy = 470;
          playTone(audioCtxRef.current, soundEnabled, 420, 0.09, 'sine', 0.045);
        }

        sim.vy -= 1250 * dt;
        sim.roverY += sim.vy * dt;
        if (sim.roverY < 0) {
          sim.roverY = 0;
          sim.vy = 0;
        }

        if (!prefersReduced) {
          sim.scanAngle = Math.sin(now / 420) * 0.45;
        }

        // Collect orbs
        for (const orb of sim.orbs) {
          if (orb.collected) continue;
          const dx = Math.abs(sim.roverX - orb.x);
          const dy = Math.abs(sim.roverY + 22 - orb.y);
          if (dx < 28 && dy < 30) {
            orb.collected = true;
            sim.scoreXp += 25;
            setXp(sim.scoreXp);
            playTone(audioCtxRef.current, soundEnabled, 880, 0.1, 'triangle', 0.05);
          }
        }

        // Check milestone beacons
        milestones.forEach((ms, idx) => {
          const beaconX = START_PADDING + idx * STAGE_SPACING;
          if (Math.abs(sim.roverX - beaconX) < 38) {
            if (sim.lastStageIdx !== idx) {
              sim.lastStageIdx = idx;
              setActiveMilestoneIndex(idx);
            }
            if (!sim.unlockedSet.has(ms.id)) {
              sim.unlockedSet.add(ms.id);
              sim.scoreXp += ms.xpReward;
              setUnlockedIds(Array.from(sim.unlockedSet));
              setXp(sim.scoreXp);
              playTone(audioCtxRef.current, soundEnabled, 659.25, 0.16, 'triangle', 0.07);
              window.setTimeout(() => {
                playTone(audioCtxRef.current, soundEnabled, 987.77, 0.22, 'triangle', 0.07);
              }, 90);
            }
            if (
              idx === milestones.length - 1 &&
              sim.unlockedSet.size === milestones.length &&
              sim.roverX > beaconX + 20
            ) {
              setGameState('VICTORY');
            }
          }
        });
      }

      // Camera centering
      const cameraX = Math.max(0, Math.min(worldLength - cssWidth, sim.roverX - cssWidth * 0.36));
      const groundY = cssHeight * GROUND_RATIO;

      // Background PCB dark blueprint canvas
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // Subtle oscilloscope grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      const offsetX = -(cameraX % gridSize);
      for (let gx = offsetX; gx < cssWidth; gx += gridSize) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, cssHeight);
        ctx.stroke();
      }
      for (let gy = 0; gy < cssHeight; gy += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(cssWidth, gy);
        ctx.stroke();
      }

      // Parallax trace silhouettes
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= cssWidth + 80; px += 80) {
        const wx = px - ((cameraX * 0.35) % 80);
        const h = 48 + Math.sin((px + cameraX * 0.35) * 0.02) * 18;
        ctx.lineTo(wx, groundY - h);
        ctx.lineTo(wx + 32, groundY - h);
      }
      ctx.stroke();

      // Main PCB ground bus
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, groundY, cssWidth, cssHeight - groundY);
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(cssWidth, groundY);
      ctx.stroke();

      // Copper trace ticks along the ground
      ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
      const tickOffset = -(cameraX % 48);
      for (let tx = tickOffset; tx < cssWidth; tx += 48) {
        ctx.fillRect(tx, groundY + 12, 18, 3);
      }

      // Draw hurdles (electronic components to hop over)
      for (const hurdle of sim.hurdles) {
        const sx = hurdle.x - cameraX;
        if (sx < -60 || sx > cssWidth + 60) continue;
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(sx, groundY - hurdle.height, hurdle.width, hurdle.height, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '500 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(hurdle.label, sx + hurdle.width / 2, groundY - hurdle.height - 6);
      }

      // Draw XP Signal Orbs
      for (const orb of sim.orbs) {
        if (orb.collected) continue;
        const sx = orb.x - cameraX;
        if (sx < -40 || sx > cssWidth + 40) continue;
        const bob = prefersReduced ? 0 : Math.sin(now / 280 + orb.id) * 4;
        const sy = groundY - orb.y + bob;

        ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
        ctx.beginPath();
        ctx.arc(sx, sy, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Milestone Beacons
      milestones.forEach((ms, idx) => {
        const bx = START_PADDING + idx * STAGE_SPACING - cameraX;
        if (bx < -120 || bx > cssWidth + 120) return;

        const unlocked = sim.unlockedSet.has(ms.id);
        const isCurrent = idx === sim.lastStageIdx;

        // Beacon pole
        ctx.strokeStyle = unlocked ? '#10B981' : '#475569';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, groundY);
        ctx.lineTo(bx, groundY - 125);
        ctx.stroke();

        // Beacon node head
        ctx.fillStyle = unlocked ? '#10B981' : '#334155';
        ctx.beginPath();
        ctx.arc(bx, groundY - 128, isCurrent ? 11 : 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Stage number inside beacon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(ms.stageNumber), bx, groundY - 124.5);

        // Era & Title plaque
        ctx.fillStyle = unlocked ? '#E2E8F0' : '#94A3B8';
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(ms.era, bx, groundY - 150);

        ctx.fillStyle = isCurrent ? '#FFFFFF' : '#CBD5E1';
        ctx.font = '600 12px "Bricolage Grotesque", sans-serif';
        ctx.fillText(ms.title, bx, groundY - 166);
      });

      // Draw ESP32 Cartographer Rover
      const rx = sim.roverX - cameraX;
      const ry = groundY - sim.roverY;

      ctx.save();
      ctx.translate(rx, ry);

      // LiDAR scan cone
      ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, -36);
      const dir = sim.facing;
      const coneBase = dir > 0 ? 0 : Math.PI;
      ctx.arc(0, -36, 78, coneBase + sim.scanAngle - 0.22, coneBase + sim.scanAngle + 0.22);
      ctx.closePath();
      ctx.fill();

      // Rover chassis
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -26, 48, 16, 4);
      ctx.fill();
      ctx.stroke();

      // ESP32 PCB accent on top
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(-14, -32, 24, 6);

      // Servo ToF LiDAR turret
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(-7, -42, 14, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(dir * 4, -37, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Wheels
      [-15, 15].forEach((wx) => {
        ctx.save();
        ctx.translate(wx, -7);
        ctx.rotate(sim.wheelAngle);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.stroke();
        ctx.restore();
      });

      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, milestones, soundEnabled, worldLength]);

  const activeMilestone: JourneyMilestone | undefined = milestones[activeMilestoneIndex];

  return (
    <section className="max-w-[1200px] mx-auto px-6 py-8 lg:py-12">
      {/* Compact Game HUD Header */}
      <div className="rounded-t-2xl bg-[#0F172A] border border-b-0 border-[#1E293B] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-white">
        <div className="flex items-center gap-4">
          <h1 className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap">
            Circuit Odyssey: Kapil&apos;s Journey
          </h1>
          <span className="text-xs font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
            Stages: {unlockedIds.length}/{milestones.length} · XP: {xp}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] text-xs font-medium text-[#E2E8F0] hover:bg-[#334155] transition-colors whitespace-nowrap shrink-0"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          {gameState === 'PLAYING' && (
            <button
              type="button"
              onClick={() => setGameState('PAUSED')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] text-xs font-medium text-[#E2E8F0] hover:bg-[#334155] transition-colors whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}

          {gameState === 'PAUSED' && (
            <button
              type="button"
              onClick={() => setGameState('PLAYING')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>
          )}

          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] text-xs font-medium text-[#E2E8F0] hover:bg-[#334155] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onExitToPortfolio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#334155] text-xs font-medium text-[#E2E8F0] hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Portfolio View</span>
          </button>
        </div>
      </div>

      {/* Main 2D Canvas Stage */}
      <div className="relative bg-[#0F172A] border-x border-[#1E293B] overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-[320px] sm:h-[360px] block"
          aria-label="Interactive journey game canvas"
        />

        {/* Title Menu Overlay */}
        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 bg-[#0F172A]/90 backdrop-blur-[2px] flex items-center justify-center p-6">
            <div className="max-w-lg w-full rounded-2xl bg-[#1E293B] border border-[#334155] p-6 sm:p-8 text-white space-y-5">
              <div>
                <p className="text-xs font-mono text-[#93C5FD] mb-1.5">Interactive Engineering Expedition</p>
                <h2 className="font-display text-2xl font-bold tracking-tight">
                  Drive the Cartographer Rover Through My Journey
                </h2>
              </div>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Pilot the ESP32 rover across {milestones.length} real milestones from CBSE Jabalpur and SIH prototypes to leading Atal Tinkering Labs across Delhi NCR. Collect signal nodes and reach every hardware beacon.
              </p>
              <div className="text-xs font-mono text-[#94A3B8] space-y-1 bg-[#0F172A] rounded-lg p-3.5 border border-[#334155]">
                <div>Controls: Arrow Keys or A / D to Drive · Space or W to Jump</div>
                <div>Quick Jump: Click any Stage Waypoint below the track anytime</div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Game</span>
                </button>
                <button
                  type="button"
                  onClick={onExitToPortfolio}
                  className="px-4 py-2.5 rounded-lg border border-[#475569] text-sm font-medium text-[#E2E8F0] hover:bg-[#334155] transition-colors whitespace-nowrap"
                >
                  Return to Portfolio
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#0F172A]/80 flex items-center justify-center p-6">
            <div className="rounded-2xl bg-[#1E293B] border border-[#334155] p-6 text-center text-white space-y-4 max-w-sm w-full">
              <h2 className="font-display text-xl font-bold">Expedition Paused</h2>
              <p className="text-sm text-[#CBD5E1]">
                Resume driving or jump directly to any stage below.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setGameState('PLAYING')}
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="px-4 py-2 rounded-lg border border-[#475569] text-sm font-medium text-[#E2E8F0] hover:bg-[#334155]"
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Victory Overlay */}
        {gameState === 'VICTORY' && (
          <div className="absolute inset-0 bg-[#0F172A]/90 flex items-center justify-center p-6">
            <div className="rounded-2xl bg-[#1E293B] border border-[#10B981]/50 p-6 sm:p-8 text-center text-white space-y-4 max-w-md w-full">
              <div className="w-12 h-12 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center mx-auto">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-bold">Journey Complete</h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                All {milestones.length} engineering milestones unlocked with {xp} total XP collected across hardware prototypes, hackathons, and ATL Labs.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={startGame}
                  className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onExitToPortfolio}
                  className="px-4 py-2.5 rounded-lg border border-[#475569] text-sm font-medium text-[#E2E8F0] hover:bg-[#334155]"
                >
                  Return to Portfolio
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Waypoint Bar */}
      <div className="bg-[#1E293B] border border-t-0 border-[#334155] px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-white">
        {/* Touch/Mouse Rover Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onMouseDown={() => (keysRef.current.left = true)}
            onMouseUp={() => (keysRef.current.left = false)}
            onMouseLeave={() => (keysRef.current.left = false)}
            onTouchStart={(e) => {
              e.preventDefault();
              keysRef.current.left = true;
            }}
            onTouchEnd={() => (keysRef.current.left = false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-medium hover:border-[#60A5FA] active:bg-[#2563EB] select-none"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Drive Left</span>
          </button>

          <button
            type="button"
            onMouseDown={() => (keysRef.current.jump = true)}
            onMouseUp={() => (keysRef.current.jump = false)}
            onMouseLeave={() => (keysRef.current.jump = false)}
            onTouchStart={(e) => {
              e.preventDefault();
              keysRef.current.jump = true;
            }}
            onTouchEnd={() => (keysRef.current.jump = false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-xs font-medium hover:bg-[#1D4ED8] select-none"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Jump</span>
          </button>

          <button
            type="button"
            onMouseDown={() => (keysRef.current.right = true)}
            onMouseUp={() => (keysRef.current.right = false)}
            onMouseLeave={() => (keysRef.current.right = false)}
            onTouchStart={(e) => {
              e.preventDefault();
              keysRef.current.right = true;
            }}
            onTouchEnd={() => (keysRef.current.right = false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-medium hover:border-[#60A5FA] active:bg-[#2563EB] select-none"
          >
            <span>Drive Right</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Stage Waypoint Stepper */}
        <div className="flex flex-wrap items-center gap-1.5">
          {milestones.map((ms, idx) => {
            const unlocked = unlockedIds.includes(ms.id);
            const isCurrent = idx === activeMilestoneIndex;
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => jumpToStage(idx)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'bg-[#2563EB] text-white'
                    : unlocked
                      ? 'bg-[#10B981]/20 text-[#6EE7B7] hover:bg-[#10B981]/30'
                      : 'bg-[#0F172A] text-[#94A3B8] hover:text-white'
                }`}
              >
                0{ms.stageNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronized Milestone Story Card Below Canvas */}
      {activeMilestone && (
        <div className="rounded-b-2xl bg-white border border-t-0 border-[#E4E4E7] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#52525B] tabular-nums">
              <span>Stage {activeMilestone.stageNumber} of {milestones.length}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMilestone.era}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMilestone.hardwareBadge}</span>
            </div>
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
              {activeMilestone.title}
            </h3>
            <p className="text-sm font-medium text-[#2563EB] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{activeMilestone.subtitle} · {activeMilestone.location}</span>
            </p>
            <p className="text-[15px] leading-relaxed text-[#27272A]">
              {activeMilestone.story}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F8F9FA] rounded-xl border border-[#E4E4E7] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#52525B]">
              <span>Stage Achievements</span>
              <span className="tabular-nums">+{activeMilestone.xpReward} XP</span>
            </div>
            <ul className="space-y-2.5">
              {activeMilestone.highlights.map((item, idx) => (
                <li key={idx} className="text-sm text-[#111827] flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeMilestoneIndex === 0}
                onClick={() => jumpToStage(activeMilestoneIndex - 1)}
                className="px-3 py-1.5 rounded-md border border-[#D4D4D8] bg-white text-xs font-medium text-[#111827] disabled:opacity-40 hover:border-[#111827]"
              >
                Previous Stage
              </button>
              <button
                type="button"
                disabled={activeMilestoneIndex >= milestones.length - 1}
                onClick={() => jumpToStage(activeMilestoneIndex + 1)}
                className="px-3 py-1.5 rounded-md bg-[#111827] text-xs font-medium text-white disabled:opacity-40 hover:bg-[#27272A]"
              >
                Next Stage
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
