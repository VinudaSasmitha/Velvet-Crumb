import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Tests run on the production build, under a sub-folder like GitHub Pages uses.
const base = '/velvet-and-crumb/';
const localChromium = '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL: `http://localhost:4322${base}`,
    launchOptions: {
      ...(existsSync(localChromium) && { executablePath: localChromium }),
      // Lets 3D run on machines without a graphics card.
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4322 --ignore-lock',
    url: `http://localhost:4322${base}`,
    env: { BASE_PATH: base },
    reuseExistingServer: false,
  },
});
