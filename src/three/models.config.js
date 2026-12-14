// ─────────────────────────────────────────────────────────────
//  OPTIONAL: use real downloaded 3D models instead of the built-in ones.
//
//  1. Put the .glb file in /public/models/
//  2. Set `url` below (e.g. '/models/retro-pc.glb')
//  3. Tweak position / rotation / scale until it sits on the desk.
//  4. For the computer, also move SCREEN and DRIVE in layout.js so the
//     glowing screen and the disc slot line up with your model.
//
//  Leave url: null to keep the built-in model.
// ─────────────────────────────────────────────────────────────
export const MODELS = {
  computer: {
    url: null, // '/models/retro-pc.glb'
    position: [0, 0, -0.3],
    rotation: [0, 0, 0],
    scale: 1,
    // names of meshes in your GLB that are the screen glass, hidden so our animated screen shows
    hideMeshes: [],
  },
  lamp: { url: null, position: [-1.95, 0, -0.55], rotation: [0, 0.5, 0], scale: 1 },
  keyboard: { url: null, position: [0, 0.03, 1.05], rotation: [0, 0, 0], scale: 1 },
}
