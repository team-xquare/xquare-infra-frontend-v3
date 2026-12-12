import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Summary } from "./summary";
import { CurrentPath } from "../../mocks/CurrentPath";
import { MOCK_DEPLOYMENT_DATA } from "../../mocks/deployments";

const meta = {
  title: "Components/Summary/Summary",
  component: Summary,
  parameters: {
    docs: {
      description: {
        component:
          "애플리케이션별 최신 배포 상태 요약입니다. `deploymentData`(애플리케이션 ID → 배포 목록)에서 각 애플리케이션의 첫 번째 배포를 `애플리케이션 #ID - 상태 (커밋 7자리)` 형식으로 보여줍니다. 데이터는 부모가 조회해서 넘깁니다.\n\n- `page={1}`: 홈 화면용. 최대 4개와 `전체보기 →` (너비 45%)\n- `page={2}`: 최대 3개와 `전체보기 →`\n- `page={3}`: 전체 목록\n\n불러오는 중(`deploymentLoading`)에는 `LoadingOverlay`를, 데이터가 없으면 `배포 정보가 없습니다.`를 표시합니다.",
      },
    },
  },
  argTypes: {
    page: {
      control: "inline-radio",
      options: [1, 2, 3],
      description: "1: 홈(4개) · 2: 3개 · 3: 전체",
    },
    deploymentData: {
      control: "object",
      description: "애플리케이션 ID별 배포 목록 (`DeploymentListResponse`)",
    },
    deploymentLoading: { control: "boolean" },
  },
  args: {
    page: 1,
    deploymentData: MOCK_DEPLOYMENT_DATA,
    deploymentLoading: false,
  },
  // LoadingOverlay(position: fixed)가 문서 페이지를 덮지 않도록 미리보기 영역 안에만 그립니다.
  decorators: [
    (Story) => (
      <div style={{ transform: "translateZ(0)", width: 960, minHeight: 280 }}>
        <Story />
        <CurrentPath />
      </div>
    ),
  ],
} satisfies Meta<typeof Summary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 홈 화면에서는 최대 4개까지 보여줍니다. */
export const Home: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByText("애플리케이션 #101 - success (a1b2c3d)"),
    ).toBeInTheDocument();
    await expect(
      canvas.getByText("애플리케이션 #103 - failed (9a8b7c6)"),
    ).toBeInTheDocument();
    await expect(canvas.getAllByText(/^애플리케이션 #/)).toHaveLength(4);

    await userEvent.click(canvas.getByText("전체보기 →"));
    await expect(canvas.getByTestId("current-path")).toHaveTextContent(
      "/summary",
    );
  },
};

export const FullList: Story = {
  args: {
    page: 3,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/^애플리케이션 #/)).toHaveLength(5);
    await expect(canvas.queryByText("전체보기 →")).not.toBeInTheDocument();
  },
};

export const Empty: Story = {
  args: {
    deploymentData: null,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("배포 정보가 없습니다.")).toBeInTheDocument();
  },
};

/** 불러오는 동안에는 목록을 비우고 오버레이를 표시합니다. */
export const Loading: Story = {
  args: {
    deploymentData: null,
    deploymentLoading: true,
  },
};
