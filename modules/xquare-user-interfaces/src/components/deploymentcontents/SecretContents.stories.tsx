import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, mocked, spyOn, waitFor } from "storybook/test";
import {
  addOrUpdateEnvironmentVariable,
  deleteEnvironmentVariable,
  getEnvironmentVariables,
} from "@xquare/utils";

import SecretContents from "./secret";
import { MOCK_ENVIRONMENT_VARIABLES } from "../../mocks/application";

const meta = {
  title: "Components/Deployment/SecretContents",
  component: SecretContents,
  parameters: {
    docs: {
      description: {
        component:
          "배포 상세 페이지의 **Secret** 탭입니다. 애플리케이션 ID(`id`)로 환경 변수를 불러와 보여주고, `editable`일 때 추가·수정·삭제합니다.\n\n- 값은 기본적으로 가려져 있고, `보기`·`전체 보기`를 누르면 확인 창(`window.confirm`)을 거쳐 표시합니다.\n- `저장`은 모든 항목을 하나씩 저장한 뒤 목록을 다시 불러오고, 이름이 빈 항목이 있으면 저장하지 않습니다.\n- 이미 저장된 항목의 `삭제`는 바로 서버에서 삭제합니다.\n\n스토리에서는 `getEnvironmentVariables` 등 API를 목으로 대체하고, 확인 창은 항상 `확인`으로 처리합니다.",
      },
    },
  },
  argTypes: {
    id: { control: "number", description: "애플리케이션 ID" },
    editable: { control: "boolean", description: "수정 모드 여부" },
  },
  args: {
    id: 101,
    editable: false,
    onSave: fn(),
  },
  beforeEach: () => {
    mocked(getEnvironmentVariables).mockResolvedValue(
      MOCK_ENVIRONMENT_VARIABLES,
    );
    mocked(addOrUpdateEnvironmentVariable).mockResolvedValue(undefined);
    mocked(deleteEnvironmentVariable).mockResolvedValue(undefined);
    const confirmSpy = spyOn(window, "confirm").mockReturnValue(true);
    return () => confirmSpy.mockRestore();
  },
  // LoadingOverlay(position: fixed)가 문서 페이지를 덮지 않도록 미리보기 영역 안에만 그립니다.
  decorators: [
    (Story) => (
      <div style={{ transform: "translateZ(0)", width: 1320, minHeight: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SecretContents>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 보기 모드에서는 값이 가려져 있고 수정할 수 없습니다. */
export const ReadOnly: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByDisplayValue("DB_URL")).toBeDisabled();
    await expect(
      canvas.getByDisplayValue("example-jwt-secret"),
    ).toHaveAttribute("type", "password");
    await expect(
      canvas.queryByRole("button", { name: "+ SECRET 추가하기" }),
    ).not.toBeInTheDocument();
  },
};

/** `보기`를 누르면 확인 후 값을 표시합니다. */
export const RevealValue: Story = {
  play: async ({ canvas, userEvent }) => {
    await canvas.findByDisplayValue("DB_URL");
    await userEvent.click(canvas.getAllByRole("button", { name: "보기" })[1]);

    await expect(window.confirm).toHaveBeenCalledTimes(1);
    await expect(
      canvas.getByDisplayValue("example-jwt-secret"),
    ).toHaveAttribute("type", "text");
    await expect(
      canvas.getByRole("button", { name: "숨기기" }),
    ).toBeInTheDocument();
  },
};

/** 새 항목을 추가하고 저장하면 모든 항목을 저장한 뒤 `onSave`를 호출합니다. */
export const AddAndSave: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await canvas.findByDisplayValue("DB_URL");
    await userEvent.click(
      canvas.getByRole("button", { name: "+ SECRET 추가하기" }),
    );
    await userEvent.type(
      canvas.getAllByPlaceholderText("Key").at(-1) as HTMLElement,
      "REDIS_HOST",
    );
    await userEvent.type(
      canvas.getAllByPlaceholderText("Value").at(-1) as HTMLElement,
      "redis.example.com",
    );
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await waitFor(() => expect(args.onSave).toHaveBeenCalledTimes(1));
    await expect(addOrUpdateEnvironmentVariable).toHaveBeenCalledWith(101, {
      name: "REDIS_HOST",
      value: "redis.example.com",
    });
    await expect(addOrUpdateEnvironmentVariable).toHaveBeenCalledTimes(3);
  },
};

/** 이름이 빈 항목이 있으면 저장하지 않습니다. */
export const EmptyKeyValidation: Story = {
  args: {
    editable: true,
  },
  play: async ({ canvas, userEvent }) => {
    await canvas.findByDisplayValue("DB_URL");
    await userEvent.click(
      canvas.getByRole("button", { name: "+ SECRET 추가하기" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(
      await canvas.findByText("환경변수 이름을 입력해주세요"),
    ).toBeInTheDocument();
  },
};

/** 저장된 항목의 `삭제`는 바로 서버에서 삭제합니다. */
export const DeleteSaved: Story = {
  args: {
    editable: true,
  },
  play: async ({ canvas, userEvent }) => {
    await canvas.findByDisplayValue("DB_URL");
    await userEvent.click(canvas.getAllByRole("button", { name: "삭제" })[0]);
    await waitFor(() =>
      expect(deleteEnvironmentVariable).toHaveBeenCalledWith(101, "DB_URL"),
    );
  },
};

export const Empty: Story = {
  beforeEach: () => {
    mocked(getEnvironmentVariables).mockResolvedValue([]);
  },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "전체 보기" })).toBeDisabled(),
    );
  },
};

export const Loading: Story = {
  beforeEach: () => {
    mocked(getEnvironmentVariables).mockReturnValue(new Promise(() => {}));
  },
};

export const LoadFailed: Story = {
  beforeEach: () => {
    mocked(getEnvironmentVariables).mockRejectedValue(
      new Error("환경변수를 불러오지 못했습니다 (HTTP 500)"),
    );
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText("환경변수를 불러오지 못했습니다 (HTTP 500)"),
    ).toBeInTheDocument();
  },
};
