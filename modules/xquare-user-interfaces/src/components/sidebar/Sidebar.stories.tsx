import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Sidebar } from "./sidebar";
import { MOCK_TEAMS } from "../../mocks/teams";
import { mockSelectedTeam } from "../../mocks/selectedTeam";

// 사용자 앱 레이아웃(layout.tsx)과 같은 메뉴 구성입니다.
const NAV_ITEMS = [
  { id: "home", label: "HOME", path: "/" },
  { id: "notice", label: "NOTICE", path: "/notice" },
  { id: "deployment", label: "DEPLOYMENT", path: "/deployment" },
  { id: "addons", label: "ADDONS", path: "/addons" },
  { id: "summary", label: "SUMMARY", path: "/summary" },
  { id: "team", label: "TEAM", path: "/team" },
];

const meta = {
  title: "Components/Sidebar/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "사용자 앱 왼쪽에 고정되는 사이드바입니다. 헤더(`SidebarHeader`), 검색(`SidebarSearch`), 메뉴(`SidebarItem`), 팀 선택 영역(`SidebarFooter`)으로 구성됩니다.\n\n- 현재 URL이 메뉴의 `path`와 같거나 그 하위 경로면 해당 메뉴가 활성화됩니다. 일치하는 메뉴가 없으면 첫 메뉴가 활성화됩니다.\n- 메뉴를 누르면 `onNavItemClick(id)`를 호출하며, 실제 이동은 부모가 처리합니다.\n- 스토리별 현재 경로는 `parameters.router.initialEntries`로 지정합니다.\n\n`position: fixed`, `height: 100vh`이므로 문서 페이지에서는 스토리마다 별도 프레임에 표시합니다.",
      },
      story: { inline: false, iframeHeight: 640 },
    },
  },
  argTypes: {
    navItems: { control: "object" },
    userName: { control: "text", description: "하단에 표시할 사용자 이름" },
    projectName: {
      control: "text",
      description: "선택된 팀이 없을 때 쓰는 기본 프로젝트 이름",
    },
    searchPlaceholder: { control: "text" },
    teams: { control: "object", description: "팀 선택 모달에 보여줄 팀 목록" },
    teamsLoading: { control: "boolean" },
    teamsError: { control: false },
    userRole: { table: { disable: true } },
    onTeamUpdated: { table: { disable: true } },
  },
  args: {
    navItems: NAV_ITEMS,
    userName: "김민준",
    projectName: "",
    searchPlaceholder: "검색어를 입력하세요",
    teams: MOCK_TEAMS,
    teamsLoading: false,
    teamsError: null,
    onNavItemClick: fn(),
    onSearch: fn(),
    onTeamCreated: fn(),
  },
  beforeEach: () => {
    mockSelectedTeam(null);
  },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 홈(`/`)에 있을 때입니다. 메뉴를 누르면 `onNavItemClick`이 호출됩니다. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "HOME" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.click(canvas.getByRole("button", { name: "NOTICE" }));
    await expect(args.onNavItemClick).toHaveBeenCalledWith("notice");
  },
};

/** 하위 경로(`/deployment/...`)에서도 상위 메뉴가 활성화됩니다. */
export const DeploymentPage: Story = {
  parameters: {
    router: { initialEntries: ["/deployment/xquare-backend"] },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "DEPLOYMENT" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      canvas.getByRole("button", { name: "HOME" }),
    ).not.toHaveAttribute("aria-current");
  },
};

/** 저장된 팀이 있으면 하단에 팀 이름이 표시됩니다. */
export const TeamSelected: Story = {
  beforeEach: () => {
    mockSelectedTeam({ id: 1, name: "xquare", type: "club" });
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("xquare")).toBeInTheDocument();
  },
};
