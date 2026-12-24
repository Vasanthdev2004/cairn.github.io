/* Two pictures that follow each other on the page meet at a straight edge. The upper one runs out into the colour the lower one begins with, so that no edge is seen. */
import { HOURS } from "../world/hours";
export const SEAM = { /** foot of the first screen, top of the trail */ trail: HOURS.moon.sky[2] };
/** GLSL: the last rows of the window turn into uMelt.rgb by uMelt.w (0 to 1). For `glsl.over`; declare uMelt in `glsl.top` */
export const MELT = `if(uMelt.w>0.){ float k=smoothstep(uRes.y-uRes.y*.40,uRes.y-6.,g.y+7.*vn(vec2(a.x*.03,2.))); col=mix(col,uMelt.rgb,steps(k*uMelt.w,16.,d,.9)); }`;
