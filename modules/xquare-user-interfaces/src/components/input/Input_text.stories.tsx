import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn } from "storybook/test";

import { Input_text } from "./Input_text";
import { Xquare_colors } from "../../styles/colors";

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
  // 입력한 값이 args.value에 반영되도록 상태를 연결합니다.
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Input_text
        {...args}
        onChange={(event) => {
          args.onChange(event);
          updateArgs({ value: event.target.value });
        }}
      />
    );
  },
} satisfies Meta<typeof Input_text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("아이디를 입력해주세요");

    // 입력으로 args가 갱신되면 mock 기록이 초기화되므로 Enter 키 검증을 먼저 합니다.
    await userEvent.click(input);
    await userEvent.keyboard("{Enter}");
    await expect(args.onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({ key: "Enter" }),
    );

    await userEvent.type(input, "xquare");
    await expect(input).toHaveValue("xquare");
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
