import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { APP_ID, appString, startSession } from './session.js';

let driver;
let stop;

// 앱 요소를 ID로 찾는다. 예: byId('login_button')
const byId = (id) => driver.$(`id:${APP_ID}:id/${id}`);

// 같은 ID를 가진 요소를 모두 찾는다 (할 일이 여러 개일 때)
const allById = (id) => driver.$$(`id:${APP_ID}:id/${id}`);

// 화면에 보이는 할 일 제목을 순서대로 읽는다
const todoTitles = () => allById('todo_checkbox').map((todo) => todo.getText());

async function login(username, password) {
  if (username) await byId('username').setValue(username);
  if (password) await byId('password').setValue(password);
  await byId('login_button').click();
}

async function loginAsTestUser() {
  await login(appString('test_username'), appString('test_password'));
  await byId('welcome_text').waitForDisplayed();
}

async function addTodo(title) {
  if (title) await byId('todo_input').setValue(title);
  await byId('add_button').click();
}

// 로그인 오류 메시지가 예상한 문구인지 확인한다
async function expectLoginError(stringName) {
  await byId('error_message').waitForDisplayed();
  assert.equal(await byId('error_message').getText(), appString(stringName));
}

before(async () => {
  ({ driver, stop } = await startSession());
});

after(async () => {
  await stop?.();
});

// 테스트마다 앱을 새로 켜서 항상 로그인 화면에서 시작한다
beforeEach(async () => {
  await driver.terminateApp(APP_ID);
  await driver.activateApp(APP_ID);
  await byId('login_button').waitForDisplayed();
});

// ---------- 로그인 ----------

test('TC-01 올바른 계정으로 로그인', async () => {
  await loginAsTestUser();
  assert.equal(
    await byId('welcome_text').getText(),
    appString('welcome').replace('%1$s', appString('test_username')),
  );
  assert.equal(await byId('empty_text').isDisplayed(), true);
});

test('TC-02 아무것도 입력하지 않고 로그인', async () => {
  await login('', '');
  await expectLoginError('error_empty');
});

test('TC-03 비밀번호를 비우고 로그인', async () => {
  await login(appString('test_username'), '');
  await expectLoginError('error_empty');
});

test('TC-04 아이디를 비우고 로그인', async () => {
  await login('', appString('test_password'));
  await expectLoginError('error_empty');
});

test('TC-05 틀린 비밀번호로 로그인', async () => {
  await login(appString('test_username'), 'wrong');
  await expectLoginError('error_invalid');
});

test('TC-06 없는 아이디로 로그인', async () => {
  await login('nobody', appString('test_password'));
  await expectLoginError('error_invalid');
});

// ---------- 할 일 ----------

test('TC-07 할 일 추가', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  assert.deepEqual(await todoTitles(), ['우유 사기']);
  assert.equal(await byId('empty_text').isExisting(), false);
  // 입력칸이 비면 안내 문구가 다시 보인다
  assert.equal(await byId('todo_input').getText(), appString('new_todo'));
});

test('TC-08 빈칸으로 추가', async () => {
  await loginAsTestUser();
  await addTodo('');
  assert.deepEqual(await todoTitles(), []);
  assert.equal(await byId('empty_text').isDisplayed(), true);
});

test('TC-09 띄어쓰기만 입력하고 추가', async () => {
  await loginAsTestUser();
  await addTodo('   ');
  assert.deepEqual(await todoTitles(), []);
  assert.equal(await byId('empty_text').isDisplayed(), true);
});

test('TC-10 할 일 여러 개 추가', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await addTodo('빵 사기');
  await addTodo('청소하기');
  assert.deepEqual(await todoTitles(), ['우유 사기', '빵 사기', '청소하기']);
});

test('TC-11 완료 체크', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await byId('todo_checkbox').click();
  assert.equal(await byId('todo_checkbox').getAttribute('checked'), 'true');
});

test('TC-12 완료 체크 해제', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await byId('todo_checkbox').click();
  await byId('todo_checkbox').click();
  assert.equal(await byId('todo_checkbox').getAttribute('checked'), 'false');
});

test('TC-13 여러 할 일 중 하나만 삭제', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await addTodo('빵 사기');
  await allById('delete_button')[0].click();
  assert.deepEqual(await todoTitles(), ['빵 사기']);
});

test('TC-14 마지막 할 일 삭제', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await byId('delete_button').click();
  await byId('empty_text').waitForDisplayed();
  assert.deepEqual(await todoTitles(), []);
});

test('TC-15 화면을 가로로 돌려도 할 일 유지', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
  try {
    await driver.setOrientation('LANDSCAPE');
    await byId('todo_checkbox').waitForDisplayed();
    assert.deepEqual(await todoTitles(), ['우유 사기']);
  } finally {
    await driver.setOrientation('PORTRAIT');
  }
});

// ---------- 로그아웃 ----------

test('TC-16 로그아웃', async () => {
  await loginAsTestUser();
  await byId('logout_button').click();
  await byId('login_button').waitForDisplayed();
});

test('TC-17 로그아웃 후 다시 로그인하면 빈 목록', async () => {
  await loginAsTestUser();
  await addTodo('우유 사기');
  await byId('logout_button').click();
  await byId('login_button').waitForDisplayed();
  await loginAsTestUser();
  assert.deepEqual(await todoTitles(), []);
  assert.equal(await byId('empty_text').isDisplayed(), true);
});
