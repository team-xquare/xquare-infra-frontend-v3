import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Title } from "./title";

const meta = {
  title: "Components/Title/Title",
  component: Title,
  parameters: {
    docs: {
      description: {
        component:
          "페이지 상단 제목입니다. `title`은 `<h1>`(29px, SemiBold), `subTitle`은 `<h2>`(18px, Regular)로 렌더링됩니다. 애드온 생성, 배포 상세 페이지에서 사용합니다. 조금 작은 크기가 필요하면 `Subtitle`을 사용합니다.",
      },
    },
  },
  argTypes: {
    title: { control: "text", description: "페이지 제목 (`<h1>`)" },
    subTitle: {
      control: "text",
      description: "제목 아래 설명 (`<h2>`). 비우면 렌더링하지 않습니다.",
    },
  },
  args: {
    title: "Addon 생성",
    subTitle: "Create a new addon for XQUARE",
  },
} satisfies Meta<typeof Title>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Addon 생성" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", {
        level: 2,
        name: "Create a new addon for XQUARE",
      }),
    ).toBeVisible();
  },
};

/** `subTitle`이 없으면 제목만 표시합니다. */
export const TitleOnly: Story = {
  args: {
    subTitle: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { level: 2 })).toBeNull();
  },
};

/** 배포 상세 페이지처럼 서비스 이름과 설명을 넣는 예시입니다. */
export const ServiceDetail: Story = {
  args: {
    title: "xquare-backend",
    subTitle: "XQUARE 인프라 API 서버",
  },
};
