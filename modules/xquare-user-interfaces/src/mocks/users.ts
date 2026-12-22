import type { UserDetail } from "@xquare/utils";

/** 스토리에서 쓰는 가상의 사용자 목록입니다. (실제 데이터 아님) */
export const MOCK_USERS: UserDetail[] = [
  {
    id: 1,
    username: "minjun",
    role: "user",
    studentNumber: 2101,
    name: "김민준",
    email: "minjun@example.com",
  },
  {
    id: 2,
    username: "seoyeon",
    role: "user",
    studentNumber: 2205,
    name: "이서연",
    email: "seoyeon@example.com",
  },
  {
    id: 3,
    username: "doyun",
    role: "user",
    studentNumber: 2312,
    name: "박도윤",
    email: "doyun@example.com",
  },
  {
    id: 4,
    username: "haeun",
    role: "user",
    studentNumber: 2118,
    name: "최하은",
    email: "haeun@example.com",
  },
];

/** `getUserDetail` 목 구현: 목록에 없는 ID는 실패로 처리합니다. */
export const findMockUser = async (userId: number): Promise<UserDetail> => {
  const user = MOCK_USERS.find((candidate) => candidate.id === userId);
  if (!user) throw new Error(`유저를 찾을 수 없습니다. (id: ${userId})`);
  return user;
};
