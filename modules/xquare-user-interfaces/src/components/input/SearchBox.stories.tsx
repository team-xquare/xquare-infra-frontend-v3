import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SearchBox, type SearchBoxProps } from "./SearchBox";

// 제어 컴포넌트이므로 입력값을 상태로 들고 있는 래퍼로 감싸 스토리에서 직접 입력할 수 있게 합니다.
const StatefulSearchBox = (props: SearchBoxProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <SearchBox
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
  title: "Components/Input/SearchBox",
  component: SearchBox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "알약 모양의 검색 입력창입니다. 포커스 시 테두리와 글자가 보라색으로 바뀝니다. 기본 너비는 400px입니다.",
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
      options: ["text", "number"],
      table: { defaultValue: { summary: '"text"' } },
    },
    width: {
      control: "text",
      table: { defaultValue: { summary: '"400px"' } },
    },
    height: {
      control: "text",
      table: { defaultValue: { summary: '"30px"' } },
    },
  },
  args: {
    value: "",
    placeholder: "검색어를 입력해주세요",
    onChange: fn(),
  },
  // Controls에서 value를 바꾸면 key가 바뀌어 새 값으로 다시 그립니다.
  render: (args) => <StatefulSearchBox key={String(args.value)} {...args} />,
} satisfies Meta<typeof SearchBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("검색어를 입력해주세요");
    await userEvent.type(input, "redis");
    await expect(input).toHaveValue("redis");
    await expect(args.onChange).toHaveBeenCalledTimes(5);
  },
};

export const Filled: Story = {
  args: {
    value: "xquare",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};
