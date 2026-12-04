'use client';
// Face detection/recognition in the browser with face-api (TensorFlow.js).
type FaceApi = typeof import('@vladmandic/face-api');
let api: Promise<FaceApi> | null = null;

export function loadFaceApi(): Promise<FaceApi> {
  if (!api) {
    api = (async () => {
      const faceapi = await import('@vladmandic/face-api');
      await (faceapi.tf as unknown as { ready: () => Promise<void> }).ready();
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ]);
      return faceapi;
    })();
    api.catch(() => { api = null; });
  }
  return api;
}

export type Capture = { descriptor: number[]; photo: string };

/** Detects exactly one face in the video and returns its descriptor and a small JPEG. */
export async function captureFace(video: HTMLVideoElement): Promise<Capture | { error: string }> {
  const faceapi = await loadFaceApi();
  const opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 });
  const faces = await faceapi.detectAllFaces(video, opts).withFaceLandmarks().withFaceDescriptors();
  if (faces.length === 0) return { error: 'Wajah tidak dikesan. Pandang kamera dengan cahaya yang cukup.' };
  if (faces.length > 1) return { error: 'Lebih daripada satu wajah dikesan. Pastikan hanya anda dalam kamera.' };
  const f = faces[0];
  if (f.detection.box.width < video.videoWidth * 0.2) return { error: 'Dekatkan wajah anda ke kamera.' };
  return { descriptor: Array.from(f.descriptor), photo: snapshot(video) };
}

function snapshot(video: HTMLVideoElement) {
  const w = 240, h = Math.round((video.videoHeight / video.videoWidth) * w) || 320;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.translate(w, 0); ctx.scale(-1, 1); // mirror like the preview
  ctx.drawImage(video, 0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.6);
}
