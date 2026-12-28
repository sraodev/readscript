"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseCountdownOptions {
  enabled: boolean;
  onComplete: () => void;
}

export function useCountdown({ enabled, onComplete }: UseCountdownOptions) {
  const [value, setValue] = useState<number | null>(enabled ? 3 : null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!enabled) {
      onCompleteRef.current();
      return;
    }
    const t2 = setTimeout(() => setValue(2), 1000);
    const t1 = setTimeout(() => setValue(1), 2000);
    const t0 = setTimeout(() => {
      setValue(null);
      onCompleteRef.current();
      timersRef.current = [];
    }, 3000);
    timersRef.current = [t2, t1, t0];
    return () => {
      clearTimeout(t2);
      clearTimeout(t1);
      clearTimeout(t0);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = useCallback(() => {
    if (value === null) return;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setValue(null);
    onCompleteRef.current();
  }, [value]);

  const isActive = value !== null;

  return { value, isActive, skip };
}
