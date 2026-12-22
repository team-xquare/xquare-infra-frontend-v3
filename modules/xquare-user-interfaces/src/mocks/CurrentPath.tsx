import { useLocation } from "react-router-dom";

/**
 * 스토리 하단에 현재 라우터 경로를 보여줍니다.
 * `useNavigate`로 이동하는 컴포넌트에서 이동한 경로를 확인할 때 데코레이터로 함께 렌더링합니다.
 */
export function CurrentPath() {
  const { pathname } = useLocation();
  return (
    <p
      data-testid="current-path"
      style={{ marginTop: 16, fontSize: 12, color: "#666666" }}
    >
      현재 경로: <code>{pathname}</code>
    </p>
  );
}
