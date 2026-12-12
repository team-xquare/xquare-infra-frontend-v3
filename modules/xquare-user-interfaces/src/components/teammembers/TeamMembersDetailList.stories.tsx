import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, mocked } from "storybook/test";
import { getUserDetail } from "@xquare/utils";

import { TeamMembersDetailList } from "./TeamMembersDetailList";
import { findMockUser } from "../../mocks/users";

const MEMBERS = [
  { userId: 1, role: "admin" },
  { userId: 2, role: "member" },
  { userId: 3, role: "member" },
];

const meta = {
  title: "Components/Team/TeamMembersDetailList",
  component: TeamMembersDetailList,
  parameters: {
    docs: {
      description: {
        component:
          "팀 관리 페이지의 팀원 목록입니다. `members`의 각 `userId`로 `getUserDetail` API를 호출해 이름·아이디·학번·이메일(마스킹)을 보여줍니다. 상세 조회에 실패한 팀원은 `유저 ID: n`으로 표시합니다.\n\n현재 사용자가 관리자(`isCurrentUserAdmin`)이고 `onDeleteMember`와 `currentUserId`가 있으면, 본인을 제외한 팀원 옆에 제거 버튼이 나타납니다. 불러오는 중에는 `LoadingOverlay`가 화면을 덮습니다.",
      },
    },
  },
  argTypes: {
    members: {
      control: "object",
      description: "팀원 목록 (`userId`, `role`: admin | member)",
    },
    loading: { control: "boolean", description: "팀 정보 조회 중 여부" },
    error: { control: false, description: "팀 정보 조회 에러 (`Error`)" },
    isCurrentUserAdmin: { control: "boolean" },
    currentUserId: { control: "number" },
    deleting: { control: "boolean", description: "팀원 제거 요청 중 여부" },
  },
  args: {
    members: MEMBERS,
    loading: false,
    error: null,
  },
  beforeEach: () => {
    mocked(getUserDetail).mockImplementation(findMockUser);
  },
  // LoadingOverlay(position: fixed)가 문서 페이지를 덮지 않도록 미리보기 영역 안에만 그립니다.
  decorators: [
    (Story) => (
      <div style={{ transform: "translateZ(0)", width: 640, minHeight: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TeamMembersDetailList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("김민준 (minjun)")).toBeVisible();
    await expect(
      canvas.getByText("*******@example.com · 학번 2205"),
    ).toBeVisible();
    await expect(canvas.getByText("관리자")).toBeVisible();
    await expect(canvas.getAllByText("멤버")).toHaveLength(2);
    await expect(
      canvas.queryByRole("button", { name: "멤버 제거" }),
    ).not.toBeInTheDocument();
  },
};

/** 관리자는 본인을 제외한 팀원을 제거할 수 있습니다. */
export const AdminView: Story = {
  args: {
    isCurrentUserAdmin: true,
    currentUserId: 1,
    onDeleteMember: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const removeButtons = await canvas.findAllByRole("button", {
      name: "멤버 제거",
    });
    await expect(removeButtons).toHaveLength(2);

    await userEvent.click(removeButtons[0]);
    await expect(args.onDeleteMember).toHaveBeenCalledWith(2);
  },
};

/** 제거 요청 중에는 제거 버튼이 비활성화됩니다. */
export const Deleting: Story = {
  args: {
    isCurrentUserAdmin: true,
    currentUserId: 1,
    onDeleteMember: fn(),
    deleting: true,
  },
  play: async ({ canvas }) => {
    for (const button of await canvas.findAllByRole("button", {
      name: "멤버 제거",
    })) {
      await expect(button).toBeDisabled();
    }
  },
};

/** 상세 정보를 불러오지 못한 팀원은 유저 ID로 표시합니다. */
export const UnknownMember: Story = {
  args: {
    members: [...MEMBERS, { userId: 99, role: "member" }],
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("유저 ID: 99")).toBeVisible();
  },
};

export const Empty: Story = {
  args: {
    members: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("팀원이 없습니다.")).toBeVisible();
  },
};

/** 팀 정보나 팀원 상세 정보를 불러오는 동안 오버레이가 표시됩니다. */
export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const LoadError: Story = {
  args: {
    error: new Error("팀 정보를 불러오지 못했습니다."),
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText("팀 정보를 불러오지 못했습니다."),
    ).toBeVisible();
  },
};
