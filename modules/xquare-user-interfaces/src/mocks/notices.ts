import type { ListNoticesParams, NoticeSummary } from "@xquare/utils";

const TITLES = [
  "XQUARE 정기 점검 안내 (12/20 02:00 ~ 04:00)",
  "애드온 스토리지 증설 기능 추가",
  "GitHub App 연동 방식 변경 안내",
  "배포 로그 조회 속도 개선",
  "환경 변수 일괄 수정 기능 추가",
  "신규 가입 시 이메일 인증 절차 변경",
  "Node.js 22 빌드 지원",
  "팀 관리 페이지 개편",
  "도메인 연결 오류 수정",
  "서버 점검으로 인한 배포 지연 안내",
];

/** 스토리에서 쓰는 가상의 공지 20개입니다. 최신 공지가 먼저 옵니다. (실제 데이터 아님) */
export const MOCK_NOTICES: NoticeSummary[] = Array.from(
  { length: 20 },
  (_, index) => {
    const day = String(20 - index).padStart(2, "0");
    const createdAt = `2026-11-${day}T09:00:00Z`;
    return {
      id: 20 - index,
      title: TITLES[index % TITLES.length],
      author: "xquare",
      createdAt,
      updatedAt: createdAt,
    };
  },
);

/** `listNotices` 목 구현: 서버처럼 page(0부터)·limit 단위로 잘라서 돌려줍니다. */
export const listMockNotices = async ({
  page = 0,
  limit = 10,
}: ListNoticesParams = {}): Promise<NoticeSummary[]> =>
  MOCK_NOTICES.slice(page * limit, page * limit + limit);
