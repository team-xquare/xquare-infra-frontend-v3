import type { Meta, StoryObj } from "@storybook/react-vite";

import QuestionIcon from "./QuestionIcon";
import { Xquare_colors } from "../../styles/colors";

const meta = {
  title: "Foundations/Icons/QuestionIcon",
  component: QuestionIcon,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "원 안에 물음표가 있는 도움말 아이콘입니다. `InfoIcon`과 같은 방식으로 `size`(px)와 `color`를 받고, 마우스를 올리면 커서가 `help`로 바뀝니다. 현재 앱에서는 사용하지 않습니다.",
      },
    },
  },
  argTypes: {
    size: {
      control: { type: "number", min: 8, max: 96, step: 2 },
      description: "아이콘 크기 (px)",
      table: { defaultValue: { summary: "20" } },
    },
    color: {
      control: "color",
      description: "아이콘 색상",
      table: { defaultValue: { summary: '"#000000"' } },
    },
  },
  args: {
    size: 20,
  },
} satisfies Meta<typeof QuestionIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
      {[16, 20, 24, 32, 48].map((size) => (
        <div
          key={size}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <QuestionIcon {...args} size={size} />
          <code style={{ fontSize: 12 }}>{size}</code>
        </div>
      ))}
    </div>
  ),
};

export const Colored: Story = {
  args: {
    size: 32,
    color: Xquare_colors.purple[500] as string,
  },
};
