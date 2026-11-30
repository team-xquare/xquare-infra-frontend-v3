import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { LoadingOverlay } from "./LoadingOverlay";
import { Button_round } from "../button";
import { Typography } from "../typography";

const meta = {
  title: "Components/Feedback/LoadingOverlay",
  component: LoadingOverlay,
  parameters: {
    docs: {
      description: {
        component:
          "요청이 진행되는 동안 화면 전체를 반투명하게 덮고 가운데에 `Spinner`(large)를 보여줍니다. `position: fixed`라 실제 화면에서는 뷰포트 전체를 덮으며, 그동안 아래 요소는 클릭할 수 없습니다. `isLoading`이 false면 아무것도 렌더링하지 않습니다.\n\n스토리에서는 문서 페이지를 덮지 않도록 미리보기 영역 안에만 표시합니다.",
      },
    },
  },
  argTypes: {
    isLoading: {
      control: "boolean",
      description: "true일 때만 오버레이를 표시합니다.",
    },
  },
  args: {
    isLoading: true,
  },
  decorators: [
    // transform이 있는 부모는 position: fixed의 기준이 되므로 오버레이가 이 영역 안에만 그려집니다.
    (Story) => (
      <div
        style={{
          position: "relative",
          transform: "translateZ(0)",
          height: 320,
          padding: 24,
          border: "1px solid #EAEAEA",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <Typography as="h2" size="7x" weight="bold">
          Deployment
        </Typography>
        <Typography as="p" size="4x" color="#ABABAB">
          팀의 어플리케이션과 애드온을 관리합니다.
        </Typography>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadingOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {};

/** `isLoading`이 false면 오버레이가 사라지고 아래 화면만 보입니다. */
export const NotLoading: Story = {
  args: {
    isLoading: false,
  },
};

const SaveWithOverlay = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500);
  };

  return (
    <>
      <div style={{ marginTop: 24 }}>
        <Button_round onClick={handleSave}>저장하기</Button_round>
      </div>
      <LoadingOverlay isLoading={isLoading} />
    </>
  );
};

/** 저장하기를 누르면 1.5초 동안 오버레이가 표시됩니다. */
export const WhileRequesting: Story = {
  args: {
    isLoading: false,
  },
  argTypes: {
    isLoading: { table: { disable: true } },
  },
  render: () => <SaveWithOverlay />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const overlay = () =>
      Array.from(canvasElement.querySelectorAll<HTMLElement>("div")).find(
        (element) => getComputedStyle(element).position === "fixed",
      );

    await expect(overlay()).toBeUndefined();
    await userEvent.click(canvas.getByRole("button", { name: "저장하기" }));
    await expect(overlay()).toBeDefined();
    await waitFor(() => expect(overlay()).toBeUndefined(), { timeout: 3000 });
  },
};
