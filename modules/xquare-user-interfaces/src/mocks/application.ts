import { spyOn } from "storybook/test";
import type { ApplicationDetail, EnvironmentVariable } from "@xquare/utils";

/** 스토리에서 쓰는 가상의 애플리케이션 상세 정보입니다. (실제 데이터 아님) */
export const MOCK_APPLICATION: ApplicationDetail = {
  id: 101,
  teamId: 1,
  name: "xquare-backend",
  status: "running",
  configuration: {
    tier: "standard",
    github: {
      owner: "team-xquare",
      repo: "xquare-backend",
      branch: "main",
      installationId: "12345678",
      hash: "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678",
      triggerPaths: ["src/**"],
    },
    build: {
      type: "gradle",
      version: "21",
      buildCommand: "./gradlew build",
      outputPath: "build/libs/app.jar",
    },
    endpoints: [
      { port: 8080, routes: ["/api", "/health"] },
      { port: 9090, routes: ["/metrics"] },
    ],
  },
};

/** 스토리에서 쓰는 가상의 환경 변수입니다. (실제 값 아님) */
export const MOCK_ENVIRONMENT_VARIABLES: EnvironmentVariable[] = [
  { name: "DB_URL", value: "jdbc:mysql://db.example.com:3306/xquare" },
  { name: "JWT_SECRET", value: "example-jwt-secret" },
];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/**
 * DeploymentContents가 직접 호출하는 GitHub API(`api.github.com`)를 가로채
 * 가상의 저장소·브랜치·커밋 정보를 돌려줍니다. 다른 요청은 원래 `fetch`로 보냅니다.
 * 스토리의 `beforeEach`에서 호출하고, 반환값(정리 함수)을 그대로 return 합니다.
 */
export const mockGithubApi = ({ failBranches = false } = {}) => {
  const originalFetch = globalThis.fetch.bind(globalThis);
  const spy = spyOn(globalThis, "fetch").mockImplementation(
    async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (!url.startsWith("https://api.github.com/")) {
        return originalFetch(input, init);
      }
      if (url.includes("/branches")) {
        return failBranches
          ? json({ message: "Not Found" }, 404)
          : json([{ name: "main" }, { name: "develop" }, { name: "release" }]);
      }
      if (url.includes("/commits/")) {
        const branch = url.split("/commits/")[1];
        return json({ sha: `${branch}0123456789abcdef0123456789abcdef` });
      }
      return json({ default_branch: "main" });
    },
  );
  return () => spy.mockRestore();
};
