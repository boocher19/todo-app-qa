import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { remote } from 'webdriverio';

export const APP_ID = 'com.example.todoapp';

const PORT = 4723;
const projectDir = path.resolve(import.meta.dirname, '..');
// Appium은 node.exe와 같은 폴더에 전역 설치되어 있다
const appiumEntry = path.join(path.dirname(process.execPath), 'node_modules', 'appium', 'index.js');

const stringsXml = readFileSync(path.join(projectDir, 'app/src/main/res/values/strings.xml'), 'utf8');

// 앱의 strings.xml에서 문구를 읽는다
export function appString(name) {
  const match = stringsXml.match(new RegExp(`<string name="${name}"[^>]*>([^<]*)</string>`));
  if (!match) throw new Error(`strings.xml에 ${name}이(가) 없습니다`);
  return match[1];
}

async function startAppium() {
  const server = spawn(
    process.execPath,
    [appiumEntry, '--address', '127.0.0.1', '--port', String(PORT), '--log', path.join(import.meta.dirname, 'appium.log')],
    { stdio: 'ignore' },
  );
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) {
      throw new Error(`Appium이 시작되지 않았습니다. ${PORT} 포트가 사용 중인지, e2e/appium.log를 확인하세요`);
    }
    const ready = await fetch(`http://127.0.0.1:${PORT}/status`).then((r) => r.ok, () => false);
    if (ready) return server;
    await sleep(500);
  }
  server.kill();
  throw new Error('Appium이 30초 안에 준비되지 않았습니다');
}

export async function startSession() {
  const server = await startAppium();
  try {
    const driver = await remote({
      hostname: '127.0.0.1',
      port: PORT,
      logLevel: 'error',
      connectionRetryTimeout: 300_000,
      connectionRetryCount: 0,
      capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:avd': 'appium_test', // 가상 폰이 꺼져 있으면 Appium이 켠다
        'appium:app': path.join(projectDir, 'app-debug.apk'),
      },
    });
    return {
      driver,
      stop: async () => {
        try {
          await driver.deleteSession();
        } finally {
          server.kill();
        }
      },
    };
  } catch (error) {
    server.kill();
    throw error;
  }
}
