'use client';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

export type CameraHandle = { video: HTMLVideoElement | null; ready: boolean };

const Camera = forwardRef<CameraHandle, { onReady?: () => void }>(function Camera({ onReady }, ref) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useImperativeHandle(ref, () => ({ video: videoRef.current, ready }), [ready]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
        const v = videoRef.current!;
        v.srcObject = stream;
        await v.play();
        setReady(true);
        onReady?.();
      } catch {
        setError('Tidak dapat membuka kamera. Benarkan akses kamera untuk laman ini dalam tetapan pelayar.');
      }
    })();
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [onReady]);

  return (
    <>
      <div className="cam">
        <video ref={videoRef} playsInline muted />
        <div className="oval" />
      </div>
      {error && <div className="msg err">{error}</div>}
    </>
  );
});
export default Camera;
