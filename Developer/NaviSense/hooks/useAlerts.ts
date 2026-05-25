import { useEffect, useRef } from 'react';
import { Vibration } from 'react-native';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useDeviceStore } from '../store/deviceStore';

export const useAlerts = () => {
  const status = useDeviceStore(s => s.status);
  const vibrationEnabled = useDeviceStore(s => s.vibrationEnabled);
  const soundEnabled = useDeviceStore(s => s.soundEnabled);
  const addAlert = useDeviceStore(s => s.addAlert);

  const fallHandled = useRef<boolean>(false);
  const cliffHandled = useRef<boolean>(false);

  useEffect(() => {
    const handleFall = async () => {
      if (status?.fall_detected && !fallHandled.current) {
        fallHandled.current = true;
        addAlert({ type: 'fall', severity: 'high', sensor: 'MPU6050', timestamp: Date.now() });

        if (vibrationEnabled) {
          Vibration.vibrate([0, 300, 200, 300, 200, 300]);
        }

        if (soundEnabled) {
          try {
            const { sound } = await Audio.Sound.createAsync(
              require('../assets/sounds/alert.mp3')
            );
            await sound.playAsync();
          } catch (error) {
            // Ignore asset load errors in development
          }
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⚠️ Fall Detected',
            body: 'NaviSense detected a fall.',
          },
          trigger: null,
        });

        router.push('/sos');
      } else if (status && !status.fall_detected) {
        fallHandled.current = false;
      }
    };
    
    handleFall();
  }, [status?.fall_detected, vibrationEnabled, soundEnabled, addAlert]);

  useEffect(() => {
    const handleCliff = async () => {
      if (status?.cliff_detected && !cliffHandled.current) {
        cliffHandled.current = true;
        addAlert({ type: 'cliff', severity: 'high', sensor: 'IR', timestamp: Date.now() });

        if (vibrationEnabled) {
          Vibration.vibrate([0, 500, 100, 500]);
        }

        if (soundEnabled) {
          try {
            const { sound } = await Audio.Sound.createAsync(
              require('../assets/sounds/alert.mp3')
            );
            await sound.playAsync();
          } catch (error) {
            // Ignore asset load errors in development
          }
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⚠️ Cliff Detected',
            body: 'NaviSense detected a drop-off.',
          },
          trigger: null,
        });
      } else if (status && !status.cliff_detected) {
        cliffHandled.current = false;
      }
    };

    handleCliff();
  }, [status?.cliff_detected, vibrationEnabled, soundEnabled, addAlert]);
};
