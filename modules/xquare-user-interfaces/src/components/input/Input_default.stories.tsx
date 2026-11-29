import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn } from "storybook/test";

import { Input_default } from "./Input_default";

const meta = {
  title: "Components/Input/Input_default",
  component: Input_default,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "하단 테두리만 있는 기본 입력창입니다. 포커스 시 테두리와 글자가 보라색으로 바뀝니다. 제어 컴포넌트이므로 `value`와 `onChange`를 함께 넘겨야 합니다. 기본 크기는 300×50px입니다.",
      },
    },
  },
  argTypes: {
    value: { control: "text" },
    placeholder: { control: "text" },
    disabled: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    type: {
      control: "inline-radio",
      options: ["text", "password", "email", "number"],
      table: { defaultValue: { summary: '"text"' } },
    },
    width: {
      control: "text",
      table: { defaultValue: { summary: '"300px"' } },
    },
    height: {
      control: "text",
      table: { defaultValue: { summary: '"50px"' } },
    },
  },
  args: {
    value: "",
    placeholder: "내용을 입력해주세요",
    onChange: fn(),
  },
  // 입력한 값이 args.value에 반영되도록 상태를 연결합니다.
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Input_default
        {...args}
        onChange={(event) => {
          args.onChange(event);
          updateArgs({ value: event.target.value });
        }}
      />
    );
  },
} satisfies Meta<typeof Input_default>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  // useArgs로 args가 갱신될 때마다 mock 호출 기록이 초기화되므로 onChange 호출 횟수 대신 값을 검증합니다.
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("내용을 입력해주세요");
    await userEvent.type(input, "xquare");
    await expect(input).toHaveValue("xquare");
  },
};

export const Filled: Story = {
  args: {
    value: "xquare-infra",
  },
};

export const Password: Story = {
  args: {
    type: "password",
    value: "password1234",
    placeholder: "비밀번호를 입력해주세요",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByPlaceholderText("내용을 입력해주세요"),
    ).toBeDisabled();
  },
};
