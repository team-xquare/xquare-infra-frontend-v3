import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Input_text, type InputProps } from "./Input_text";
import { Xquare_colors } from "../../styles/colors";

// 제어 컴포넌트이므로 입력값을 상태로 들고 있는 래퍼로 감싸 스토리에서 직접 입력할 수 있게 합니다.
const StatefulInput_text = (props: InputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <Input_text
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
  title: "Components/Input/Input_text",
  component: Input_text,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "로그인·비밀번호 찾기 폼에서 쓰는 입력창입니다. 입력창 아래 오른쪽에 `title` 문구(에러 메시지나 안내)를 표시할 수 있고, `titleHref`를 주면 그 문구가 링크가 됩니다. `ref`를 전달하므로 Enter 키로 다음 입력창에 포커스를 옮길 때 사용할 수 있습니다. 기본 크기는 300×60px입니다.",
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
      table: { defaultValue: { summary: '"60px"' } },
    },
    title: {
      control: "text",
      description: "입력창 아래 오른쪽에 표시할 문구 (에러 메시지, 안내 등)",
    },
    titleColor: {
      control: "color",
      description: "`title` 문구 색상",
    },
    titleHref: {
      control: "text",
      description: "지정하면 `title` 문구가 이 경로로 이동하는 링크가 됩니다.",
    },
  },
  args: {
    value: "",
    placeholder: "아이디를 입력해주세요",
    onChange: fn(),
    onKeyDown: fn(),
  },
  // Controls에서 value를 바꾸면 key가 바뀌어 새 값으로 다시 그립니다.
  render: (args) => <StatefulInput_text key={String(args.value)} {...args} />,
} satisfies Meta<typeof Input_text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("아이디를 입력해주세요");
    await userEvent.type(input, "xquare{Enter}");

    await expect(input).toHaveValue("xquare");
    await expect(args.onKeyDown).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: "Enter" }),
    );
  },
};

/** 로그인 폼처럼 검증에 실패하면 `title`에 빨간색 에러 메시지를 보여줍니다. */
export const WithErrorMessage: Story = {
  args: {
    value: "ab",
    title: "아이디는 4~15자의 영문, 숫자, -, _만 허용합니다.",
    titleColor: Xquare_colors.red[500] as string,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("아이디는 4~15자의 영문, 숫자, -, _만 허용합니다."),
    ).toBeVisible();
  },
};

/** `titleHref`를 지정하면 문구가 링크로 렌더링됩니다. */
export const WithLink: Story = {
  args: {
    type: "password",
    placeholder: "비밀번호를 입력해주세요",
    title: "비밀번호 찾기",
    titleColor: Xquare_colors.gray[500] as string,
    titleHref: "/find-pwd",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "비밀번호 찾기" }),
    ).toHaveAttribute("href", "/find-pwd");
  },
};

export const Disabled: Story = {
  args: {
    value: "xquare",
    disabled: true,
  },
};
