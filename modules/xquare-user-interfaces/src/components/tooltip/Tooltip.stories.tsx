import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Tooltip } from "./Tooltip";
import InfoIcon from "../../assets/icons/InfoIcon";

const URL_HELP = "애플리케이션의 URL 경로 및 포트를 설정하세요.";

// 툴팁은 delayShow/delayHide 타이머 뒤에 바뀌므로 기본 대기 시간(1초)보다 여유를 둡니다.
const WAIT = { timeout: 3000 };

const meta = {
  title: "Components/Overlay/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "마우스를 올리거나 키보드로 포커스하면 설명 문구를 띄우는 툴팁입니다. 어플리케이션 생성 페이지에서 `InfoIcon` 옆 도움말로 사용합니다.\n\n- `delayShow`(기본 200ms) 뒤에 나타나고 `delayHide`(기본 100ms) 뒤에 사라집니다.\n- 터치 환경에서는 탭할 때마다 열고 닫습니다(`enableTouch`).\n- 화면 위쪽에 공간이 없으면 `top`이 `bottom`으로, 좌우 공간이 없으면 `left` ↔ `right`로 바뀝니다.\n- `children`은 툴팁 내부의 `<button>` 안에 렌더링되므로 버튼 같은 인터랙티브 요소를 넣으면 안 됩니다.",
      },
    },
  },
  argTypes: {
    content: {
      control: "text",
      description: "툴팁에 표시할 내용 (150자 내외 권장)",
    },
    children: {
      control: false,
      description: "툴팁을 여는 트리거 요소 (아이콘, 텍스트 등)",
    },
    position: {
      control: "inline-radio",
      options: ["top", "bottom", "left", "right"],
      table: { defaultValue: { summary: '"top"' } },
    },
    delayShow: {
      control: { type: "number", min: 0, step: 100 },
      table: { defaultValue: { summary: "200" } },
    },
    delayHide: {
      control: { type: "number", min: 0, step: 100 },
      table: { defaultValue: { summary: "100" } },
    },
    enableTouch: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
    className: {
      control: "text",
    },
  },
  args: {
    content: URL_HELP,
    children: <InfoIcon size={18} />,
  },
  // 툴팁이 미리보기 영역 밖으로 잘리지 않도록 여백을 둡니다.
  decorators: [
    (Story) => (
      <div style={{ padding: "120px 40px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 아이콘에 마우스를 올리면 위쪽에 툴팁이 나타나고, 벗어나면 사라집니다. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: URL_HELP });

    await userEvent.hover(trigger);
    await expect(
      await canvas.findByRole("tooltip", {}, WAIT),
    ).toHaveTextContent(URL_HELP);

    await userEvent.unhover(trigger);
    await waitFor(
      () => expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument(),
      WAIT,
    );
  },
};

/** 키보드로 포커스해도 툴팁이 열리고, 포커스가 빠지면 닫힙니다. */
export const KeyboardFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: URL_HELP })).toHaveFocus();
    await expect(await canvas.findByRole("tooltip", {}, WAIT)).toBeVisible();

    await userEvent.tab();
    await waitFor(
      () => expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument(),
      WAIT,
    );
  },
};

const openOnHover: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.hover(canvas.getByRole("button"));
  await canvas.findByRole("tooltip", {}, WAIT);
};

export const Bottom: Story = {
  args: {
    position: "bottom",
    content:
      "GitHub App이 설치된 Organization의 Repository를 불러옵니다. 설치 후 다시 불러오기를 눌러주세요.",
  },
  parameters: { docs: { story: { autoplay: true } } },
  play: openOnHover,
};

export const Left: Story = {
  args: {
    position: "left",
    content:
      "앱이 설치된 organization에 한해 불러올 수 있습니다. organization이 안보이면, App을 설치해 주세요.",
  },
  parameters: { docs: { story: { autoplay: true } } },
  play: openOnHover,
};

export const Right: Story = {
  args: {
    position: "right",
    content:
      "배포에 사용할 Branch를 선택해 주세요. 선택한 Branch의 최신 커밋이 자동으로 반영됩니다.",
  },
  parameters: { docs: { story: { autoplay: true } } },
  play: openOnHover,
};

/** 아이콘 대신 텍스트를 트리거로 쓸 수도 있습니다. */
export const TextTrigger: Story = {
  args: {
    children: (
      <span style={{ textDecoration: "underline dotted" }}>Trigger Paths</span>
    ),
    content:
      "지정된 경로에 변경 사항이 있을 때만 배포에 반영됩니다. 예: src/** (src 폴더 내 모든 변경 감지 후 재배포)",
    position: "right",
  },
};
