import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SidebarItem } from "./sidebar-item";

const meta = {
  title: "Components/Sidebar/SidebarItem",
  component: SidebarItem,
  parameters: {
    docs: {
      description: {
        component:
          '사이드바 메뉴 항목입니다. 비활성 항목은 보라색(`purple[400]`), 활성 항목과 hover·키보드 포커스 상태는 흰색으로 표시되며, 활성 항목에는 `aria-current="page"`가 붙습니다. 사이드바 배경(`purple[700]`) 위에서 사용합니다.',
      },
    },
  },
  // 사이드바와 같은 어두운 배경(Purple 700)에서 보여줍니다.
  globals: {
    backgrounds: { value: "dark" },
  },
  argTypes: {
    label: { control: "text" },
    isActive: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  args: {
    label: "DEPLOYMENT",
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const item = canvas.getByRole("button", { name: "DEPLOYMENT" });
    await expect(item).not.toHaveAttribute("aria-current");

    await userEvent.click(item);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Active: Story = {
  args: {
    isActive: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "DEPLOYMENT" }),
    ).toHaveAttribute("aria-current", "page");
  },
};

/** 메뉴 목록에서 하나만 활성화된 모습입니다. */
export const MenuList: Story = {
  render: (args) => (
    <nav>
      {["HOME", "NOTICE", "DEPLOYMENT", "ADDONS", "SUMMARY", "TEAM"].map(
        (label) => (
          <SidebarItem
            key={label}
            label={label}
            isActive={label === "DEPLOYMENT"}
            onClick={args.onClick}
          />
        ),
      )}
    </nav>
  ),
};
