import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, mocked, screen, waitFor } from "storybook/test";
import { createTeam, saveSelectedTeam } from "@xquare/utils";

import { TeamModal } from "./teammodal";
import { MOCK_TEAMS } from "../../mocks/teams";

const meta = {
  title: "Components/Team/TeamModal",
  component: TeamModal,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "팀을 고르거나 새로 만드는 모달입니다. 선택한 팀이 없을 때 레이아웃에서 자동으로 열리고, 사이드바 하단에서도 열 수 있습니다. `document.body`에 포털로 렌더링됩니다.\n\n- **팀 선택** 탭: 팀을 누르면 `saveSelectedTeam`으로 저장한 뒤 `onSelectTeam` → `onClose` 순서로 호출합니다.\n- **팀 생성** 탭: 이름(알파벳 소문자 3~45자)과 유형을 받아 `createTeam` API를 호출하고, 성공하면 `onTeamCreated`를 호출한 뒤 팀 선택 탭으로 돌아갑니다.\n- 바깥 배경 클릭과 닫기·취소 버튼은 `onClose`를 호출합니다.\n\n문서 페이지에서는 스토리마다 별도 프레임에 표시합니다.",
      },
      story: { inline: false, iframeHeight: 560 },
    },
  },
  argTypes: {
    teams: { control: "object", description: "선택할 수 있는 팀 목록" },
    loading: { control: "boolean" },
    error: { control: false, description: "팀 목록 조회 에러" },
  },
  args: {
    teams: MOCK_TEAMS,
    loading: false,
    error: null,
    onSelectTeam: fn(),
    onClose: fn(),
    onTeamCreated: fn(),
  },
  beforeEach: () => {
    // 실제 localStorage에 쓰지 않도록 막습니다.
    mocked(saveSelectedTeam).mockImplementation(() => {});
  },
} satisfies Meta<typeof TeamModal>;

export default meta;
type Story = StoryObj<typeof meta>;

// 모달은 fadeIn 애니메이션(opacity 0 → 1)으로 열리므로, 열린 직후에는 toBeVisible 대신
// toBeInTheDocument로 확인합니다. 포털이라 canvas 대신 screen으로 찾습니다.

/** 팀을 누르면 선택한 팀을 저장하고 모달을 닫습니다. */
export const SelectTeam: Story = {
  play: async ({ args, userEvent }) => {
    await userEvent.click(screen.getByText("hackathon"));

    await expect(saveSelectedTeam).toHaveBeenCalledWith({
      id: 2,
      name: "hackathon",
      type: "team",
    });
    await expect(args.onSelectTeam).toHaveBeenCalledWith("hackathon", 2);
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** 소속된 팀이 없을 때입니다. */
export const Empty: Story = {
  args: {
    teams: [],
  },
  play: async () => {
    await expect(screen.getByText("소속된 팀이 없습니다.")).toBeInTheDocument();
  },
};

/** 팀 목록을 불러오는 중에는 별도 표시 없이 목록이 비어 보입니다. */
export const Loading: Story = {
  args: {
    teams: undefined,
    loading: true,
  },
};

export const LoadError: Story = {
  args: {
    teams: undefined,
    error: new Error("팀 목록 조회 실패"),
  },
  play: async () => {
    await expect(
      screen.getByText("팀 목록을 불러올 수 없습니다."),
    ).toBeInTheDocument();
  },
};

/** 팀 생성 탭에서 이름과 유형을 입력해 팀을 만듭니다. 성공하면 팀 선택 탭으로 돌아갑니다. */
export const CreateTeam: Story = {
  beforeEach: () => {
    mocked(createTeam).mockResolvedValue(10);
  },
  play: async ({ args, userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "팀 생성" }));
    await userEvent.type(
      screen.getByPlaceholderText("팀 이름을 입력하세요"),
      "devops",
    );
    await userEvent.selectOptions(screen.getByRole("combobox"), "club");
    await userEvent.click(screen.getByRole("button", { name: "생성" }));

    await expect(createTeam).toHaveBeenCalledWith({
      name: "devops",
      type: "club",
      initialMembers: [],
    });
    await waitFor(() => expect(args.onTeamCreated).toHaveBeenCalledTimes(1));
    // 생성 후에는 팀 선택 탭으로 돌아갑니다.
    await expect(screen.getByText("xquare")).toBeInTheDocument();
  },
};

/** 이름은 알파벳 소문자 3~45자만 허용하며, 조건에 맞지 않으면 API를 호출하지 않습니다. */
export const CreateValidation: Story = {
  play: async ({ userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "팀 생성" }));
    const input = screen.getByPlaceholderText("팀 이름을 입력하세요");
    const submit = screen.getByRole("button", { name: "생성" });

    await userEvent.click(submit);
    await expect(
      screen.getByText("팀 이름을 입력해주세요."),
    ).toBeInTheDocument();

    await userEvent.type(input, "ab");
    await userEvent.click(submit);
    await expect(
      screen.getByText("팀 이름은 최소 3자 이상이어야 합니다."),
    ).toBeInTheDocument();

    await userEvent.clear(input);
    await userEvent.type(input, "Team1");
    await userEvent.click(submit);
    await expect(
      screen.getByText("팀 이름은 알파벳 소문자만 사용 가능합니다."),
    ).toBeInTheDocument();

    await expect(createTeam).not.toHaveBeenCalled();
  },
};

/** 생성 요청이 진행되는 동안 입력과 버튼이 비활성화됩니다. */
export const Creating: Story = {
  beforeEach: () => {
    mocked(createTeam).mockReturnValue(new Promise(() => {}));
  },
  play: async ({ userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "팀 생성" }));
    await userEvent.type(
      screen.getByPlaceholderText("팀 이름을 입력하세요"),
      "devops",
    );
    await userEvent.click(screen.getByRole("button", { name: "생성" }));

    await expect(
      await screen.findByRole("button", { name: "생성 중..." }),
    ).toBeDisabled();
    await expect(
      screen.getByPlaceholderText("팀 이름을 입력하세요"),
    ).toBeDisabled();
  },
};

/** 서버에서 생성이 실패하면 에러 메시지를 보여줍니다. */
export const CreateFailed: Story = {
  beforeEach: () => {
    mocked(createTeam).mockRejectedValue(
      new Error("이미 존재하는 팀 이름입니다."),
    );
  },
  play: async ({ args, userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "팀 생성" }));
    await userEvent.type(
      screen.getByPlaceholderText("팀 이름을 입력하세요"),
      "xquare",
    );
    await userEvent.click(screen.getByRole("button", { name: "생성" }));

    await expect(
      await screen.findByText("이미 존재하는 팀 이름입니다."),
    ).toBeInTheDocument();
    await expect(args.onTeamCreated).not.toHaveBeenCalled();
  },
};
