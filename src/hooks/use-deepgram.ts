"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Live speech-to-text with Deepgram.
 *
 * - Gets a 30-second token from /api/stt-token (the API key stays on the server).
 * - Streams microphone audio to Deepgram over a WebSocket.
 * - Calls onText with the finished words so far plus the words still being heard,
 *   so the input box updates while you talk.
 * - Exposes an AnalyserNode so the UI can draw the voice level.
 */
type Options = { onText: (finalText: string, interim: string) => void; onError?: (message: string) => void };

export function useDeepgram({ onText, onError }: Options) {
  const [state, setState] = useState<"idle" | "connecting" | "listening">("idle");
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const cb = useRef({ onText, onError });
  useEffect(() => {
    cb.current = { onText, onError };
  });

  const stop = useCallback(() => {
    cleanup.current();
    cleanup.current = () => {};
    setAnalyser(null);
    setState("idle");
  }, []);

  const start = useCallback(async () => {
    if (state !== "idle") return;
    setState("connecting");
    let stream: MediaStream | null = null;
    let socket: WebSocket | null = null;
    let recorder: MediaRecorder | null = null;
    let audioCtx: AudioContext | null = null;
    let keepAlive: ReturnType<typeof setInterval> | undefined;

    cleanup.current = () => {
      clearInterval(keepAlive);
      try {
        if (recorder && recorder.state !== "inactive") recorder.stop();
      } catch {}
      try {
        if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "CloseStream" }));
        socket?.close();
      } catch {}
      stream?.getTracks().forEach((t) => t.stop());
      audioCtx?.close().catch(() => {});
    };

    const fail = (msg: string) => {
      cb.current.onError?.(msg);
      stop();
    };

    try {
      const [tokenRes, media] = await Promise.all([
        fetch("/api/stt-token", { method: "POST" }),
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }),
      ]);
      stream = media;
      const data = await tokenRes.json().catch(() => ({}));
      if (!tokenRes.ok || !data.token) return fail(data.error ?? "Voice input is not available right now.");

      audioCtx = new AudioContext();
      const node = audioCtx.createAnalyser();
      node.fftSize = 256;
      node.smoothingTimeConstant = 0.6;
      audioCtx.createMediaStreamSource(stream).connect(node);
      setAnalyser(node);

      // Start recording straight away so the first words aren't lost while connecting.
      const pending: Blob[] = [];
      const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      recorder.ondataavailable = (ev) => {
        if (ev.data.size === 0) return;
        if (socket?.readyState === WebSocket.OPEN) socket.send(ev.data);
        else pending.push(ev.data);
      };
      recorder.start(250);

      const params = new URLSearchParams({
        model: "nova-3",
        language: "en",
        smart_format: "true",
        punctuate: "true",
        interim_results: "true",
        endpointing: "300",
      });
      socket = new WebSocket(`wss://api.deepgram.com/v1/listen?${params}`, ["bearer", data.token]);

      let finalText = "";
      socket.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type !== "Results") return;
        const words: string = msg.channel?.alternatives?.[0]?.transcript ?? "";
        if (msg.is_final) {
          if (words) finalText = finalText ? `${finalText} ${words}` : words;
          cb.current.onText(finalText, "");
        } else {
          cb.current.onText(finalText, words);
        }
      };
      socket.onerror = () => fail("Lost the connection to voice input.");
      socket.onclose = () => stop();
      socket.onopen = () => {
        // Send whatever was recorded while connecting, then stream live.
        for (const chunk of pending.splice(0)) socket!.send(chunk);
        keepAlive = setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "KeepAlive" }));
        }, 8000);
        setState("listening");
      };
    } catch (err) {
      const denied = err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "SecurityError");
      fail(denied ? "Microphone access was blocked. Allow it in your browser to use voice." : "Couldn't start voice input.");
    }
  }, [state, stop]);

  useEffect(() => () => cleanup.current(), []);

  return { state, analyser, start, stop };
}
