import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios, { AxiosError } from 'axios';
import { addTokenRefresh } from './tokenRefresh.js';

/** A fake server that accepts only `validToken`, and a browser that starts with `token`. */
const setup = ({ token = 'old', onRefresh = () => [200, 'new'], accepts = () => true } = {}) => {
  const state = { token, validToken: 'new', ended: 0, calls: [] };
  const api = axios.create();
  api.defaults.adapter = async (config) => {
    state.calls.push(config.url);
    await new Promise((resolve) => setTimeout(resolve, 5));
    let status = 401;
    let data = {};
    if (config.url === '/auth/refresh-token') {
      const [code, accessToken] = onRefresh();
      if (code === 0) throw new AxiosError('Network Error', 'ERR_NETWORK', config);
      status = code;
      data = { data: { accessToken } };
    } else if (config.headers.Authorization === `Bearer ${state.validToken}`) {
      status = 200;
    }
    const response = { status, data, headers: {}, config };
    if (status >= 400) throw new AxiosError('failed', 'ERR', config, null, response);
    return response;
  };
  addTokenRefresh(api, {
    getToken: () => state.token,
    acceptToken: (next) => { if (!accepts(next)) return false; state.token = next; return true; },
    onSessionEnded: () => { state.ended += 1; state.token = null; },
  });
  state.refreshes = () => state.calls.filter((url) => url === '/auth/refresh-token').length;
  return { api, state };
};

test('requests that fail together share one refresh and all succeed', async () => {
  const { api, state } = setup();
  const results = await Promise.all(['/a', '/b', '/c'].map((url) => api.get(url)));
  assert.deepEqual(results.map((r) => r.status), [200, 200, 200]);
  assert.equal(state.refreshes(), 1);
  assert.equal(state.token, 'new');
});

test('a refused refresh ends the login', async () => {
  const { api, state } = setup({ onRefresh: () => [401] });
  await assert.rejects(api.get('/a'));
  assert.equal(state.ended, 1);
});

test('a sleeping server or lost connection does not log the user out', async () => {
  for (const code of [0, 429, 503]) {
    const { api, state } = setup({ onRefresh: () => [code] });
    await assert.rejects(api.get('/a'));
    assert.equal(state.ended, 0, `after ${code}`);
    assert.equal(state.token, 'old');
  }
});

test('a wrong password sends one request', async () => {
  const { api, state } = setup();
  await assert.rejects(api.post('/auth/login'));
  assert.deepEqual(state.calls, ['/auth/login']);
});

test('a visitor without a login is not sent to the login page', async () => {
  const { api, state } = setup({ token: null });
  await assert.rejects(api.get('/public'));
  assert.deepEqual(state.calls, ['/public']);
  assert.equal(state.ended, 0);
});

test("another account's token is not used", async () => {
  const { api, state } = setup({ accepts: () => false });
  await assert.rejects(api.get('/a'));
  assert.equal(state.ended, 1);
});
