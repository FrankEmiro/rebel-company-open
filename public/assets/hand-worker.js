// Reads the hand away from the page, so the page stays free to move. MediaPipe Hand Landmarker (Google, Apache-2.0),
// downloaded only by who turns the hand on (POST /api/hand). On the processor: on small graphics cards it takes 20 seconds to start and the page jerks.
let hand;
onmessage = async ({ data: m }) => {
  try {
    if (m.start) {
      const { FilesetResolver, HandLandmarker } = await import('/hand/vision_bundle.mjs'), f = await FilesetResolver.forVisionTasks('/hand');
      hand = await HandLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: '/hand/hand_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 1 });
      return postMessage({ ready: true });
    }
    const r = hand.detectForVideo(m.img, m.t); m.img.close(); postMessage({ p: r.landmarks[0] || null, t: m.t });
  } catch (e) { if (m.img) m.img.close(); postMessage({ error: String((e && e.message) || e) }); }
};
