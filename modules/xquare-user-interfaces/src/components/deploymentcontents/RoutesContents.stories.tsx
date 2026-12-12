import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";

import RoutesContents from "./pageroutes";
import { MOCK_APPLICATION } from "../../mocks/application";

const { configuration } = MOCK_APPLICATION;

const meta = {
  title: "Components/Deployment/RoutesContents",
  component: RoutesContents,
  parameters: {
    docs: {
      description: {
        component:
          "배포 상세 페이지의 **Routes** 탭입니다. 엔드포인트(포트별 경로 목록)를 `경로 / 포트` 한 줄씩 보여주고, `editable`일 때 추가·수정·삭제합니다. 저장할 때는 같은 포트의 경로를 다시 묶어 `onUpdate`로 보내며, 포트가 1~65535 범위를 벗어나면 저장하지 않습니다.",
      },
    },
  },
  argTypes: {
    applicationId: { control: "number" },
    editable: { control: "boolean", description: "수정 모드 여부" },
    endpoints: { control: "object" },
    configuration: { control: "object" },
  },
  args: {
    applicationId: MOCK_APPLICATION.id,
    editable: false,
    endpoints: configuration.endpoints,
    configuration,
    onSave: fn(),
    onUpdate: fn(async () => true),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 1200 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RoutesContents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnly: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByDisplayValue("/metrics")).toBeDisabled();
    await expect(canvas.getAllByPlaceholderText("URL")).toHaveLength(3);
  },
};

/** `/metrics`의 포트를 8080으로 바꾸면 저장할 때 같은 포트의 경로로 묶입니다. */
export const EditAndSave: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await canvas.findByDisplayValue("/metrics");
    const metricsPort = canvas.getAllByPlaceholderText("Port")[2];
    await userEvent.clear(metricsPort);
    await userEvent.type(metricsPort, "8080");
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(args.onUpdate).toHaveBeenCalledWith(101, {
      configuration: expect.objectContaining({
        endpoints: [{ port: 8080, routes: ["/api", "/health", "/metrics"] }],
      }),
    });
    await waitFor(() => expect(args.onSave).toHaveBeenCalledTimes(1));
  },
};

/** 새 경로를 추가해 저장합니다. */
export const AddRoute: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await canvas.findByDisplayValue("/metrics");
    await userEvent.click(
      canvas.getByRole("button", { name: "+ ROUTE 추가하기" }),
    );
    await userEvent.type(
      canvas.getAllByPlaceholderText("URL").at(-1) as HTMLElement,
      "/docs",
    );
    const port = canvas.getAllByPlaceholderText("Port").at(-1) as HTMLElement;
    await userEvent.clear(port);
    await userEvent.type(port, "3000");
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(args.onUpdate).toHaveBeenCalledWith(101, {
      configuration: expect.objectContaining({
        endpoints: expect.arrayContaining([{ port: 3000, routes: ["/docs"] }]),
      }),
    });
  },
};

/** 포트가 비어 있거나(0) 범위를 벗어나면 저장하지 않고 에러를 보여줍니다. */
export const InvalidPort: Story = {
  args: {
    editable: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    await canvas.findByDisplayValue("/metrics");
    await userEvent.click(
      canvas.getByRole("button", { name: "+ ROUTE 추가하기" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "저장" }));

    await expect(
      await canvas.findByText("포트 번호는 1-65535 범위여야 합니다."),
    ).toBeInTheDocument();
    await expect(args.onUpdate).not.toHaveBeenCalled();
  },
};

export const Empty: Story = {
  args: {
    endpoints: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByPlaceholderText("URL")).not.toBeInTheDocument();
  },
};
