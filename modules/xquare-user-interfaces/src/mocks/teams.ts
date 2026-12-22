import type { Team } from "@xquare/utils";

/** 스토리에서 쓰는 가상의 팀 목록입니다. (실제 데이터 아님) */
export const MOCK_TEAMS: Team[] = [
  {
    id: 1,
    name: "xquare",
    type: "club",
    members: [
      { userId: 1, role: "admin" },
      { userId: 2, role: "member" },
      { userId: 3, role: "member" },
    ],
  },
  {
    id: 2,
    name: "hackathon",
    type: "team",
    members: [
      { userId: 2, role: "admin" },
      { userId: 4, role: "member" },
    ],
  },
  {
    id: 3,
    name: "portfolio",
    type: "individual",
    members: [{ userId: 1, role: "admin" }],
  },
];
