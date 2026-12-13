import { afterEach, describe, expect, test } from 'vitest';
import { fallBackToStill, getDemoTier, measuredMbps, resetDemoTierForTests, subscribeDemoTier, tierFromConnection, tierFromSpeed } from '../docs/src/lib/demo-media';

describe('demo media tier', () => {
  afterEach(() => resetDemoTierForTests());

  test('the connection picks the 60 fps loop, or the still when slow, saving data or offline', () => {
    expect(tierFromConnection({ effectiveType: '4g', downlink: 10 })).toBe('loop');
    expect(tierFromConnection({ effectiveType: '4g', downlink: 3 })).toBe('loop');
    expect(tierFromConnection({})).toBe('loop');
    expect(tierFromConnection({ effectiveType: '4g', downlink: 1.4 })).toBe('loop'); // Chrome's first guess; page speed decides
    expect(tierFromConnection({ effectiveType: '3g' })).toBe('still');
    expect(tierFromConnection({ saveData: true })).toBe('still');
    expect(tierFromConnection({ online: false })).toBe('still');
  });

  test('page speed is bytes over busy network time; below 2 Mbps keeps the stills', () => {
    const e = (responseStart: number, responseEnd: number, encodedBodySize: number, transferSize = encodedBodySize + 300) => ({ responseStart, responseEnd, encodedBodySize, transferSize });
    expect(measuredMbps([e(0, 800, 500000), e(100, 700, 500000), e(2000, 2200, 250000)])).toBe(10);
    expect(measuredMbps([e(0, 100, 20000)])).toBeNull();
    expect(tierFromSpeed(4.5)).toBe('loop');
    expect(tierFromSpeed(1)).toBe('still');
  });

  test('falling back to stills is shared and happens once', () => {
    resetDemoTierForTests('loop');
    let heard = 0;
    subscribeDemoTier(() => { heard += 1; });
    fallBackToStill();
    fallBackToStill();
    expect(getDemoTier()).toBe('still');
    expect(heard).toBe(1);
  });
});
