import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Input_record, type InputProps } from "./Input_record";

// 제어 컴포넌트이므로 입력값을 상태로 들고 있는 래퍼로 감싸 스토리에서 직접 입력할 수 있게 합니다.
const StatefulInput_record = (props: InputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <Input_record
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
  title: "Components/Input/Input_record",
  component: Input_record,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "어두운 보라색 배경(`purple[700]`)의 입력창입니다. 어플리케이션 생성 페이지의 트리거 경로, 빌드 설정 값처럼 코드·경로 성격의 값을 입력할 때 사용합니다. 기본 크기는 600×60px입니다.",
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
      table: { defaultValue: { summary: '"600px"' } },
    },
    height: {
      control: "text",
      table: { defaultValue: { summary: '"60px"' } },
    },
  },
  args: {
    value: "",
    placeholder: "ex) src/main/**",
    onChange: fn(),
  },
  // Controls에서 value를 바꾸면 key가 바뀌어 새 값으로 다시 그립니다.
  render: (args) => <StatefulInput_record key={String(args.value)} {...args} />,
} satisfies Meta<typeof Input_record>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByPlaceholderText("ex) src/main/**");
    await userEvent.type(input, "src/main/**");
    await expect(input).toHaveValue("src/main/**");
  },
};

/** 어플리케이션 생성 페이지의 트리거 경로 입력처럼 부모 너비에 맞춰 씁니다. */
export const TriggerPath: Story = {
  args: {
    value: "src/main/**",
    width: "100%",
    height: "35px",
  },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};
