import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { AddonItem } from "./addonsitem";

const meta = {
  title: "Components/Card/AddonItem",
  component: AddonItem,
  parameters: {
    docs: {
      description: {
        component:
          'Addons 페이지의 애드온 카드입니다. 이름·설명과 Health(칸 개수)·Traffic·마지막 배포·빌드·담당자를 보여줍니다.\n\n- 숫자가 아닌 값(`"N/A"`, `null`)은 `N/A`로 표시합니다.\n- Health 칸이 2개 이하이면 첫 칸을 빨간색으로 표시합니다.\n- `onClick`이 있으면 버튼처럼 동작해 Enter·Space 키로도 누를 수 있고, `disabled`면 흐리게 표시되고 누를 수 없습니다.',
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    domain: { control: "text" },
    type: {
      control: "inline-radio",
      options: ["pod", "database"],
      description: "`pod`가 아니면 Database 아이콘을 표시합니다.",
    },
    description: { control: "text" },
    traffic: {
      control: "text",
      description: "초당 요청 수 (숫자가 아니면 N/A)",
    },
    health: {
      control: "number",
      description: "Health 칸 개수 (0 이하나 숫자가 아니면 N/A)",
    },
    lastdeploy: { control: "text" },
    lastbuild: { control: "text" },
    charge: { control: "text", description: "인프라 담당자" },
    disabled: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  args: {
    title: "xquare-redis",
    domain: "",
    type: "pod",
    description: "Tier: small / Storage: 5Gi",
    traffic: 120,
    health: 4,
    lastdeploy: "2026.12.10",
    lastbuild: "2026.12.10",
    charge: "김민준",
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AddonItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 클릭이나 Enter 키로 애드온 상세로 이동합니다. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const card = canvas.getByRole("button");
    await expect(canvas.getByText("120req/sec")).toBeInTheDocument();

    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    card.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const Database: Story = {
  args: {
    title: "xquare-mysql",
    type: "database",
    description: "Tier: medium / Storage: 20Gi",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByAltText("Database")).toBeInTheDocument();
  },
};

/** 앱에서처럼 지표가 없으면 모두 `N/A`로 표시합니다. */
export const NoMetrics: Story = {
  args: {
    traffic: "N/A",
    health: "N/A",
    lastdeploy: null,
    lastbuild: null,
    charge: null,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("N/A")).toHaveLength(5);
  },
};

/** Health 칸이 2개 이하이면 첫 칸이 빨간색입니다. */
export const LowHealth: Story = {
  args: {
    health: 2,
  },
};

/** `disabled`면 흐리게 표시되고 포커스·클릭이 되지 않습니다. */
export const Disabled: Story = {
  args: {
    disabled: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).not.toHaveAttribute("tabindex");
  },
};

/** `onClick`이 없으면 일반 카드로 렌더링됩니다. */
export const ReadOnly: Story = {
  args: {
    onClick: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};
