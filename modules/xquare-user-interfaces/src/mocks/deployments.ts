import type { DeploymentListResponse } from "@xquare/utils";

/** 스토리에서 쓰는 가상의 애플리케이션별 배포 목록입니다. (실제 데이터 아님) */
export const MOCK_DEPLOYMENT_DATA: Record<number, DeploymentListResponse> = {
  101: {
    deployments: [
      {
        applicationId: 101,
        commitHash: "a1b2c3d4e5f6",
        startedAt: "2026-12-11T09:00:00Z",
        finishedAt: "2026-12-11T09:03:00Z",
        status: "success",
      },
    ],
  },
  102: {
    deployments: [
      {
        applicationId: 102,
        commitHash: "f0e1d2c3b4a5",
        startedAt: "2026-12-11T10:00:00Z",
        finishedAt: "",
        status: "deploying",
      },
    ],
  },
  103: {
    deployments: [
      {
        applicationId: 103,
        commitHash: "9a8b7c6d5e4f",
        startedAt: "2026-12-10T15:00:00Z",
        finishedAt: "2026-12-10T15:02:00Z",
        status: "failed",
      },
    ],
  },
  104: {
    deployments: [
      {
        applicationId: 104,
        commitHash: "1234567abcde",
        startedAt: "2026-12-09T08:00:00Z",
        finishedAt: "2026-12-09T08:04:00Z",
        status: "success",
      },
    ],
  },
  105: {
    deployments: [
      {
        applicationId: 105,
        commitHash: "abcdef123456",
        startedAt: "2026-12-08T13:00:00Z",
        finishedAt: "2026-12-08T13:05:00Z",
        status: "success",
      },
    ],
  },
};
