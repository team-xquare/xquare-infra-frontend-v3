import { mocked } from "storybook/test";
import {
  getSelectedTeam,
  saveSelectedTeam,
  type SelectedTeamInfo,
} from "@xquare/utils";

/**
 * 선택된 팀 저장소(`getSelectedTeam` / `saveSelectedTeam`)를 localStorage 대신
 * 메모리에서 동작하게 합니다. 스토리의 `beforeEach`에서 호출합니다.
 */
export const mockSelectedTeam = (initial: SelectedTeamInfo | null = null) => {
  let current = initial;
  mocked(getSelectedTeam).mockImplementation(() => current);
  mocked(saveSelectedTeam).mockImplementation((team) => {
    current = team;
  });
};
