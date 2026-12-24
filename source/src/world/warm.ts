/* Before a place can be drawn for the first time, the graphics chip has to learn its programs, and the whole page stands still while it learns: up to a quarter of a second for one place.
   So every program is drawn once, into a picture of four pixels, while the visitor still looks at the first screen: one at a time, and only while nothing moves. The browser remembers what it has learned.
   A part has to say what the real picture does with it (which numbers it takes, what it paints into): the browser translates a program anew for every such way of using it. */
import { idle } from "./work";

type Kind = "float" | "short" | "int8" | "byte";
/** how many numbers a corner gets, of which kind, whether they become 0 to 1 ("part") or stay whole ("whole"), and whether every copy has its own */
export type Take = [count: number, kind: Kind, as?: "part" | "whole" | "", copy?: boolean];
export type Part = { v: string; f: string; takes?: Take[]; /** what it paints into. Nothing said: the canvas itself */ into?: { colour: ("RGBA8" | "RGBA32UI" | "R32UI" | "RG8")[]; depth?: boolean }; shape?: "TRIANGLE_STRIP" | "POINTS"; /** its light is added to what is there */ add?: boolean };

const SIDE = 4;
export class Warm {
  private gl: WebGL2RenderingContext | null;
  constructor(canvas: HTMLCanvasElement) { canvas.width = canvas.height = SIDE; this.gl = canvas.getContext("webgl2", { antialias: false, alpha: true, depth: false, powerPreference: "low-power" }); }
  /** learns one place. It ends early when the place is already on the page */
  async learn(parts: Part[], known: () => boolean) {
    const gl = this.gl; if (!gl) return; const side = gl.getExtension("KHR_parallel_shader_compile"), stop = () => known() || gl.isContextLost();
    /* translated beside the page, all of one place together */
    const made = parts.map((part) => { const p = gl.createProgram()!; for (const [t, x] of [[gl.VERTEX_SHADER, part.v], [gl.FRAGMENT_SHADER, part.f]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, x); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); } gl.linkProgram(p); return p; });
    for (const [i, p] of made.entries()) {
      while (side && !stop() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 24));
      await idle(stop); if (stop()) return; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) continue;
      this.draw(gl, p, parts[i]); const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!; gl.flush();
      while (!stop() && gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 24)); gl.deleteSync(done); gl.deleteProgram(p);
    }
  }
  private draw(gl: WebGL2RenderingContext, p: WebGLProgram, { takes = [], into, shape, add }: Part) {
    const vao = gl.createVertexArray(), numbers = gl.createBuffer(), made: WebGLTexture[] = []; let frame: WebGLFramebuffer | null = null; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, numbers); gl.bufferData(gl.ARRAY_BUFFER, 256, gl.STATIC_DRAW);
    const kind = { float: gl.FLOAT, short: gl.UNSIGNED_SHORT, int8: gl.BYTE, byte: gl.UNSIGNED_BYTE }; takes.forEach(([n, k, as, copy], i) => { gl.enableVertexAttribArray(i); if (as === "whole") gl.vertexAttribIPointer(i, n, kind[k], 16, 0); else gl.vertexAttribPointer(i, n, kind[k], as === "part", 16, 0); gl.vertexAttribDivisor(i, copy ? 1 : 0); });
    if (into) { frame = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); const paper = (format: number, at: number) => { const t = gl.createTexture()!; made.push(t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, SIDE, SIDE); gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0); }; into.colour.forEach((c, i) => paper(gl[c], gl.COLOR_ATTACHMENT0 + i)); if (into.depth) paper(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); gl.drawBuffers(into.colour.length ? into.colour.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.viewport(0, 0, SIDE, SIDE); if (into?.depth) gl.enable(gl.DEPTH_TEST); if (add) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.useProgram(p);
    /* pictures of different kinds may not lie on the same shelf, even when there are none */ const flat: number[] = [gl.SAMPLER_2D, gl.UNSIGNED_INT_SAMPLER_2D, gl.SAMPLER_3D]; for (let i = 0, unit = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(p, i)!; if (flat.includes(u.type)) gl.uniform1i(gl.getUniformLocation(p, u.name), unit++); }
    const n = shape === "TRIANGLE_STRIP" ? 4 : 3, way = gl[shape ?? "TRIANGLES"];
    if (takes.some((t) => t[3])) gl.drawArraysInstanced(way, 0, n, 1); else gl.drawArrays(way, 0, n);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(frame); made.forEach((t) => gl.deleteTexture(t)); gl.bindVertexArray(null); gl.deleteVertexArray(vao); gl.deleteBuffer(numbers);
  }
  end() { const gl = this.gl; this.gl = null; setTimeout(() => gl?.getExtension("WEBGL_lose_context")?.loseContext(), 600); }
}
