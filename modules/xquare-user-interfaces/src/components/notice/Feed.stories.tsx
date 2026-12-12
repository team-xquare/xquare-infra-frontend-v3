import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Feed } from "./feed";

const meta = {
  title: "Components/Notice/Feed",
  component: Feed,
  parameters: {
    docs: {
      description: {
        component:
          "XQUARE 소식 피드 목록입니다. **현재는 API 없이 컴포넌트 안에 고정된 예시 데이터(9개)를 보여주며, 검색창도 목록을 걸러내지 않습니다.** `page`가 1이면 4개, 2이면 7개, 3이면 전체와 검색창을 표시합니다.",
      },
    },
  },
  argTypes: {
    page: {
      control: "inline-radio",
      options: [1, 2, 3],
      description: "1: 4개 · 2: 7개 · 3: 전체(검색창 표시)",
    },
  },
  args: {
    page: 1,
  },
  decorators: [
    (Story) => (
      <div style={{ width: 960 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Feed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/50일간 서비스/)).toHaveLength(4);
    await expect(canvas.getByText("전체보기 →")).toBeInTheDocument();
  },
};

export const FullList: Story = {
  args: {
    page: 3,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/50일간 서비스/)).toHaveLength(9);
    await expect(
      canvas.getByPlaceholderText("검색어를 입력하세요"),
    ).toBeInTheDocument();
  },
};
