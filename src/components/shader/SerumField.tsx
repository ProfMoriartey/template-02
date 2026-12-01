"use client";

import { useEffect, useRef } from "react";
import { cssColor, follow } from "@/lib/math";
import { onThemeChange } from "@/lib/theme";
import { FRAG, VERT } from "./shaders";
import styles from "./SerumField.module.css";

/** Render scale: the field is soft, so half resolution looks the same and costs a quarter. */
const RES_SCALE = 0.5;
/** How quickly the pointer's push eases in and out, and how quickly the pointer is followed (ms). */
const PUSH_TAU = 260;
const FOLLOW_TAU = 140;

/**
 * Slowly drifting serum colours behind the call to action (WebGL2, no library).
 * Draws only while on screen. Under reduced motion it draws one still frame. Without WebGL2 the
 * CSS gradient underneath stays. Cleanup frees the buffer, vertex array and program but keeps the
 * context alive, so React's development double mount draws again straight away.
 */
export function SerumField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.useProgram(prog);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("u_res");
    const uTime = u("u_time");
    const uPointer = u("u_pointer");
    const uPush = u("u_push");
    const uCols = [u("u_c1"), u("u_c2"), u("u_c3"), u("u_c4")];
    const setColours = () => {
      uCols.forEach((loc, i) => {
        const [r, g, b] = cssColor(`--serum-${i + 1}`);
        gl.uniform3f(loc, r / 255, g / 255, b / 255);
      });
    };
    setColours();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = el.parentElement!;
    // Pointer in the shader's space: centre of the panel is 0, one unit is the panel's height
    const pointer = { x: 0.4, y: 0.1, tx: 0.4, ty: 0.1, push: 0, target: 0 };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.tx = (e.clientX - r.left - r.width / 2) / r.height;
      pointer.ty = (r.height / 2 - (e.clientY - r.top)) / r.height;
      pointer.target = 1;
    };
    const onLeave = () => (pointer.target = 0);
    if (!reduce) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    // A per-mount time offset so each visit starts on a different pattern
    const seed = 40 + Math.random() * 200;
    let raf = 0;
    let last = 0;
    let visible = false;

    const draw = (now: number) => {
      const w = Math.max(1, Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1) * RES_SCALE));
      const h = Math.max(1, Math.round(el.clientHeight * Math.min(2, devicePixelRatio || 1) * RES_SCALE));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        gl.viewport(0, 0, w, h);
      }
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      pointer.push += (pointer.target - pointer.push) * follow(dt, PUSH_TAU);
      const f = follow(dt, FOLLOW_TAU);
      pointer.x += (pointer.tx - pointer.x) * f;
      pointer.y += (pointer.ty - pointer.y) * f;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, seed + now / 1000);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uPush, pointer.push);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Fade the canvas in over the CSS gradient once it holds a real frame
      if (!("ready" in el.dataset)) el.dataset.ready = "";
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce) draw(0);
      else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = 0;
      if (visible) start();
      else cancelAnimationFrame(raf);
    });
    io.observe(el);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => reduce && draw(0));
    ro.observe(el);
    const offTheme = onThemeChange(() => {
      setColours();
      if (reduce || !visible) draw(0);
    });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      offTheme();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      gl.bindVertexArray(null);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      delete el.dataset.ready;
    };
  }, []);

  return (
    <div className={styles.field} aria-hidden>
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
