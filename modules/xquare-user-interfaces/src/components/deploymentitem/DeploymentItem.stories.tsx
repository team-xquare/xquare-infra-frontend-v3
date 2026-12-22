import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DeploymentItem } from "./deploymentitem";
import { CurrentPath } from "../../mocks/CurrentPath";

const meta = {
  title: "Components/Card/DeploymentItem",
  component: DeploymentItem,
  parameters: {
    docs: {
      description: {
        component:
          "Deployment 페이지의 애플리케이션 카드입니다. 이름·저장소·설명·담당자를 보여주고, `type`이 `pod`이면 Pod 아이콘, 그 외에는 Database 아이콘을 표시합니다. 카드를 누르면 `/deployment/view/{id}`로 이동합니다. 크기는 380×160px로 고정입니다.",
      },
    },
  },
  argTypes: {
    id: { control: "text", description: "애플리케이션 ID (상세 페이지 경로)" },
    title: { control: "text" },
    domain: { control: "text", description: "저장소 또는 도메인" },
    type: {
      control: "inline-radio",
      options: ["pod", "database"],
      description: "`pod`가 아니면 Database 아이콘을 표시합니다.",
    },
    description: { control: "text" },
    charge: { control: "text", description: "인프라 담당자" },
  },
  args: {
    id: "101",
    title: "xquare-backend",
    domain: "team-xquare/xquare-backend",
    type: "pod",
    description: "Status: RUNNING | Tier: standard",
    charge: "-",
  },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <CurrentPath />
      </div>
    ),
  ],
} satisfies Meta<typeof DeploymentItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 카드를 누르면 애플리케이션 상세 페이지로 이동합니다. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByAltText("POD")).toBeInTheDocument();
    await userEvent.click(canvas.getByText("xquare-backend"));
    await expect(canvas.getByTestId("current-path")).toHaveTextContent(
      "/deployment/view/101",
    );
  },
};

export const Database: Story = {
  args: {
    id: "102",
    title: "xquare-mysql",
    domain: "team-xquare/xquare-mysql",
    type: "database",
    description: "Status: RUNNING | Tier: small",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByAltText("Database")).toBeInTheDocument();
  },
};

/** 여러 카드를 나란히 놓은 Deployment 페이지 예시입니다. */
export const Grid: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: 800 }}>
      <DeploymentItem {...args} />
      <DeploymentItem
        {...args}
        id="103"
        title="xquare-frontend"
        domain="team-xquare/xquare-frontend"
        description="Status: DEPLOYING | Tier: small"
      />
      <DeploymentItem
        {...args}
        id="104"
        title="xquare-batch"
        domain="team-xquare/xquare-batch"
        description="Status: STOPPED | Tier: small"
      />
    </div>
  ),
};
