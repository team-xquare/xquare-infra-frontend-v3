import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SidebarSearch } from "./sidebar-search";

const meta = {
  title: "Components/Sidebar/SidebarSearch",
  component: SidebarSearch,
  parameters: {
    docs: {
      description: {
        component:
          "사이드바 상단의 검색 입력창입니다. 입력값이 바뀌면 `onSearch(value)`를 호출하도록 되어 있지만, **현재 입력창이 항상 `disabled`로 렌더링되어 입력할 수 없습니다.**",
      },
    },
  },
  // 사이드바와 같은 어두운 배경(Purple 700)에서 보여줍니다.
  globals: {
    backgrounds: { value: "dark" },
  },
  argTypes: {
    placeholder: { control: "text" },
    value: { control: "text" },
  },
  args: {
    placeholder: "검색어를 입력하세요",
    onSearch: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 지금은 입력창이 비활성화되어 있어 검색할 수 없습니다. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByPlaceholderText("검색어를 입력하세요"),
    ).toBeDisabled();
  },
};
