import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import LogContents from "./log";
import { mockSelectedTeam } from "../../mocks/selectedTeam";

const meta = {
  title: "Components/Deployment/LogContents",
  component: LogContents,
  parameters: {
    docs: {
      description: {
        component:
          "배포 상세 페이지의 **Log** 탭입니다. 로그 기능은 준비 중이라, 선택된 팀(`getSelectedTeam`)의 Grafana 대시보드 링크와 예시 로그(고정 값)를 보여줍니다. 선택된 팀이 없으면 링크 대신 안내 문구를 표시합니다.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 1100 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LogContents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithTeam: Story = {
  beforeEach: () => {
    mockSelectedTeam({ id: 1, name: "xquare", type: "club" });
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Grafana 대시보드 바로가기" }),
    ).toHaveAttribute(
      "href",
      "https://xquare-observability-dashboard.dsmhs.kr/",
    );
  },
};

export const NoTeamSelected: Story = {
  beforeEach: () => {
    mockSelectedTeam(null);
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("팀을 선택한 후 Grafana 대시보드를 확인할 수 있습니다"),
    ).toBeInTheDocument();
  },
};
