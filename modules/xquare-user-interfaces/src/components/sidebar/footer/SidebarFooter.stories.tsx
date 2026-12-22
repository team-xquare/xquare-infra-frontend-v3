import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { getSelectedTeam } from "@xquare/utils";

import { SidebarFooter } from "./sidebar-footer";
import { MOCK_TEAMS } from "../../../mocks/teams";
import { mockSelectedTeam } from "../../../mocks/selectedTeam";

const meta = {
  title: "Components/Sidebar/SidebarFooter",
  component: SidebarFooter,
  parameters: {
    docs: {
      description: {
        component:
          "사이드바 하단의 사용자 이름과 팀 선택 영역입니다. 저장된 팀(`getSelectedTeam`)이 있으면 팀 이름을, 없으면 `팀 선택`을 표시합니다. 이 영역을 누르면 `TeamModal`이 열리고, 팀을 고르면 저장한 뒤 표시를 바꿉니다.\n\n문서 페이지에서는 모달이 페이지를 덮지 않도록 스토리마다 별도 프레임에 표시합니다.",
      },
      story: { inline: false, iframeHeight: 560 },
    },
  },
  argTypes: {
    name: { control: "text", description: "사용자 이름" },
    project: {
      control: "text",
      description: "저장된 팀이 없을 때의 기본 프로젝트 이름",
    },
    teams: { control: "object" },
    teamsLoading: { control: "boolean" },
    teamsError: { control: false },
  },
  args: {
    name: "김민준",
    project: "",
    teams: MOCK_TEAMS,
    teamsLoading: false,
    teamsError: null,
    onTeamCreated: fn(),
  },
  beforeEach: () => {
    mockSelectedTeam(null);
  },
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 저장된 팀이 없을 때입니다. `팀 선택`을 눌러 팀을 고르면 팀 이름이 표시됩니다. */
export const NoTeamSelected: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("팀 선택"));
    // TeamModal은 document.body에 포털로 렌더링됩니다.
    await userEvent.click(await screen.findByText("hackathon"));

    await waitFor(() =>
      expect(canvas.getByText("hackathon")).toBeInTheDocument(),
    );
    await expect(getSelectedTeam()).toEqual({
      id: 2,
      name: "hackathon",
      type: "team",
    });
    await expect(screen.queryByText("팀 선택")).not.toBeInTheDocument();
  },
};

export const TeamSelected: Story = {
  beforeEach: () => {
    mockSelectedTeam({ id: 1, name: "xquare", type: "club" });
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("xquare")).toBeInTheDocument();
  },
};
