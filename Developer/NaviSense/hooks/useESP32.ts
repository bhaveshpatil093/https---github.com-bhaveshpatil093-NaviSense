import { useEffect, useRef } from 'react';
import { useDeviceStore } from '../store/deviceStore';
import { fetchStatus, fetchAlerts, fetchDetection, POLL_INTERVAL_STATUS } from '../services/esp32';
import { logger } from '../utils/logger';

export const useESP32 = () => {
  const setStatus = useDeviceStore(s => s.setStatus);
  const addAlert = useDeviceStore(s => s.addAlert);
  const addDetection = useDeviceStore(s => s.addDetection);
  const setConnecting = useDeviceStore(s => s.setConnecting);
  const espIp = useDeviceStore(s => s.espIp);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const poll = async () => {
    try {
      const results = await Promise.allSettled([
        fetchStatus(),
        fetchAlerts(),
        fetchDetection(),
      ]);

      const [statusResult, alertResult, detectionResult] = results;

      if (statusResult.status === 'fulfilled') {
        setStatus(statusResult.value);
      } else {
        setStatus(null);
      }

      if (alertResult.status === 'fulfilled' && alertResult.value !== null) {
        addAlert(alertResult.value);
      }

      if (detectionResult.status === 'fulfilled' && detectionResult.value !== null) {
        addDetection(detectionResult.value);
      }

    } catch (error) {
      setStatus(null);
      logger.error('useESP32.poll', error);
    }
  };

  useEffect(() => {
    const runInitialConnection = async () => {
      setConnecting(true);
      await poll();
      setConnecting(false);
    };
    runInitialConnection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    poll();

    timerRef.current = setInterval(poll, POLL_INTERVAL_STATUS);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [espIp]);
};
