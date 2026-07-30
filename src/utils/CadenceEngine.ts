import { Pedometer } from 'expo-sensors';

/**
 * Cadence Engine
 * Uses the device's pedometer to track real-time Steps Per Minute (SPM).
 * This acts as the core for the "Run Mode" Tempo Matching feature.
 */
export class CadenceEngine {
  private static stepCount = 0;
  private static startTime = 0;
  private static subscription: any = null;

  static async startTracking(onCadenceUpdate: (spm: number) => void) {
    try {
      const isAvailable = await Pedometer.isAvailableAsync();
      if (!isAvailable) {
        console.warn("Pedometer not available on this device.");
        return false;
      }

      this.stepCount = 0;
      this.startTime = Date.now();

      this.subscription = Pedometer.watchStepCount(result => {
        this.stepCount = result.steps;
        const elapsedMinutes = (Date.now() - this.startTime) / 60000;
        
        // Only calculate SPM after at least 10 seconds of walking to avoid jitter
        if (elapsedMinutes > (10 / 60)) {
          const spm = Math.round(this.stepCount / elapsedMinutes);
          onCadenceUpdate(spm);
        }
      });
      
      return true;
    } catch (e) {
      console.error("Failed to start CadenceEngine", e);
      return false;
    }
  }

  static stopTracking() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
  }
}
