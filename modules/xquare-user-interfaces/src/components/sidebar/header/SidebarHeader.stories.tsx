import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SidebarHeader } from "./sidebar-header";

const meta = {
  title: "Components/Sidebar/SidebarHeader",
  component: SidebarHeader,
  parameters: {
    docs: {
      description: {
        component:
          "사이드바 맨 위의 서비스 이름(XQUARE)과 설명(DSM 배포 플랫폼)입니다. 받는 props가 없는 고정 영역입니다.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("XQUARE")).toBeInTheDocument();
    await expect(canvas.getByText("DSM 배포 플랫폼")).toBeInTheDocument();
  },
};
