/** @jsxImportSource @emotion/react */
import { useState, useRef, useEffect, useCallback, useId } from "react";
import * as S from "./Tooltip.styles";
import type { TooltipProps } from "./Tooltip.types";

type TimerId = ReturnType<typeof setTimeout>;

/**
 * Tooltip 컴포넌트
 *
 * ```tsx
 * // 아이콘·텍스트처럼 포커스를 받지 않는 요소는 툴팁이 버튼으로 감싸 줍니다.
 * <Tooltip content="이것은 도움말입니다">
 *   <InfoIcon size={18} />
 * </Tooltip>
 *
 * // 버튼처럼 스스로 포커스를 받는 요소는 interactiveChild로 감싸지 않게 합니다.
 * <Tooltip content="저장소 목록을 불러옵니다" interactiveChild>
 *   <Button_square>불러오기</Button_square>
 * </Tooltip>
 * ```
 */
const Tooltip = ({
  content,
  children,
  position = "top",
  className,
  delayShow = 200,
  delayHide = 100,
  enableTouch = true,
  interactiveChild = false,
}: TooltipProps) => {
  const tooltipId = useId();
  const [isVisible, setIsVisible] = useState(false);
  const [adjustedPosition, setAdjustedPosition] =
    useState<TooltipProps["position"]>(position);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const showTimeoutRef = useRef<TimerId | null>(null);
  const hideTimeoutRef = useRef<TimerId | null>(null);

  const adjustPosition = useCallback(() => {
    if (!containerRef.current || !popoverRef.current) return;

    const popoverRect = popoverRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const offset = 16;

    let finalPosition = position;

    if (position === "top" || position === "bottom") {
      if (popoverRect.left < offset) {
        finalPosition = position;
      } else if (popoverRect.right > viewportWidth - offset) {
        finalPosition = position;
      }

      if (position === "top" && popoverRect.top < offset) {
        finalPosition = "bottom";
      } else if (
        position === "bottom" &&
        popoverRect.bottom > viewportHeight - offset
      ) {
        finalPosition = "top";
      }
    } else if (position === "left" || position === "right") {
      if (position === "left" && popoverRect.left < offset) {
        finalPosition = "right";
      } else if (
        position === "right" &&
        popoverRect.right > viewportWidth - offset
      ) {
        finalPosition = "left";
      }
    }

    setAdjustedPosition(finalPosition);
  }, [position]);

  const showTooltip = useCallback(() => {
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    showTimeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      requestAnimationFrame(() => {
        adjustPosition();
      });
    }, delayShow);
  }, [delayShow, adjustPosition]);

  const hideTooltip = useCallback(() => {
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    hideTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, delayHide);
  }, [delayHide]);

  const handleMouseEnter = () => {
    showTooltip();
  };

  const handleMouseLeave = () => {
    hideTooltip();
  };

  const handleFocus = () => {
    showTooltip();
  };

  const handleBlur = () => {
    hideTooltip();
  };

  const handleTouchStart = useCallback(() => {
    if (!enableTouch) return;

    setIsVisible((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          adjustPosition();
        });
      }
      return next;
    });
  }, [enableTouch, adjustPosition]);

  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  return (
    // focus/blur는 버블링되므로 컨테이너에서 받으면 안쪽 버튼(interactiveChild)의 포커스도 처리됩니다.
    <S.TooltipContainer
      ref={containerRef}
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {interactiveChild ? (
        <S.TooltipTrigger as="span">{children}</S.TooltipTrigger>
      ) : (
        <S.TooltipTrigger
          type="button"
          tabIndex={0}
          aria-label={typeof content === "string" ? content : "추가 정보"}
          aria-describedby={isVisible ? tooltipId : undefined}
        >
          {children}
        </S.TooltipTrigger>
      )}

      {isVisible && (
        <S.TooltipPopover
          ref={popoverRef}
          $position={adjustedPosition || position}
          $isVisible={isVisible}
          id={tooltipId}
          role="tooltip"
        >
          <S.TooltipContent>
            <S.TooltipText>{content}</S.TooltipText>
          </S.TooltipContent>
        </S.TooltipPopover>
      )}
    </S.TooltipContainer>
  );
};

export { Tooltip };
export type { TooltipProps };
