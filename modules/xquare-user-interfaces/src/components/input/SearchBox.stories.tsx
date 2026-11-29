import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn } from "storybook/test";

import { SearchBox } from "./SearchBox";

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
  // 입력한 값이 args.value에 반영되도록 상태를 연결합니다.
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <SearchBox
        {...args}
        onChange={(event) => {
          args.onChange(event);
          updateArgs({ value: event.target.value });
        }}
      />
    );
  },
} satisfies Meta<typeof SearchBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  // useArgs로 args가 갱신될 때마다 mock 호출 기록이 초기화되므로 onChange 호출 횟수 대신 값을 검증합니다.
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("검색어를 입력해주세요");
    await userEvent.type(input, "redis");
    await expect(input).toHaveValue("redis");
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
