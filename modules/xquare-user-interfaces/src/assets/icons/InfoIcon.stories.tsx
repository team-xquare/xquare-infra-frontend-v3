import type { Meta, StoryObj } from "@storybook/react-vite";

import InfoIcon from "./InfoIcon";
import { Xquare_colors } from "../../styles/colors";

const meta = {
  title: "Foundations/Icons/InfoIcon",
  component: InfoIcon,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "원 안에 i가 있는 정보 아이콘입니다. 어플리케이션 생성 페이지에서 `Tooltip`의 트리거로 사용합니다. `size`(px)와 `color`로 크기·색을 바꾸며, 나머지 SVG 속성은 그대로 전달됩니다. 마우스를 올리면 커서가 `help`로 바뀝니다.",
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
} satisfies Meta<typeof InfoIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 앱에서 툴팁 트리거로 쓰는 크기(18px)입니다. */
export const TooltipTrigger: Story = {
  args: {
    size: 18,
  },
};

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
          <InfoIcon {...args} size={size} />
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
