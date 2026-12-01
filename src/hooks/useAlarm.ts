import { useEffect, useRef, useState, useCallback } from 'react';
import { alarmEngine } from '../alarm';
import { SystemStatus, formatVoiceMessage } from '../analytical';

interface UseAlarmOptions {
  status: SystemStatus;
  deflectionMm: number;
  factorOfSafety: number;
}

export function useAlarm({ status, deflectionMm, factorOfSafety }: UseAlarmOptions) {
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const prevStatusRef = useRef<SystemStatus>(status);
  const lastSpokenAtRef = useRef<number>(0);
  const hasInteractedRef = useRef<boolean>(false);

  // Unlock Web Audio on first user gesture anywhere in the window
  useEffect(() => {
    const handleGesture = () => {
      hasInteractedRef.current = true;
      alarmEngine.unlockAudio();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  // Manage alternating bell loop while CRITICAL and unmuted
  useEffect(() => {
    if (status === 'CRITICAL' && !isMuted && hasInteractedRef.current) {
      alarmEngine.startBell();
    } else {
      alarmEngine.stopBell();
    }
  }, [status, isMuted]);

  // Manage SpeechSynthesis ONLY on state transition with 4s debounce
  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    if (prevStatus === status) return;

    prevStatusRef.current = status;

    if (isMuted) return;

    const now = Date.now();
    if (now - lastSpokenAtRef.current < 4000) {
      return;
    }

    lastSpokenAtRef.current = now;
    const message = formatVoiceMessage(status, deflectionMm, factorOfSafety);
    alarmEngine.speak(message);
  }, [status, deflectionMm, factorOfSafety, isMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      alarmEngine.stopAll();
    };
  }, []);

  const toggleMute = useCallback(() => {
    hasInteractedRef.current = true;
    alarmEngine.unlockAudio();
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        alarmEngine.stopAll();
      } else if (status === 'CRITICAL') {
        alarmEngine.startBell();
      }
      return next;
    });
  }, [status]);

  return {
    isMuted,
    toggleMute,
  };
}
