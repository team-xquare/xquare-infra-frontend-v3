import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";

import DeploymentContents from "./deployment";
import { MOCK_APPLICATION, mockGithubApi } from "../../mocks/application";

const { configuration } = MOCK_APPLICATION;

const meta = {
  title: "Components/Deployment/DeploymentContents",
  component: DeploymentContents,
  parameters: {
    docs: {
      description: {
        component:
          "배포 상세 페이지의 **Deployment** 탭입니다. GitHub 설정(저장소·브랜치·설치 ID·커밋·트리거 경로)과 빌드 설정을 보여주고, `editable`일 때 수정해서 `onUpdate`로 저장합니다. GitHub 영역과 빌드 영역은 각각 변경이 있을 때만 `저장` 버튼이 나타납니다.\n\n- `GitHub에서 불러오기`와 브랜치 변경은 GitHub API(`api.github.com`)를 직접 호출합니다. 스토리에서는 가상 응답으로 대체합니다.\n- 빌드 타입에 따라 필요한 입력(Version, Build/Start Command, Input/Output Path, Working Directory)만 표시하고, 저장할 때도 해당 값만 보냅니다.",
      },
    },
  },
  argTypes: {
    applicationId: { control: "number" },
    editable: { control: "boolean", description: "수정 모드 여부" },
    github: { control: "object" },
    build: { control: "object" },
    configuration: { control: "object" },
  },
  args: {
    applicationId: MOCK_APPLICATION.id,
    editable: false,
    github: configuration.github,
    build: configuration.build,
    configuration,
    onSave: fn(),
    onUpdate: fn(async () => true),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 1100 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DeploymentContents>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 보기 모드에서는 모든 입력이 비활성화되고 불러오기·저장 버튼이 없습니다. */
export const ReadOnly: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByDisplayValue("xquare-backend")).toBeDisabled();
    await expect(
      canvas.queryByRole("button", { name: "GitHub에서 불러오기" }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: "저장" }),
    ).not.toBeInTheDocument();
  },
};

/** 수정 모드에서 트리거 경로를 추가하면 저장 버튼이 나타나고, 저장하면 변경된 설정을 보냅니다. */
export const EditGithub: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "+ 추가" }));
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(args.onUpdate).toHaveBeenCalledWith(101, {
      configuration: expect.objectContaining({
        github: expect.objectContaining({ triggerPaths: ["src/**", ""] }),
      }),
    });
    await waitFor(() => expect(args.onSave).toHaveBeenCalledTimes(1));
  },
};

/** GitHub에서 브랜치 목록과 최신 커밋을 불러오고, 브랜치를 바꾸면 그 브랜치의 커밋으로 바뀝니다. */
export const FetchFromGithub: Story = {
  args: {
    editable: true,
  },
  beforeEach: () => mockGithubApi(),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "GitHub에서 불러오기" }),
    );
    await expect(
      await canvas.findByText("GitHub 정보가 업데이트되었습니다."),
    ).toBeInTheDocument();

    await userEvent.selectOptions(canvas.getByDisplayValue("main"), "develop");
    await expect(
      await canvas.findByText("선택한 브랜치의 최신 커밋을 불러왔습니다."),
    ).toBeInTheDocument();
    await expect(canvas.getByPlaceholderText("Commit hash")).toHaveValue(
      "develop0123456789abcdef0123456789abcdef",
    );
  },
};

/** GitHub 응답이 실패하면 에러 메시지를 보여줍니다. */
export const GithubFetchFailed: Story = {
  args: {
    editable: true,
  },
  beforeEach: () => mockGithubApi({ failBranches: true }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "GitHub에서 불러오기" }),
    );
    await expect(
      await canvas.findByText(/브랜치 목록 조회 실패 \(HTTP 404/),
    ).toBeInTheDocument();
  },
};

/** 빌드 타입을 바꾸면 필요한 입력만 남고, 저장할 때도 그 타입에 필요한 값만 보냅니다. */
export const ChangeBuildType: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.selectOptions(
      canvas.getByDisplayValue("gradle"),
      "node_js",
    );
    await expect(canvas.getByText("Start Command")).toBeInTheDocument();
    await expect(canvas.queryByText("Output Path")).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "저장" }));
    await expect(args.onUpdate).toHaveBeenCalledWith(101, {
      configuration: expect.objectContaining({
        build: {
          type: "node_js",
          version: "21",
          buildCommand: "./gradlew build",
        },
      }),
    });
  },
};

/** Docker 빌드는 Input Path와 Working Directory만 입력합니다. */
export const DockerBuild: Story = {
  args: {
    build: {
      type: "docker",
      inputPath: "./Dockerfile",
      workingDirectory: "./",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Working Directory")).toBeInTheDocument();
    await expect(canvas.getByText("Input Path")).toBeInTheDocument();
    await expect(canvas.queryByText("Version")).not.toBeInTheDocument();
  },
};

/** 저장 요청이 실패하면 빌드 영역에 에러 메시지를 보여줍니다. */
export const SaveFailed: Story = {
  args: {
    editable: true,
    onUpdate: fn(async () => {
      throw new Error("설정 업데이트 실패 (HTTP 500)");
    }),
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByDisplayValue("gradle"), "maven");
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(
      await canvas.findByText(
        "저장에 실패했습니다: 설정 업데이트 실패 (HTTP 500)",
      ),
    ).toBeInTheDocument();
    await expect(args.onSave).not.toHaveBeenCalled();
  },
};
