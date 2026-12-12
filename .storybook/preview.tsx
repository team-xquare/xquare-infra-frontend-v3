import type { Decorator, Preview } from "@storybook/react-vite";
import { Global } from "@emotion/react";
import { MemoryRouter } from "react-router-dom";
import { sb } from "storybook/test";

import { Xquare_colors } from "../modules/xquare-user-interfaces/src/styles/colors";
// 앱과 같은 reset + Pretendard 폰트를 사용합니다.
import globalStyles from "../applications/xquare-user-application/src/styles/global";

/**
 * API 목킹: UI 컴포넌트(와 그 안에서 쓰는 @xquare/hooks)가 호출하는 @xquare/utils 함수의
 * 원본 파일을 spy 모듈로 교체합니다. 스토리에서 `mocked(함수).mockResolvedValue(...)`로
 * 응답을 지정하고, 지정하지 않은 함수는 실제 구현이 실행됩니다. 목은 스토리마다 초기화됩니다.
 *
 * - 배럴(`xquare-utils/index.ts`)은 `export type { ... } from` 재export 때문에
 *   Storybook 자동 목킹이 깨지므로, 배럴이 다시 내보내는 원본 파일을 직접 등록합니다.
 * - UI 컴포넌트가 새 API를 쓰게 되면 그 함수가 정의된 파일을 여기에 추가합니다.
 * - 사용법은 Introduction 문서의 "API 목킹"을 참고하세요.
 */
sb.mock(import("../modules/xquare-utils/src/notice/list.ts"), { spy: true });
sb.mock(import("../modules/xquare-utils/src/user/info.ts"), { spy: true });
sb.mock(import("../modules/xquare-utils/src/teams/create.ts"), { spy: true });
sb.mock(import("../modules/xquare-utils/src/teams/storage.ts"), { spy: true });
sb.mock(import("../modules/xquare-utils/src/environment/get.ts"), {
  spy: true,
});
sb.mock(import("../modules/xquare-utils/src/environment/update.ts"), {
  spy: true,
});
sb.mock(import("../modules/xquare-utils/src/environment/delete.ts"), {
  spy: true,
});

/**
 * useNavigate, Link, useLocation을 쓰는 컴포넌트를 위해 모든 스토리를 MemoryRouter로 감쌉니다.
 * 스토리별 시작 경로는 `parameters.router.initialEntries`로 바꿀 수 있습니다.
 */
const withRouter: Decorator = (Story, { parameters }) => (
  <MemoryRouter initialEntries={parameters.router?.initialEntries ?? ["/"]}>
    <Story />
  </MemoryRouter>
);

const withGlobalStyles: Decorator = (Story) => (
  <>
    <Global styles={globalStyles} />
    <Story />
  </>
);

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [withRouter, withGlobalStyles],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        white: { name: "White", value: Xquare_colors.white as string },
        gray: {
          name: "Gray 300",
          value: (Xquare_colors.gray as Record<number, string>)[300],
        },
        dark: {
          name: "Purple 700",
          value: (Xquare_colors.purple as Record<number, string>)[700],
        },
      },
    },
    options: {
      storySort: {
        order: ["Introduction", "Foundations", "Components", "*"],
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
    actions: {
      argTypesRegex: "^on[A-Z].*",
    },
  },
  initialGlobals: {
    backgrounds: { value: "white" },
  },
};

export default preview;
