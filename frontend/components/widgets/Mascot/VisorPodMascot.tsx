"use client";

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

export type MascotMood =
  | 'idle'
  | 'greeting'
  | 'happy'
  | 'user-typing'
  | 'thinking'
  | 'speaking'
  | 'error';

interface VisorPodMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** 'left' when sitting on right corners, 'right' when sitting on left corners */
  facing?: 'left' | 'right';
  /** Whether the pod is currently gliding between corners */
  isFlying?: boolean;
  isIntroducing?: boolean;
  /** Normalized 0..1 reading sweep progress while the user types */
  typingProgress?: number;
  /** Live syllable energy (0..1) driving the articulated jaw & forehead circuit */
  speechEnergy?: number;
  /** Syllable tick counter driving subtle conversational head gestures */
  speechTick?: number;
  /** Track mouse cursor across viewport */
  enableCursorTracking?: boolean;
  /** Show floating hover shadow & ambient backlight halo */
  showShadow?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

const SIZE_MAP = {
  sm: { width: 44, height: 44 },
  md: { width: 56, height: 56 },
  lg: { width: 74, height: 74 },
  xl: { width: 90, height: 90 },
} as const;

export default function VisorPodMascot({
  mood = 'idle',
  size = 'lg',
  facing = 'left',
  isFlying = false,
  isIntroducing = false,
  typingProgress = 0,
  speechEnergy = 0,
  speechTick = 0,
  enableCursorTracking = true,
  showShadow = true,
  onClick,
  className = '',
  ariaLabel = 'AI Assistant Mascot',
}: VisorPodMascotProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [proximityNear, setProximityNear] = useState(false);

  // Normalized look target (-1 to 1) driven at 60fps without React re-renders
  const rawLookX = useMotionValue(0);
  const rawLookY = useMotionValue(0);

  // Base 3D turn direction: -1 when facing left (docked bottom-right), +1 when facing right
  const rawFaceDir = useMotionValue(facing === 'right' ? 1 : -1);

  const smoothLookX = useSpring(rawLookX, { stiffness: 170, damping: 22, mass: 0.55 });
  const smoothLookY = useSpring(rawLookY, { stiffness: 170, damping: 22, mass: 0.55 });
  const smoothFaceDir = useSpring(rawFaceDir, { stiffness: 68, damping: 16, mass: 0.85 });

  useEffect(() => {
    rawFaceDir.set(facing === 'right' ? 1 : -1);
  }, [facing, rawFaceDir]);

  // Multi-layer 3D perspective transforms (astrolabe rings trail at 0.55x for layered depth)
  const headRotateY = useTransform(
    [smoothLookX, smoothFaceDir],
    ([lx, fd]: number[]) => fd * 5.0 + lx * 8.5
  );
  const headRotateX = useTransform(smoothLookY, [-1, 1], [7, -7]);
  const ringRotateY = useTransform(headRotateY, (v) => v * 0.55);
  const ringRotateX = useTransform(headRotateX, (v) => v * 0.55);

  // Optical slit travel inside the 100x100 SVG eye sockets
  const eyeShiftX = useTransform(smoothLookX, [-1, 1], [-2.1, 2.1]);
  const eyeShiftY = useTransform(smoothLookY, [-1, 1], [-1.05, 1.05]);

  // Cursor tracking & proximity detection
  useEffect(() => {
    if (!enableCursorTracking || prefersReducedMotion) {
      rawLookX.set(0);
      rawLookY.set(0);
      return;
    }

    if (mood === 'user-typing' || mood === 'thinking' || mood === 'error') {
      return;
    }

    let rafId: number | null = null;
    let lastUpdate = 0;
    let tracking = true;

    const handleMouseLeave = () => {
      if (!tracking) return;
      tracking = false;
      rawLookX.set(0);
      rawLookY.set(0);
      setProximityNear(false);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (rafId !== null || performance.now() - lastUpdate < 1000 / 30 || document.hidden) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        lastUpdate = performance.now();
        const el = containerRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const distanceSquared = dx * dx + dy * dy;
        const maxRadius = 420;
        if (distanceSquared > maxRadius * maxRadius) {
          handleMouseLeave();
          return;
        }
        tracking = true;
        rawLookX.set(Math.max(-1, Math.min(1, dx / maxRadius)));
        rawLookY.set(Math.max(-1, Math.min(1, dy / maxRadius)));

        const isNear = distanceSquared < 165 * 165;
        setProximityNear((prev) => (prev !== isNear ? isNear : prev));
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enableCursorTracking, mood, prefersReducedMotion, rawLookX, rawLookY]);

  // Mood-specific gaze overrides & authoritative speaking gestures
  useEffect(() => {
    if (isIntroducing) {
      rawLookX.set(0.45);
      rawLookY.set(0.65);
    } else if (mood === 'user-typing') {
      const sweep = (typingProgress - 0.5) * 1.5;
      rawLookX.set(Math.max(-0.85, Math.min(0.85, sweep)));
      rawLookY.set(0.68);
    } else if (mood === 'greeting') {
      rawLookX.set(facing === 'right' ? 0.16 : -0.16);
      rawLookY.set(-0.05);
    } else if (mood === 'speaking') {
      const dir = facing === 'right' ? 0.2 : -0.2;
      const microGesture = Math.sin(speechTick * 0.35) * 0.08;
      rawLookX.set(dir + microGesture);
      rawLookY.set(-0.1 + Math.cos(speechTick * 0.25) * 0.06);
    } else if (mood === 'error') {
      rawLookX.set(0);
      rawLookY.set(0.2);
    }
  }, [isIntroducing, mood, typingProgress, facing, speechTick, rawLookX, rawLookY]);

  // Thinking gaze oscillation
  useEffect(() => {
    if (mood !== 'thinking' || prefersReducedMotion) return;

    let step = 0;
    rawLookY.set(-0.55);
    rawLookX.set(-0.5);

    const interval = setInterval(() => {
      step = (step + 1) % 3;
      if (step === 0) {
        rawLookX.set(-0.52);
        rawLookY.set(-0.55);
      } else if (step === 1) {
        rawLookX.set(0.54);
        rawLookY.set(-0.5);
      } else {
        rawLookX.set(0.02);
        rawLookY.set(-0.35);
      }
    }, 620);

    return () => clearInterval(interval);
  }, [mood, prefersReducedMotion, rawLookX, rawLookY]);

  // Natural organic blink engine
  useEffect(() => {
    if (prefersReducedMotion) return;

    let blinkTimeout: ReturnType<typeof setTimeout>;
    let resetTimeout: ReturnType<typeof setTimeout>;
    let doubleTimeout: ReturnType<typeof setTimeout>;
    let doubleResetTimeout: ReturnType<typeof setTimeout>;

    const scheduleNextBlink = () => {
      const delay = 2700 + Math.random() * 2900;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        resetTimeout = setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.2) {
            doubleTimeout = setTimeout(() => {
              setIsBlinking(true);
              doubleResetTimeout = setTimeout(() => {
                setIsBlinking(false);
                scheduleNextBlink();
              }, 105);
            }, 125);
          } else {
            scheduleNextBlink();
          }
        }, 115);
      }, delay);
    };

    if (!isIntroducing) scheduleNextBlink();

    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(resetTimeout);
      clearTimeout(doubleTimeout);
      clearTimeout(doubleResetTimeout);
    };
  }, [prefersReducedMotion, isIntroducing]);

  const dimensions = SIZE_MAP[size];
  const isActivelySpeaking = mood === 'speaking' && speechEnergy > 0.14;
  const isError = mood === 'error';

  // Authoritative conversational tilt & bob synced to speech syllables
  const speakingTilt =
    mood === 'speaking' && !prefersReducedMotion
      ? Math.sin(speechTick * 0.42) * 2.6 * Math.max(0.35, speechEnergy)
      : 0;
  const speakingBobY =
    mood === 'speaking' && !prefersReducedMotion ? -speechEnergy * 2.4 : 0;

  // Demo A glowing horizontal mouth aperture proportions driven cleanly by speechEnergy
  const mouthWidth =
    mood === 'speaking'
      ? 10.8 + speechEnergy * 5.0
      : mood === 'thinking'
        ? 12.0
        : 10.6;
  const mouthHeight =
    mood === 'speaking' && !prefersReducedMotion ? 1.6 + speechEnergy * 2.1 : 1.55;
  const mouthActive =
    (mood === 'speaking' && speechEnergy > 0.1) ||
    mood === 'thinking' ||
    isHovered ||
    proximityNear;

  const postureScale =
    mood === 'speaking'
      ? 1 + speechEnergy * 0.024
      : isHovered || proximityNear
        ? 1.04
        : isFlying
          ? 1.03
          : 1;

  const postureRotate =
    mood === 'speaking'
      ? speakingTilt
      : mood === 'user-typing'
        ? facing === 'right'
          ? 3
          : -3
        : mood === 'greeting'
          ? facing === 'right'
            ? 2.5
            : -2.5
          : 0;

  const opticColor = isError ? '#636363' : '#CDCDCD';
  const mouthColor = isError ? '#636363' : mouthActive ? '#CDCDCD' : '#636363';
  const ringSwayAmp = mood === 'thinking' ? 2.6 : 1.35;
  const ringSwayDuration = mood === 'thinking' ? 2.2 : 4.8;
  const ringBreathScale =
    mood === 'speaking'
      ? 1.015 + speechEnergy * 0.025
      : isHovered || proximityNear
        ? 1.03
        : 1;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        width: dimensions.width,
        height: dimensions.height,
        perspective: 540,
      }}
      className={`visor-pod relative select-none flex items-center justify-center ${
        onClick
          ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CDCDCD]/60 rounded-2xl'
          : ''
      } ${className}`}
    >
      {/* Continuous GPU Float Layer */}
      <div
        className="w-full h-full relative flex items-center justify-center pointer-events-none"
        style={
          prefersReducedMotion ||
          isIntroducing ||
          !(
            isHovered ||
            proximityNear ||
            isFlying ||
            mood === 'speaking' ||
            mood === 'thinking' ||
            mood === 'user-typing'
          )
            ? undefined
            : { animation: 'float 3.8s ease-in-out infinite' }
        }
      >
        {/* EXPANDING AUDIO SOUND-WAVE RINGS WHEN SPEAKING */}
        {isActivelySpeaking && !prefersReducedMotion && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.9, opacity: 0.5 }}
              animate={{ scale: 1.48, opacity: 0 }}
              transition={{ duration: 1.15, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full border border-[#CDCDCD]/40 pointer-events-none"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.9, opacity: 0.35 }}
              animate={{ scale: 1.65, opacity: 0 }}
              transition={{
                duration: 1.15,
                delay: 0.55,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="absolute inset-0 rounded-full border border-[#636363]/45 pointer-events-none"
            />
          </>
        )}

        {/* Voice-Reactive Radial Backlight Halo */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity:
              mood === 'speaking'
                ? 0.65 + speechEnergy * 0.3
                : isFlying
                  ? 0.85
                  : proximityNear || isHovered
                    ? 0.8
                    : 0.55,
            scale:
              mood === 'speaking'
                ? 1.06 + speechEnergy * 0.2
                : isFlying
                  ? 1.18
                  : proximityNear || isHovered
                    ? 1.12
                    : 1.04,
          }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className="absolute -inset-4 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(205, 205, 205, 0.08) 0%, transparent 65%)',
          }}
        />

        {/* Layered 3D Halftone Astrolabe Core (Demo A: Calm Orbital Sway + Glowing Slit Mouth) */}
        <motion.div
          whileTap={onClick ? { scale: 0.93 } : undefined}
          className="h-full aspect-square relative z-10 visor-pod-art pointer-events-none drop-shadow-[0_6px_11px_rgba(14,14,14,0.65)]"
        >
          {/* 1. Back Orbital Halftone Rings Layer (shared transform with front X-cross) */}
          <motion.div
            style={{
              rotateX: ringRotateX,
              rotateY: ringRotateY,
              transformStyle: 'preserve-3d',
            }}
            animate={{
              scale: prefersReducedMotion ? ringBreathScale : [ringBreathScale, ringBreathScale + 0.02, ringBreathScale],
              rotateZ: prefersReducedMotion ? 0 : [-ringSwayAmp, ringSwayAmp, -ringSwayAmp],
            }}
            transition={{
              scale: { duration: ringSwayDuration, repeat: prefersReducedMotion ? 0 : Infinity, ease: 'easeInOut' },
              rotateZ: { duration: ringSwayDuration, repeat: prefersReducedMotion ? 0 : Infinity, ease: 'easeInOut' },
            }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <Image
              src="/images/mascot/astrolabe-rings-back.webp"
              alt=""
              width={512}
              height={512}
              priority
              unoptimized
              className="w-full h-full object-contain pointer-events-none"
            />
          </motion.div>

          {/* 2. Center Sculpted Halftone Core Sphere + Live Eyes & Glowing Mouth Slit */}
          <motion.div
            style={{
              rotateX: headRotateX,
              rotateY: headRotateY,
              transformStyle: 'preserve-3d',
            }}
            animate={{
              scale: postureScale,
              rotateZ: postureRotate,
              y: speakingBobY,
            }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <Image
              src="/images/mascot/astrolabe-core.webp"
              alt=""
              width={512}
              height={512}
              priority
              unoptimized
              className="w-full h-full object-contain pointer-events-none"
            />

            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <filter id={`${uid}-optic-glow`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="1.35" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Live Cursor-Tracking & Blinking Optical Slits inside Carved Sockets */}
              <motion.g
                style={{ x: eyeShiftX, y: eyeShiftY }}
                filter={`url(#${uid}-optic-glow)`}
              >
                <motion.g
                  data-mascot-eyes
                  animate={{ scaleY: isBlinking && !isIntroducing ? 0.1 : 1 }}
                  transition={{ duration: 0.085, ease: 'easeInOut' }}
                  style={{ transformOrigin: '50px 50.57px' }}
                >
                  <rect x="31.59" y="48.87" width="11.4" height="3.4" rx="1.6" fill={opticColor} />
                  <rect x="57.37" y="48.87" width="11.4" height="3.4" rx="1.6" fill={opticColor} />
                </motion.g>
              </motion.g>

              {/* Demo A: Minimal Horizontal Mouth Aperture Widening & Glowing on Speech */}
              <rect
                data-mascot-mouth
                x={50.07 - mouthWidth / 2}
                y={65.34 - mouthHeight / 2}
                width={mouthWidth}
                height={mouthHeight}
                rx={mouthHeight / 2}
                fill={mouthColor}
                filter={mood === 'speaking' && speechEnergy > 0.12 ? `url(#${uid}-optic-glow)` : undefined}
                style={{ transition: 'width 65ms ease-out, height 65ms ease-out, x 65ms ease-out, y 65ms ease-out, fill 120ms ease' }}
              />
            </svg>
          </motion.div>

          {/* 3. Front Orbital Lower Crossing Ribbons (synchronized with back rings layer) */}
          <motion.div
            style={{
              rotateX: ringRotateX,
              rotateY: ringRotateY,
              transformStyle: 'preserve-3d',
            }}
            animate={{
              scale: prefersReducedMotion ? ringBreathScale : [ringBreathScale, ringBreathScale + 0.02, ringBreathScale],
              rotateZ: prefersReducedMotion ? 0 : [-ringSwayAmp, ringSwayAmp, -ringSwayAmp],
            }}
            transition={{
              scale: { duration: ringSwayDuration, repeat: prefersReducedMotion ? 0 : Infinity, ease: 'easeInOut' },
              rotateZ: { duration: ringSwayDuration, repeat: prefersReducedMotion ? 0 : Infinity, ease: 'easeInOut' },
            }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <Image
              src="/images/mascot/astrolabe-rings-front.webp"
              alt=""
              width={512}
              height={512}
              priority
              unoptimized
              className="w-full h-full object-contain pointer-events-none"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* FLOATING HOVER FLOOR SHADOW */}
      {showShadow && (
        <div
          aria-hidden="true"
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[64%] h-2 rounded-full pointer-events-none transition-opacity duration-500"
          style={{
            opacity: isFlying ? 0.25 : 0.75,
            background:
              'var(--mascot-floor-shadow, radial-gradient(ellipse at center, rgba(14, 14, 14, 0.9) 0%, rgba(14, 14, 14, 0.45) 55%, transparent 80%))',
          }}
        />
      )}
    </div>
  );
}
