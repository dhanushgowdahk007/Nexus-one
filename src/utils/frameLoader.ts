import { TOTAL_FRAMES, getFrameSrc } from '../data/hardwareData';

export interface FrameCacheProgress {
  loaded: number;
  failed: number;
  total: number;
  priorityReady: boolean;
  complete: boolean;
}

export class FrameSequenceCache {
  private images = new Map<number, HTMLImageElement>();
  private failedFrames = new Set<number>();
  private started = false;
  private listeners = new Set<(progress: FrameCacheProgress) => void>();
  private priorityFrames = [1, 15, 38, 66, 95, 101, 130, 168, 188];
  private priorityDone = false;

  public subscribe(listener: (progress: FrameCacheProgress) => void): () => void {
    this.listeners.add(listener);
    listener(this.getProgress());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getProgress(): FrameCacheProgress {
    const loaded = this.images.size;
    const failed = this.failedFrames.size;
    return {
      loaded,
      failed,
      total: TOTAL_FRAMES,
      priorityReady: this.priorityDone,
      complete: loaded + failed >= TOTAL_FRAMES,
    };
  }

  private emit(): void {
    const progress = this.getProgress();
    for (const listener of this.listeners) {
      listener(progress);
    }
  }

  public getImage(frameNumber: number): HTMLImageElement | null {
    const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameNumber)));
    const exact = this.images.get(clamped);
    if (exact && exact.complete && exact.naturalWidth > 0) {
      return exact;
    }

    // Fallback to nearest cached valid frame for uninterrupted scrubbing
    let bestDist = Infinity;
    let nearest: HTMLImageElement | null = null;
    for (const [key, img] of this.images.entries()) {
      if (img.complete && img.naturalWidth > 0) {
        const dist = Math.abs(key - clamped);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = img;
        }
      }
    }
    return nearest;
  }

  private loadSingle(frameNumber: number): Promise<void> {
    if (this.images.has(frameNumber) || this.failedFrames.has(frameNumber)) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameSrc(frameNumber);

      img.onload = () => {
        if (img.naturalWidth > 0) {
          this.images.set(frameNumber, img);
        } else {
          this.failedFrames.add(frameNumber);
        }
        this.emit();
        resolve();
      };

      img.onerror = () => {
        this.failedFrames.add(frameNumber);
        this.emit();
        resolve();
      };
    });
  }

  public async preloadAll(): Promise<void> {
    if (this.started) return;
    this.started = true;

    // Step 1: Load priority keyframes across all 6 scenes first
    await Promise.all(this.priorityFrames.map((f) => this.loadSingle(f)));
    this.priorityDone = true;
    this.emit();

    // Step 2: Load remaining frames in controlled concurrent batches
    const remaining: number[] = [];
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      if (!this.images.has(i) && !this.failedFrames.has(i)) {
        remaining.push(i);
      }
    }

    const batchSize = 12;
    for (let i = 0; i < remaining.length; i += batchSize) {
      const batch = remaining.slice(i, i + batchSize);
      await Promise.all(batch.map((f) => this.loadSingle(f)));
    }
  }
}

export const frameSequenceCache = new FrameSequenceCache();
