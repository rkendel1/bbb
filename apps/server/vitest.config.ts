import {
  defineWorkspaceTestConfig,
  findIsolationRequiringTests,
} from "../../vitest.shared.js";

const isolationTests = findIsolationRequiringTests(__dirname, ["src", "test"]);

export default defineWorkspaceTestConfig({
  test: {
    silent: "passed-only",
    // The suite mixes fast unit tests with real git clone / npm install /
    // esbuild build fixtures (plugin install, bb-app artifact builds); under
    // full-parallel sandbox load those fixtures can blow past vitest's
    // default 5s budget even though nothing is hung. Sibling packages that
    // shell out for similar work (plugin-registry, host-daemon, app) already
    // raise this for the same reason.
    testTimeout: 20_000,
    env: {
      BB_DATA_DIR: "/tmp/bb-server-test",
      BB_SERVER_PORT: "49161",
      BB_HOST_DAEMON_PORT: "49162",
    },
    projects: [
      {
        extends: true,
        test: {
          name: "@bb/server",
          include: ["src/**/*.test.ts", "test/**/*.test.ts"],
          exclude: ["dist/**", "node_modules/**", ...isolationTests],
          isolate: false,
        },
      },
      {
        extends: true,
        test: {
          name: "@bb/server:isolated",
          include: isolationTests,
        },
      },
    ],
  },
});
