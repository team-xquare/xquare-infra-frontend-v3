import type { Meta, StoryObj } from "@storybook/react-vite";

import { SummaryItem } from "./summaryitem";

const meta = {
  title: "Components/Summary/SummaryItem",
  component: SummaryItem,
  parameters: {
    docs: {
      description: {
        component:
          "배포 요약 목록의 한 줄입니다. 긴 문구는 말줄임(…)으로 자릅니다.",
      },
    },
  },
  argTypes: {
    SummaryValue: { control: "text", description: "표시할 문구" },
  },
  args: {
    SummaryValue: "애플리케이션 #101 - success (a1b2c3d)",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SummaryItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
  args: {
    SummaryValue:
      "애플리케이션 #101 - deploying (f0e1d2c) · 빌드 단계에서 이미지 업로드를 기다리는 중입니다.",
  },
};
