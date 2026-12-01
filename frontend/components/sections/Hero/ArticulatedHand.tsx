"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  buildHandMeshData,
  deformHandVertices,
  HERO_STAGE_HEIGHT,
  HERO_STAGE_WIDTH,
  type HandRigConfig,
} from './handRig';

export interface HandScrollTarget {
  getProgress: () => number;
  subscribeScroll: (cb: (p: number) => void) => () => void;
}

interface ArticulatedHandProps {
  rig: HandRigConfig;
  durationMs?: number;
  delayMs?: number;
  scrollController?: HandScrollTarget;
}

const VERT_SHADER = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  varying vec2 v_uv;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
    v_uv = a_uv;
  }
`;

const FRAG_SHADER = `
  precision mediump float;
  uniform sampler2D u_tex;
  varying vec2 v_uv;
  void main() {
    gl_FragColor = texture2D(u_tex, v_uv);
  }
`;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerReducedMotionSnapshot = () => false;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutQuint(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv * inv * inv;
}

function smootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function easeInOutSine(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * t));
}

function fingerBendAngle(t: number, start: number, apex: number, phase: number): number {
  const localT = Math.min(1, Math.max(0, (t - phase * 0.5) / (1 - phase * 0.5)));
  if (localT >= 1) return 0;
  const uncurl = Math.pow(1 - localT, 2.35);
  const apexBell = Math.sin(Math.PI * Math.pow(localT, 0.85)) * Math.sin(Math.PI * localT);
  return start * uncurl + apex * apexBell * 1.45;
}

function computeScrollPose(rig: HandRigConfig, p: number) {
  const meetT = smootherstep(clamp01(p / 0.58));
  const wipeRaw = clamp01((p - 0.59) / 0.37);
  const wipeT = easeInOutSine(wipeRaw);

  const tx = rig.meetOffsetX * meetT;
  const ty = rig.meetOffsetY * meetT;
  const scale = 1 + (rig.meetScale - 1) * meetT;

  // Dissolve starts smoothly from outer left/right arm edges (p=0.59) sweeping inward so center fingertips vanish last
  const tailFade = wipeRaw > 0.76 ? 1 - easeInOutSine(clamp01((wipeRaw - 0.76) / 0.24)) : 1;
  const opacity = tailFade;

  const isLeft = rig.id === 'left';
  let maskImage = 'none';
  if (wipeT > 0.001) {
    const edge = -26 + 122 * wipeT;
    const stopA = edge.toFixed(2);
    const stopB = (edge + 32).toFixed(2);
    maskImage = `linear-gradient(${isLeft ? 'to right' : 'to left'}, transparent ${stopA}%, #000 ${stopB}%)`;
  }

  return { meetT, tx, ty, scale, opacity, maskImage };
}

