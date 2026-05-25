import { useDeviceStore } from '../store/deviceStore';
import { logger } from '../utils/logger';
import type { DeviceStatus, AlertEvent, DetectionLabel } from '../types/esp32';

export const TIMEOUT_MS = 3000;
export const POLL_INTERVAL_STATUS = 500;
export const POLL_INTERVAL_DETECTION = 1000;

const fetchWithTimeout = async (url: string, timeoutMs: number = TIMEOUT_MS): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch ${url}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    clearTimeout(timer);
  }
};

const getBaseUrl = (): string => {
  const ip = useDeviceStore.getState().espIp;
  return `http://${ip}`;
};

export const fetchStatus = async (): Promise<DeviceStatus> => {
  try {
    const res = await fetchWithTimeout(`${getBaseUrl()}/status`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as DeviceStatus;
  } catch (error) {
    logger.error('fetchStatus', error);
    throw error;
  }
};

export const fetchAlerts = async (): Promise<AlertEvent | null> => {
  try {
    const res = await fetchWithTimeout(`${getBaseUrl()}/alerts`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const text = await res.text();
    if (!text) return null;
    
    const data = JSON.parse(text);
    if (!data.type) return null;
    
    return data as AlertEvent;
  } catch (error) {
    logger.error('fetchAlerts', error);
    throw error;
  }
};

export const fetchDetection = async (): Promise<DetectionLabel | null> => {
  try {
    const res = await fetchWithTimeout(`${getBaseUrl()}/detection`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const text = await res.text();
    if (!text) return null;
    
    const data = JSON.parse(text);
    if (!data.label) return null;
    
    return data as DetectionLabel;
  } catch (error) {
    logger.error('fetchDetection', error);
    throw error;
  }
};

export const testConnection = async (): Promise<boolean> => {
  try {
    const res = await fetchWithTimeout(`${getBaseUrl()}/status`, 2000);
    return res.ok;
  } catch (error) {
    logger.error('testConnection', error);
    return false;
  }
};
