import type { Meta, StoryObj } from "@storybook/react-vite";

import { Spinner } from "./Spinner";

const meta = {
  title: "Components/Feedback/Spinner",
  component: Spinner,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "회색 원 위를 보라색 호가 도는 로딩 표시입니다. 화면 전체를 덮어야 할 때는 이 컴포넌트를 감싼 `LoadingOverlay`를 사용합니다.",
      },
    },
  },
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["small", "medium", "large"],
      description: "small 25px · medium 50px · large 65px",
      table: { defaultValue: { summary: '"medium"' } },
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 사용 가능한 크기 전체입니다. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 32 }}>
      {(["small", "medium", "large"] as const).map((size) => (
        <div
          key={size}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Spinner size={size} />
          <code style={{ fontSize: 12 }}>{size}</code>
        </div>
      ))}
    </div>
  ),
};
