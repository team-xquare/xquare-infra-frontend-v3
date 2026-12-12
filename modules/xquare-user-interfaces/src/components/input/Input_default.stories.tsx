import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Input_default, type InputProps } from "./Input_default";

// 제어 컴포넌트이므로 입력값을 상태로 들고 있는 래퍼로 감싸 스토리에서 직접 입력할 수 있게 합니다.
const StatefulInput_default = (props: InputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <Input_default
      {...props}
      value={value}
      onChange={(event) => {
        props.onChange(event);
        setValue(event.target.value);
      }}
    />
  );
};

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
  // Controls에서 value를 바꾸면 key가 바뀌어 새 값으로 다시 그립니다.
  render: (args) => (
    <StatefulInput_default key={String(args.value)} {...args} />
  ),
} satisfies Meta<typeof Input_default>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("내용을 입력해주세요");
    await userEvent.type(input, "xquare");
    await expect(input).toHaveValue("xquare");
    await expect(args.onChange).toHaveBeenCalledTimes(6);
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
