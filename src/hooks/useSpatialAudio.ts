import { useRef, useEffect, useCallback } from 'react';

export const useSpatialAudio = (audioUrl: string = 'https://actions.google.com/sounds/v1/foley/whoosh_fast.ogg') => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    
    const initAudio = async () => {
      try {
        const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioContext();
        
        let arrayBuffer: ArrayBuffer | null = null;
        try {
          const response = await fetch(audioUrl);
          if (response.ok) {
            arrayBuffer = await response.arrayBuffer();
          }
        } catch (fetchError) {
          console.warn("Could not fetch audio, using fallback");
        }

        if (!isMounted) return;
        
        try {
          if (arrayBuffer) {
            bufferRef.current = await audioCtxRef.current.decodeAudioData(arrayBuffer);
          } else {
            throw new Error("No audio data");
          }
        } catch (decodeError) {
          console.warn("Unable to decode audio data, using fallback buffer");
          // Fallback: create a short, quiet noise buffer
          const length = audioCtxRef.current.sampleRate * 0.5; // 0.5 seconds
          const buffer = audioCtxRef.current.createBuffer(1, length, audioCtxRef.current.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < length; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.02; // very quiet white noise
          }
          bufferRef.current = buffer;
        }
        
        pannerRef.current = audioCtxRef.current.createStereoPanner();
        pannerRef.current.connect(audioCtxRef.current.destination);
      } catch (e) {
        console.error("Failed to init spatial audio", e);
      }
    };
    
    const handleInteraction = () => {
      if (!audioCtxRef.current) {
        initAudio();
      }
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('mousedown', handleInteraction);
    };
    
    window.addEventListener('click', handleInteraction);
    window.addEventListener('mousedown', handleInteraction);
    
    return () => {
      isMounted = false;
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('mousedown', handleInteraction);
      if (audioCtxRef.current?.state !== 'closed') {
        audioCtxRef.current?.close();
      }
    };
  }, [audioUrl]);

  const startDragSound = useCallback((x: number) => {
    if (!audioCtxRef.current || !bufferRef.current || !pannerRef.current) return;
    
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    if (isPlayingRef.current && sourceRef.current) {
      sourceRef.current.stop();
    }

    const pan = (x / window.innerWidth) * 2 - 1;
    pannerRef.current.pan.value = Math.max(-1, Math.min(1, pan));

    sourceRef.current = audioCtxRef.current.createBufferSource();
    sourceRef.current.buffer = bufferRef.current;
    sourceRef.current.loop = true;
    sourceRef.current.connect(pannerRef.current);
    sourceRef.current.start(0);
    isPlayingRef.current = true;
  }, []);

  const updateDragSound = useCallback((x: number) => {
    if (!pannerRef.current || !isPlayingRef.current) return;
    const pan = (x / window.innerWidth) * 2 - 1;
    // Smooth transition could be added, but direct assignment is fine for real-time
    pannerRef.current.pan.value = Math.max(-1, Math.min(1, pan));
  }, []);

  const stopDragSound = useCallback(() => {
    if (isPlayingRef.current && sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current.disconnect();
      isPlayingRef.current = false;
    }
  }, []);

  return { startDragSound, updateDragSound, stopDragSound };
};
