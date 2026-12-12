import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";

import { ConfirmModal } from "./confirmmodal";
import { Button_round } from "../button";

const meta = {
  title: "Components/Overlay/ConfirmModal",
  component: ConfirmModal,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "삭제처럼 되돌릴 수 없는 동작 전에 확인을 받는 모달입니다. `document.body`에 포털로 렌더링되며, 확인 버튼에 자동으로 포커스가 갑니다.\n\n- 취소 버튼, `Esc` 키, 바깥 배경 클릭은 모두 `onClose`를 호출합니다.\n- `loading` 중에는 버튼이 비활성화되고 `Esc`·배경 클릭으로 닫히지 않습니다.\n- 모달을 열고 닫는 상태는 부모가 관리합니다.\n\n문서 페이지에서는 포털이 페이지를 덮지 않도록 스토리마다 별도 프레임에 표시합니다.",
      },
      story: { inline: false, iframeHeight: 360 },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    confirmLabel: {
      control: "text",
      table: { defaultValue: { summary: '"확인"' } },
    },
    cancelLabel: {
      control: "text",
      table: { defaultValue: { summary: '"취소"' } },
    },
    loading: {
      control: "boolean",
      description:
        "true면 버튼을 비활성화하고 확인 버튼에 `처리 중...`을 표시합니다.",
      table: { defaultValue: { summary: "false" } },
    },
    errorMessage: {
      control: "text",
      description: "요청이 실패했을 때 설명 아래에 표시할 문구",
    },
  },
  args: {
    title: "애플리케이션 삭제",
    description:
      "정말 xquare-backend 애플리케이션을 삭제하시겠습니까? 삭제한 애플리케이션은 복구할 수 없습니다.",
    confirmLabel: "삭제하기",
    onConfirm: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof ConfirmModal>;

export default meta;
type Story = StoryObj<typeof meta>;

// 모달은 document.body에 포털로 렌더링되므로 canvas 대신 screen으로 찾습니다.
const getDialog = () =>
  screen.getByRole("alertdialog", { name: "애플리케이션 삭제" });

/** 배포 상세 페이지의 애플리케이션 삭제 확인 예시입니다. */
export const Default: Story = {
  play: async ({ args, userEvent }) => {
    const confirm = screen.getByRole("button", { name: "삭제하기" });
    await expect(getDialog()).toBeVisible();
    await expect(confirm).toHaveFocus();

    await userEvent.click(confirm);
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

/** 취소 버튼, `Esc` 키, 바깥 배경 클릭은 모두 `onClose`를 호출합니다. */
export const CloseActions: Story = {
  play: async ({ args, userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "취소" }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Escape}");
    await expect(args.onClose).toHaveBeenCalledTimes(2);

    // 모달 내용이 아닌 바깥 배경을 클릭합니다.
    await userEvent.click(getDialog().parentElement as HTMLElement);
    await expect(args.onClose).toHaveBeenCalledTimes(3);

    // 모달 내용을 클릭하면 닫히지 않습니다.
    await userEvent.click(getDialog());
    await expect(args.onClose).toHaveBeenCalledTimes(3);
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
};

/** 요청 중에는 버튼이 비활성화되고 `Esc`·배경 클릭으로 닫히지 않습니다. */
export const Loading: Story = {
  args: {
    loading: true,
  },
  play: async ({ args, userEvent }) => {
    await expect(
      screen.getByRole("button", { name: "처리 중..." }),
    ).toBeDisabled();
    await expect(screen.getByRole("button", { name: "취소" })).toBeDisabled();

    await userEvent.keyboard("{Escape}");
    await userEvent.click(getDialog().parentElement as HTMLElement);
    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

/** 요청이 실패하면 `errorMessage`를 경고 문구로 보여줍니다. */
export const WithError: Story = {
  args: {
    errorMessage: "애플리케이션 삭제에 실패했습니다. (HTTP 500)",
  },
  play: async () => {
    await expect(screen.getByRole("alert")).toHaveTextContent(
      "애플리케이션 삭제에 실패했습니다. (HTTP 500)",
    );
  },
};

/** 라벨을 지정하지 않으면 `확인` / `취소`를 사용합니다. */
export const DefaultLabels: Story = {
  args: {
    title: "변경 사항 저장",
    description: "수정한 설정을 저장하고 다시 배포합니다.",
    confirmLabel: undefined,
  },
};

const DeleteFlow = ({ onConfirm }: { onConfirm: () => void }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = () => {
    onConfirm();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
    }, 1000);
  };

  return (
    <div style={{ padding: 24 }}>
      <Button_round variant="danger" onClick={() => setOpen(true)}>
        삭제하기
      </Button_round>
      {open && (
        <ConfirmModal
          title="애플리케이션 삭제"
          description="정말 xquare-backend 애플리케이션을 삭제하시겠습니까? 삭제한 애플리케이션은 복구할 수 없습니다."
          confirmLabel="삭제하기"
          loading={loading}
          onConfirm={handleConfirm}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

/** 버튼으로 모달을 열고, 확인하면 1초 동안 처리 중 상태를 거쳐 닫히는 흐름입니다. */
export const DeleteFlowExample: Story = {
  render: (args) => <DeleteFlow onConfirm={args.onConfirm} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "삭제하기" }));

    // 열기 버튼과 모달의 확인 버튼 이름이 같으므로 모달 안에서 찾습니다.
    const dialog = await screen.findByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "삭제하기" }),
    );
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await expect(
      screen.getByRole("button", { name: "처리 중..." }),
    ).toBeDisabled();
    await waitFor(
      () => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
      { timeout: 3000 },
    );
  },
};