export default function ArticulatedHand({
  rig,
  durationMs = 1750,
  delayMs = 80,
  scrollController,
}: ArticulatedHandProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  const [canvasUnavailable, setCanvasUnavailable] = useState(false);

  const [bx, by, bw, bh] = rig.box;
  const useWebGL = !prefersReducedMotion && !canvasUnavailable;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    if (prefersReducedMotion) {
      wrapper.style.transform = 'translate3d(0, 0, 0)';
      wrapper.style.opacity = '1';
      wrapper.style.maskImage = 'none';
      wrapper.dataset.settled = 'true';
      if (imgRef.current) imgRef.current.style.opacity = '1';
      return;
    }

    const latestP = { current: scrollController?.getProgress() ?? 0 };
    const introProgressRef = { current: 0 };
    let glState: {
      canvas: HTMLCanvasElement;
      gl: WebGLRenderingContext | WebGL2RenderingContext;
      program: WebGLProgram;
      vs: WebGLShader;
      fs: WebGLShader;
      posBuffer: WebGLBuffer | null;
      uvBuffer: WebGLBuffer | null;
      idxBuffer: WebGLBuffer | null;
      texture: WebGLTexture | null;
      aPos: number;
      aUv: number;
      uTex: WebGLUniformLocation | null;
      mesh: ReturnType<typeof buildHandMeshData>;
      clipPositions: Float32Array;
      textureReady: boolean;
    } | null = null;

    const canvas = canvasRef.current;
    const gl =
      useWebGL && canvas
        ? canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }) ||
          canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
        : null;

    if (useWebGL && (!canvas || !gl)) {
      const rafFallback = requestAnimationFrame(() => setCanvasUnavailable(true));
      return () => cancelAnimationFrame(rafFallback);
    }

    if (canvas && gl && useWebGL) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
      const program = gl.createProgram();
      if (!vs || !fs || !program) {
        const rafErr = requestAnimationFrame(() => {
          wrapper.style.transform = 'translate3d(0, 0, 0)';
          wrapper.style.opacity = '1';
          setCanvasUnavailable(true);
        });
        return () => cancelAnimationFrame(rafErr);
      }

      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const rafLinkErr = requestAnimationFrame(() => {
          wrapper.style.transform = 'translate3d(0, 0, 0)';
          wrapper.style.opacity = '1';
          setCanvasUnavailable(true);
        });
        return () => cancelAnimationFrame(rafLinkErr);
      }

      const mesh = buildHandMeshData(rig);
      const posBuffer = gl.createBuffer();
      const uvBuffer = gl.createBuffer();
      const idxBuffer = gl.createBuffer();
      const texture = gl.createTexture();

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

      glState = {
        canvas,
        gl,
        program,
        vs,
        fs,
        posBuffer,
        uvBuffer,
        idxBuffer,
        texture,
        aPos: gl.getAttribLocation(program, 'a_pos'),
        aUv: gl.getAttribLocation(program, 'a_uv'),
        uTex: gl.getUniformLocation(program, 'u_tex'),
        mesh,
        clipPositions: new Float32Array(mesh.vertexCount * 2),
        textureReady: false,
      };
    }

    const syncActiveLayer = (settledNow: boolean) => {
      wrapper.dataset.settled = settledNow ? 'true' : 'false';
      if (imgRef.current && canvasRef.current && glState?.textureReady) {
        imgRef.current.style.opacity = settledNow ? '1' : '0';
        canvasRef.current.style.opacity = settledNow ? '0' : '1';
      } else if (imgRef.current) {
        imgRef.current.style.opacity = '1';
      }
    };

    const applyCombinedFrame = (rawIntroT: number, p: number) => {
      const openEase = easeOutQuint(rawIntroT);
      const openWeight = 1 - clamp01(p * 4);
      const openTx = rig.enterOffsetX * (1 - openEase) * openWeight;
      const openTy = rig.enterOffsetY * (1 - openEase) * openWeight;
      const fadeIn = rawIntroT >= 1 ? 1 : Math.min(1, rawIntroT / 0.14);

      const scrollPose = computeScrollPose(rig, p);
      const totalTx = openTx + scrollPose.tx;
      const totalTy = openTy + scrollPose.ty;
      const finalOpacity = Math.max(0, Math.min(1, fadeIn * scrollPose.opacity));

      wrapper.style.transform = `translate3d(${totalTx.toFixed(4)}%, ${totalTy.toFixed(4)}%, 0) scale(${scrollPose.scale.toFixed(5)})`;
      wrapper.style.opacity = finalOpacity.toFixed(4);
      wrapper.style.maskImage = scrollPose.maskImage;
      wrapper.style.webkitMaskImage = scrollPose.maskImage;

      const settledNow = rawIntroT >= 1 && (p <= 0.0005 || p >= 0.995);

      if (glState && glState.textureReady) {
        const { gl: ctx, program, posBuffer, uvBuffer, idxBuffer, texture, aPos, aUv, uTex, mesh, clipPositions } = glState;
        const openWrist = fingerBendAngle(rawIntroT, rig.wristStartAngle, rig.wristApexAngle, 0);
        const wristDeg = openWrist * (1 - scrollPose.meetT) + rig.wristMeetAngle * scrollPose.meetT;
        const boneDegs = rig.bones.map((b) => {
          const openBone = fingerBendAngle(rawIntroT, b.startAngle, b.apexAngle, b.phase);
          return openBone * (1 - scrollPose.meetT) + b.meetAngle * scrollPose.meetT;
        });

        deformHandVertices(rig, mesh, wristDeg, boneDegs, clipPositions);

        ctx.viewport(0, 0, glState.canvas.width, glState.canvas.height);
        ctx.clearColor(0, 0, 0, 0);
        ctx.clear(ctx.COLOR_BUFFER_BIT);

        ctx.useProgram(program);
        ctx.enable(ctx.BLEND);
        ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA);

        ctx.bindBuffer(ctx.ARRAY_BUFFER, posBuffer);
        ctx.bufferData(ctx.ARRAY_BUFFER, clipPositions, ctx.DYNAMIC_DRAW);
        ctx.enableVertexAttribArray(aPos);
        ctx.vertexAttribPointer(aPos, 2, ctx.FLOAT, false, 0, 0);

        ctx.bindBuffer(ctx.ARRAY_BUFFER, uvBuffer);
        ctx.enableVertexAttribArray(aUv);
        ctx.vertexAttribPointer(aUv, 2, ctx.FLOAT, false, 0, 0);

        ctx.bindBuffer(ctx.ELEMENT_ARRAY_BUFFER, idxBuffer);
        ctx.activeTexture(ctx.TEXTURE0);
        ctx.bindTexture(ctx.TEXTURE_2D, texture);
        ctx.uniform1i(uTex, 0);

        ctx.drawElements(ctx.TRIANGLES, mesh.indexCount, ctx.UNSIGNED_SHORT, 0);
      }

      syncActiveLayer(settledNow);
    };

    let rafId = 0;
    let cancelled = false;
    let startTime = 0;

    const tickIntro = (now: number) => {
      if (cancelled) return;
      if (!startTime) startTime = now;
      const elapsed = now - startTime - delayMs;
      if (elapsed < 0) {
        rafId = requestAnimationFrame(tickIntro);
        return;
      }

      const rawIntroT = Math.min(1, elapsed / durationMs);
      introProgressRef.current = rawIntroT;
      applyCombinedFrame(rawIntroT, latestP.current);

      if (rawIntroT < 1) {
        rafId = requestAnimationFrame(tickIntro);
      }
    };

    const unsubScroll = scrollController?.subscribeScroll((nextP) => {
      latestP.current = nextP;
      if (introProgressRef.current >= 1 || nextP > 0.04) {
        introProgressRef.current = 1;
        applyCombinedFrame(1, nextP);
      }
    });

    if (glState) {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = rig.src;

      const uploadTextureAndStart = () => {
        if (cancelled || !glState || !glState.texture) return;
        const ctx = glState.gl;
        ctx.bindTexture(ctx.TEXTURE_2D, glState.texture);
        ctx.pixelStorei(ctx.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR);
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
        ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, ctx.RGBA, ctx.UNSIGNED_BYTE, img);
        glState.textureReady = true;

        if (latestP.current > 0.04) {
          introProgressRef.current = 1;
          applyCombinedFrame(1, latestP.current);
        } else {
          rafId = requestAnimationFrame(tickIntro);
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        uploadTextureAndStart();
      } else {
        img.addEventListener('load', uploadTextureAndStart, { once: true });
        img.addEventListener(
          'error',
          () => {
            if (!cancelled) {
              wrapper.style.transform = 'translate3d(0, 0, 0)';
              wrapper.style.opacity = '1';
              setCanvasUnavailable(true);
            }
          },
          { once: true }
        );
      }
    } else {
      wrapper.dataset.settled = 'false';
      const anim = wrapper.animate(
        [
          { transform: `translate3d(${rig.enterOffsetX}%, ${rig.enterOffsetY}%, 0)`, opacity: 0 },
          { transform: `translate3d(${rig.enterOffsetX * 0.72}%, ${rig.enterOffsetY * 0.72}%, 0)`, opacity: 1, offset: 0.14 },
          { transform: 'translate3d(0, 0, 0)', opacity: 1 },
        ],
        { delay: delayMs, duration: durationMs, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
      anim.addEventListener('finish', () => {
        introProgressRef.current = 1;
        applyCombinedFrame(1, latestP.current);
      });
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      unsubScroll?.();
      if (glState) {
        const { gl: ctx, texture, posBuffer, uvBuffer, idxBuffer, program, vs, fs } = glState;
        ctx.deleteTexture(texture);
        ctx.deleteBuffer(posBuffer);
        ctx.deleteBuffer(uvBuffer);
        ctx.deleteBuffer(idxBuffer);
        ctx.deleteProgram(program);
        ctx.deleteShader(vs);
        ctx.deleteShader(fs);
      }
    };
  }, [rig, durationMs, delayMs, prefersReducedMotion, useWebGL, scrollController]);

  const initialP = scrollController?.getProgress() ?? 0;

  return (
    <div
      ref={wrapperRef}
      data-hand={rig.id}
      data-settled={prefersReducedMotion ? 'true' : 'false'}
      className="hero-hand-layer absolute will-change-transform"
      style={{
        left: `${(bx / HERO_STAGE_WIDTH) * 100}%`,
        top: `${(by / HERO_STAGE_HEIGHT) * 100}%`,
        width: `${(bw / HERO_STAGE_WIDTH) * 100}%`,
        height: `${(bh / HERO_STAGE_HEIGHT) * 100}%`,
        transform: prefersReducedMotion
          ? `translate3d(${computeScrollPose(rig, initialP).tx}%, ${computeScrollPose(rig, initialP).ty}%, 0)`
          : `translate3d(${rig.enterOffsetX}%, ${rig.enterOffsetY}%, 0)`,
        opacity: prefersReducedMotion ? computeScrollPose(rig, initialP).opacity : 0,
      }}
    >
      {/* Keep pre-warmed WebGL canvas mounted across scroll & rest so scrolling never triggers shader/texture rebuild hitches */}
      {useWebGL && (
        <canvas
          ref={canvasRef}
          width={bw}
          height={bh}
          className="hero-bg-image w-full h-full block"
          style={{ opacity: 0 }}
          aria-hidden="true"
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- cached native image shown when hand rests at boundaries */}
      <img
        ref={imgRef}
        src={rig.src}
        alt=""
        width={bw}
        height={bh}
        decoding="async"
        className="hero-bg-image absolute inset-0 w-full h-full block"
        style={{ opacity: prefersReducedMotion || !useWebGL ? 1 : 0 }}
      />
    </div>
  );
}
