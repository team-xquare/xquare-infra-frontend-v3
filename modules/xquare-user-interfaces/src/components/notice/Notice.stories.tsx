import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, mocked, waitFor } from "storybook/test";
import { listNotices } from "@xquare/utils";

import { Notice } from "./notice";
import { CurrentPath } from "../../mocks/CurrentPath";
import { listMockNotices } from "../../mocks/notices";

const meta = {
  title: "Components/Notice/Notice",
  component: Notice,
  parameters: {
    docs: {
      description: {
        component:
          "공지사항 목록입니다. `listNotices` API로 공지를 불러오며, `page`에 따라 모양이 달라집니다.\n\n- `page={1}`: 홈 화면용. 최근 4개와 `전체보기 →`를 보여줍니다. (너비 55%)\n- `page={2}`: 최근 15개와 `전체보기 →`를 보여줍니다. (너비 50%)\n- `page={3}`: 공지 페이지용. 15개씩 서버 페이지네이션과 제목 검색을 제공합니다. (너비 100%)\n\n불러오는 동안 `LoadingOverlay`가 표시되고, 실패하면 에러 메시지를 보여줍니다.",
      },
    },
  },
  argTypes: {
    page: {
      control: "inline-radio",
      options: [1, 2, 3],
      description: "1: 홈(4개) · 2: 15개 · 3: 전체 목록(검색·페이지네이션)",
    },
  },
  args: {
    page: 1,
  },
  beforeEach: () => {
    mocked(listNotices).mockImplementation(listMockNotices);
  },
  // LoadingOverlay(position: fixed)가 문서 페이지를 덮지 않도록 미리보기 영역 안에만 그립니다.
  decorators: [
    (Story) => (
      <div style={{ transform: "translateZ(0)", width: 960, minHeight: 320 }}>
        <Story />
        <CurrentPath />
      </div>
    ),
  ],
} satisfies Meta<typeof Notice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 홈 화면에서 쓰는 최근 공지 4개입니다. `전체보기 →`를 누르면 공지 페이지로 이동합니다. */
export const Home: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(
      await canvas.findByText("XQUARE 정기 점검 안내 (12/20 02:00 ~ 04:00)"),
    ).toBeInTheDocument();
    await expect(listNotices).toHaveBeenCalledWith({ page: 0, limit: 4 });
    await expect(canvas.getAllByText(/^2026\.11\./)).toHaveLength(4);

    await userEvent.click(canvas.getByText("전체보기 →"));
    await expect(canvas.getByTestId("current-path")).toHaveTextContent(
      "/notice",
    );
  },
};

/** 공지 페이지의 전체 목록입니다. 15개씩 불러오고 `다음`으로 다음 페이지를 요청합니다. */
export const FullList: Story = {
  args: {
    page: 3,
  },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(canvas.getAllByText(/^2026\.11\./)).toHaveLength(15),
    );
    await expect(canvas.getByRole("button", { name: "이전" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "다음" }));
    await expect(listNotices).toHaveBeenLastCalledWith({ page: 1, limit: 15 });
    await waitFor(() =>
      expect(canvas.getAllByText(/^2026\.11\./)).toHaveLength(5),
    );
    await expect(canvas.getByText("Page 2")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "다음" })).toBeDisabled();
  },
};

/** 전체 목록에서는 불러온 공지를 제목으로 검색할 수 있습니다. */
export const Search: Story = {
  args: {
    page: 3,
  },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(canvas.getAllByText(/^2026\.11\./)).toHaveLength(15),
    );
    await userEvent.type(
      canvas.getByPlaceholderText("검색어를 입력하세요"),
      "점검",
    );
    // 15개 중 제목에 "점검"이 들어간 공지만 남습니다.
    await waitFor(() =>
      expect(canvas.getAllByText(/^2026\.11\./)).toHaveLength(3),
    );
  },
};

export const Loading: Story = {
  beforeEach: () => {
    mocked(listNotices).mockReturnValue(new Promise(() => {}));
  },
};

export const Failed: Story = {
  beforeEach: () => {
    mocked(listNotices).mockRejectedValue(
      new Error("공지 목록 조회 실패 (HTTP 500)"),
    );
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText("공지 목록 조회 실패 (HTTP 500)"),
    ).toBeInTheDocument();
  },
};

/** 공지가 하나도 없으면 목록이 비어 있습니다. (별도 안내 문구 없음) */
export const Empty: Story = {
  beforeEach: () => {
    mocked(listNotices).mockResolvedValue([]);
  },
};
