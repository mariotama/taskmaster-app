import { check } from 'k6';
import exec from 'k6/execution';
import http, { type RefinedResponse } from 'k6/http';

const API = `${__ENV.API_URL ?? 'http://localhost:3000'}/api/v1`;
const USERS = 20;

export const options = {
  scenarios: {
    // An API that has just started is slow for a few seconds, while it opens
    // its database connections and Node.js optimizes the code. These requests
    // don't count towards the response time limits.
    warm_up: {
      executor: 'ramping-arrival-rate',
      startRate: 1,
      timeUnit: '1s',
      stages: [{ target: 50, duration: '15s' }],
      preAllocatedVUs: 50,
      maxVUs: 200,
      gracefulStop: '5s',
    },
    daily_use: {
      // Starts 50 iterations a second even if the API slows down, as real
      // users would. With a fixed number of users, a slow API gets less load.
      executor: 'constant-arrival-rate',
      rate: 50,
      timeUnit: '1s',
      duration: '30s',
      startTime: '20s',
      preAllocatedVUs: 50,
      maxVUs: 200,
    },
  },
  // k6 exits with an error, and CI fails, when any of these is not met
  thresholds: {
    // AC-PERF-01
    'http_req_duration{scenario:daily_use,kind:read}': ['p(95)<100'],
    // AC-PERF-02
    'http_req_duration{scenario:daily_use,kind:write}': ['p(95)<200'],
    // AC-PERF-03
    checks: ['rate>0.99'],
    'dropped_iterations{scenario:daily_use}': ['count==0'],
  },
};

/** Registers the users once. Their passwords are hashed here, not under load. */
export function setup(): string[] {
  return Array.from({ length: USERS }, (_, n) => {
    const id = `load-${Date.now()}-${n}`;
    const response = http.post(
      `${API}/auth/register`,
      JSON.stringify({
        email: `${id}@example.com`,
        username: id,
        password: 'load-test-password',
      }),
      { headers: { 'Content-Type': 'application/json' } },
    );
    if (response.status !== 201) {
      exec.test.abort(`Could not register a user: ${response.status}`);
    }
    return response.json('data.token') as string;
  });
}

const succeeded = (response: RefinedResponse<'text'>, name: string) =>
  check(response, { [name]: ({ status }) => status === 200 || status === 201 });

/** One person opens their tasks, adds one, completes it and checks their coins. */
export default function (tokens: string[]) {
  const token = tokens[exec.scenario.iterationInTest % tokens.length];
  const params = (kind: 'read' | 'write', name: string) => ({
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    // Without a name, k6 would report each task's URL separately
    tags: { kind, name },
  });

  const list = http.get(`${API}/tasks`, params('read', 'GET /tasks'));
  succeeded(list, 'lists the tasks');

  const created = http.post(
    `${API}/tasks`,
    JSON.stringify({
      title: 'Load test',
      type: 'mission',
      xpReward: 1,
      coinReward: 1,
    }),
    params('write', 'POST /tasks'),
  );
  if (!succeeded(created, 'creates a task')) return;

  const completed = http.post(
    `${API}/tasks/${created.json('data.id')}/complete`,
    null,
    params('write', 'POST /tasks/:id/complete'),
  );
  succeeded(completed, 'completes the task');

  const wallet = http.get(`${API}/wallet`, params('read', 'GET /wallet'));
  succeeded(wallet, 'shows the wallet');

  const stats = http.get(
    `${API}/tasks/stats/summary`,
    params('read', 'GET /tasks/stats/summary'),
  );
  succeeded(stats, 'shows the statistics');
}
