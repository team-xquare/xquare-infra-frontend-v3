import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ErrorMessage } from "./ErrorMessage";

const meta = {
  title: "Components/Feedback/ErrorMessage",
  component: ErrorMessage,
  parameters: {
    docs: {
      description: {
        component:
          "연한 빨간 배경의 에러 메시지 박스입니다. 폼 검증 실패나 API 요청 실패를 알릴 때 사용하며, 부모 너비를 가득 채웁니다. 아래쪽 여백(`margin-bottom: 1rem`)이 기본으로 있으므로 필요하면 `style`로 덮어씁니다.",
      },
    },
  },
  argTypes: {
    message: {
      control: "text",
      description: "표시할 에러 문구",
    },
    style: {
      control: "object",
      description: "컨테이너에 적용할 인라인 스타일",
    },
  },
  args: {
    message: "애드온 조회 실패: Network Error",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ErrorMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** API 요청이 실패했을 때의 예시입니다. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("애드온 조회 실패: Network Error"),
    ).toBeVisible();
  },
};

/** 폼 입력값 검증에 실패했을 때의 예시입니다. */
export const Validation: Story = {
  args: {
    message: "Debezium bootstrap을 입력해주세요.",
  },
};

/** 문구가 길면 컨테이너 너비 안에서 줄바꿈됩니다. */
export const LongMessage: Story = {
  args: {
    message:
      "GitHub App 슬러그가 설정되지 않았습니다. 관리자에게 문의하세요. 문제가 계속되면 잠시 후 다시 시도해 주세요.",
  },
};

/** `style`로 기본 여백을 바꿀 수 있습니다. */
export const CustomStyle: Story = {
  args: {
    message: "애드온 수정 실패: 저장 용량은 0보다 커야 합니다.",
    style: { marginBottom: 0, borderRadius: 10 },
  },
};
