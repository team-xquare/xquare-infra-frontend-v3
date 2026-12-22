import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import SummaryContents from "./summary";
import { MOCK_APPLICATION } from "../../mocks/application";
import { mockSelectedTeam } from "../../mocks/selectedTeam";

const meta = {
  title: "Components/Deployment/SummaryContents",
  component: SummaryContents,
  parameters: {
    docs: {
      description: {
        component:
          "배포 상세 페이지의 **Summary** 탭입니다. 애플리케이션 이름·상태·티어·저장소·Owner와 Grafana 대시보드 링크를 보여줍니다. 애플리케이션 정보(`appDetail`)는 부모가 조회해서 넘기고, 대시보드 주소는 선택된 팀 이름(`getSelectedTeam`)으로 만듭니다.\n\n아래 로그 영역과 Last Deploy·Last Build는 아직 실제 데이터가 아닌 고정 값입니다.",
      },
    },
  },
  argTypes: {
    appDetail: { control: "object", description: "애플리케이션 상세 정보" },
    loading: { control: "boolean" },
    error: { control: false },
  },
  args: {
    appDetail: MOCK_APPLICATION,
    loading: false,
    error: null,
  },
  beforeEach: () => {
    mockSelectedTeam({ id: 1, name: "xquare", type: "club" });
  },
  // LoadingOverlay(position: fixed)가 문서 페이지를 덮지 않도록 미리보기 영역 안에만 그립니다.
  decorators: [
    (Story) => (
      <div style={{ transform: "translateZ(0)", width: 1100, minHeight: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SummaryContents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("xquare-backend")).toBeInTheDocument();
    await expect(
      canvas.getByText("Status: running | Tier: standard"),
    ).toBeInTheDocument();
    await expect(
      canvas.getByText("team-xquare/xquare-backend"),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Grafana 대시보드 바로가기" }),
    ).toHaveAttribute(
      "href",
      "https://xquare-observability-dashboard.dsmhs.kr/",
    );
  },
};

/**
 * 선택된 팀이 없을 때입니다. 현재는 팀 이름 없이 대시보드 주소를 만들어
 * `https://-observability-dashboard.dsmhs.kr/`로 연결됩니다.
 */
export const NoTeamSelected: Story = {
  beforeEach: () => {
    mockSelectedTeam(null);
  },
};

export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const Failed: Story = {
  args: {
    appDetail: undefined,
    error: new Error("애플리케이션 조회 실패 (HTTP 500)"),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("애플리케이션 조회 실패 (HTTP 500)"),
    ).toBeInTheDocument();
  },
};
