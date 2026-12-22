import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { NoticeItem } from "./noticeitem";
import { CurrentPath } from "../../../mocks/CurrentPath";

const meta = {
  title: "Components/Notice/NoticeItem",
  component: NoticeItem,
  parameters: {
    docs: {
      description: {
        component:
          "공지·피드 목록의 한 줄입니다. 제목을 누르면 `/{type}/view/{id}`로 이동합니다. 제목이 길면 말줄임(…)으로 자릅니다.",
      },
    },
  },
  argTypes: {
    type: {
      control: "inline-radio",
      options: ["notice", "feed"],
      description: "이동할 상세 페이지 종류",
    },
    id: { control: "text" },
    NoticeValue: { control: "text", description: "제목" },
    date: { control: "text", description: "작성일 (표시용 문자열)" },
  },
  args: {
    type: "notice",
    id: 20,
    NoticeValue: "XQUARE 정기 점검 안내 (12/20 02:00 ~ 04:00)",
    date: "2026.11.20",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 720 }}>
        <Story />
        <CurrentPath />
      </div>
    ),
  ],
} satisfies Meta<typeof NoticeItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 제목을 누르면 공지 상세 페이지로 이동합니다. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByText("XQUARE 정기 점검 안내 (12/20 02:00 ~ 04:00)"),
    );
    await expect(canvas.getByTestId("current-path")).toHaveTextContent(
      "/notice/view/20",
    );
  },
};

export const LongTitle: Story = {
  args: {
    NoticeValue:
      "서버 점검으로 인한 배포 지연 안내 - 점검 시간 동안에는 새 배포와 애드온 생성이 일시적으로 제한되며, 기존 서비스는 정상적으로 동작합니다.",
  },
};

/** `type="feed"`면 피드 상세 페이지로 이동합니다. */
export const FeedType: Story = {
  args: {
    type: "feed",
    id: 3,
    NoticeValue: "XQUARE INFRASTRUCTURE를 이용하여 50일간 서비스 되었습니다.",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText(/50일간 서비스/));
    await expect(canvas.getByTestId("current-path")).toHaveTextContent(
      "/feed/view/3",
    );
  },
};
