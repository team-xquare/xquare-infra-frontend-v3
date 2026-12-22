import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Input_basic, type InputProps } from "./Input_basic";
import { Xquare_colors } from "../../styles/colors";

// 제어 컴포넌트이므로 입력값을 상태로 들고 있는 래퍼로 감싸 스토리에서 직접 입력할 수 있게 합니다.
const StatefulInput_basic = (props: InputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <Input_basic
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
  title: "Components/Input/Input_basic",
  component: Input_basic,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          '테두리가 없는 입력창입니다. 테두리가 있는 컨테이너 안에 넣어 쓰며, 기본 정렬은 **오른쪽**입니다. 애드온 상세 페이지의 ID·이름(읽기 전용)과 스토리지 용량 입력에 사용합니다. `type="number"`일 때 `min`, `max`를 지정할 수 있습니다.',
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
    align: {
      control: "inline-radio",
      options: ["left", "center", "right"],
      table: { defaultValue: { summary: '"right"' } },
    },
    color: {
      control: "color",
      description: "글자 색상",
      table: { defaultValue: { summary: "Xquare_colors.black" } },
    },
    width: {
      control: "text",
      table: { defaultValue: { summary: '"300px"' } },
    },
    height: {
      control: "text",
      table: { defaultValue: { summary: '"50px"' } },
    },
    min: { control: "number" },
    max: { control: "number" },
  },
  args: {
    value: "",
    placeholder: "Addon Name",
    onChange: fn(),
  },
  // 테두리가 없으므로 실제 사용처처럼 테두리가 있는 컨테이너 안에 보여줍니다.
  decorators: [
    (Story) => (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 16px",
          border: `1px solid ${Xquare_colors.gray[300]}`,
          borderRadius: 10,
        }}
      >
        <Story />
      </div>
    ),
  ],
  // Controls에서 value를 바꾸면 key가 바뀌어 새 값으로 다시 그립니다.
  render: (args) => <StatefulInput_basic key={String(args.value)} {...args} />,
} satisfies Meta<typeof Input_basic>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("Addon Name");
    await userEvent.type(input, "redis");
    await expect(input).toHaveValue("redis");
  },
};

/** 애드온 상세 페이지의 스토리지 용량 입력처럼 숫자와 단위를 함께 씁니다. */
export const NumberWithUnit: Story = {
  args: {
    value: 10,
    type: "number",
    placeholder: "Storage Capacity",
    width: "220px",
    height: "20px",
    min: 0,
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        <span style={{ color: Xquare_colors.gray[500] as string }}>Gi</span>
      </>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("Storage Capacity");
    await userEvent.clear(input);
    await userEvent.type(input, "20");
    await expect(input).toHaveValue(20);
  },
};

/** 수정할 수 없는 값을 보여줄 때는 `disabled`로 사용합니다. */
export const ReadOnly: Story = {
  args: {
    value: "addon-7f3c2a",
    placeholder: "Addon ID",
    disabled: true,
  },
};

export const AlignLeft: Story = {
  args: {
    align: "left",
  },
};
