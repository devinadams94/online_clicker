// Space Age Recovery System
// This module provides recovery mechanisms for space age data that may be lost due to state sync issues

interface SpaceAgeBackup {
  spaceAgeUnlocked: boolean;
  probes: number;
  universeExplored: number;
  wireHarvesters: number;
  oreHarvesters: number;
  factories: number;
  aerogradePaperclips: number;
  spaceOre: number;
  spaceWire: number;
  spaceStats: any;
  unlockedSpaceUpgrades: string[];
  timestamp: number;
}

const BACKUP_KEY = 'spaceAgeBackup';
const BACKUP_INTERVAL = 60000; // 1 minute

export class SpaceAgeRecovery {
  private static lastBackupTime = 0;

  // Create a backup of space age data
  static createBackup(state: any): void {
    const now = Date.now();
    
    // Only create backup if space age is unlocked and enough time has passed
    if (!state.spaceAgeUnlocked || (now - this.lastBackupTime) < BACKUP_INTERVAL) {
      return;
    }

    const backup: SpaceAgeBackup = {
      spaceAgeUnlocked: state.spaceAgeUnlocked,
      probes: state.probes || 0,
      universeExplored: state.universeExplored || 0,
      wireHarvesters: state.wireHarvesters || 0,
      oreHarvesters: state.oreHarvesters || 0,
      factories: state.factories || 0,
      aerogradePaperclips: state.aerogradePaperclips || 0,
      spaceOre: state.spaceOre || 0,
      spaceWire: state.spaceWire || 0,
      spaceStats: state.spaceStats || {},
      unlockedSpaceUpgrades: state.unlockedSpaceUpgrades || [],
      timestamp: now
    };

    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
      this.lastBackupTime = now;
      console.log('[SpaceAgeRecovery] Backup created:', backup);
    } catch (err) {
      console.error('[SpaceAgeRecovery] Failed to create backup:', err);
    }
  }

  // Check if recovery is needed
  static needsRecovery(currentState: any): boolean {
    // If space age is already unlocked, no recovery needed
    if (currentState.spaceAgeUnlocked) {
      return false;
    }

    // Check if we have a backup
    const backup = this.getBackup();
    if (!backup) {
      return false;
    }

    // If backup shows space age was unlocked but current state doesn't, recovery is needed
    return backup.spaceAgeUnlocked === true;
  }

  // Get the backup data
  static getBackup(): SpaceAgeBackup | null {
    try {
      const backupStr = localStorage.getItem(BACKUP_KEY);
      if (!backupStr) {
        return null;
      }

      const backup = JSON.parse(backupStr) as SpaceAgeBackup;
      
      // Check if backup is recent (within 24 hours)
      const ageHours = (Date.now() - backup.timestamp) / (1000 * 60 * 60);
      if (ageHours > 24) {
        console.log('[SpaceAgeRecovery] Backup is too old, ignoring');
        return null;
      }

      return backup;
    } catch (err) {
      console.error('[SpaceAgeRecovery] Failed to get backup:', err);
      return null;
    }
  }

  // Recover space age data from backup
  static recover(setState: (state: any) => void): boolean {
    const backup = this.getBackup();
    if (!backup || !backup.spaceAgeUnlocked) {
      return false;
    }

    console.log('[SpaceAgeRecovery] Recovering space age data from backup:', backup);

    // Recover the data
    setState({
      spaceAgeUnlocked: true,
      probes: backup.probes,
      universeExplored: backup.universeExplored,
      wireHarvesters: backup.wireHarvesters,
      oreHarvesters: backup.oreHarvesters,
      factories: backup.factories,
      aerogradePaperclips: backup.aerogradePaperclips,
      spaceOre: backup.spaceOre,
      spaceWire: backup.spaceWire,
      spaceStats: backup.spaceStats,
      unlockedSpaceUpgrades: backup.unlockedSpaceUpgrades
    });

    // Clear the backup after recovery
    this.clearBackup();
    return true;
  }

  // Clear the backup
  static clearBackup(): void {
    try {
      localStorage.removeItem(BACKUP_KEY);
    } catch (err) {
      console.error('[SpaceAgeRecovery] Failed to clear backup:', err);
    }
  }
}