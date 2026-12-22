import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Subtitle } from "./subtitle";
import { Title } from "./title";

const meta = {
  title: "Components/Title/Subtitle",
  component: Subtitle,
  parameters: {
    docs: {
      description: {
        component:
          "`Title`과 같은 구조에서 글자 크기만 작은 페이지 제목입니다. `title`은 `<h1>`(26px), `subTitle`은 `<h2>`(16px)로 렌더링됩니다. 팀 관리 페이지에서 사용합니다.",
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
    title: "팀 관리",
    subTitle: "팀 정보 수정 및 팀원 관리",
  },
} satisfies Meta<typeof Subtitle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "팀 관리" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", {
        level: 2,
        name: "팀 정보 수정 및 팀원 관리",
      }),
    ).toBeVisible();
  },
};

export const TitleOnly: Story = {
  args: {
    subTitle: undefined,
  },
};

/** `Title`(위)과 `Subtitle`(아래)의 크기 차이입니다. */
export const CompareWithTitle: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Title {...args} />
      <Subtitle {...args} />
    </div>
  ),
};
