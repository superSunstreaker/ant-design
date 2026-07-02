import * as React from 'react';
import { useMemo, useRef } from 'react';
import CSSMotion from '@rc-component/motion';
import { clsx } from 'clsx';

import type { PresetStatusColorType } from '../_util/colors';
import { isPresetColor } from '../_util/colors';
import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNonNullable, isNumber, isPlainObject, isReactRenderable, isString } from '../_util/is';
import { cloneElement } from '../_util/reactNode';
import type { LiteralUnion } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import type { SizeType } from '../config-provider/SizeContext';
import type { PresetColorKey } from '../theme/internal';
import ScrollNumber from './ScrollNumber';
import useStyle from './style';

export type BadgeSemanticType = {
  classNames?: {
    root?: string;
    indicator?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    indicator?: React.CSSProperties;
  };
};

export type BadgeSemanticAllType = GenerateSemantic<BadgeSemanticType, BadgeProps>;

/**
 * @summary Badge 徽标数 - 图标右上角的圆形徽标数字
 * @attr {React.ReactNode} count - 展示的数字，大于 overflowCount 时显示为 `${overflowCount}+`，为 0 时隐藏
 * @attr {boolean} showZero - 当数值为 0 时，是否展示 Badge，默认 false
 * @attr {number} overflowCount - 展示封顶的数字值，默认 99
 * @attr {boolean} dot - 不展示数字，只有一个小红点，默认 false
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {string} scrollNumberPrefixCls - 设置滚动数字的伪类前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 自定义根元素的类名
 * @attr {PresetStatusColorType} status - 设置 Badge 为状态点，可选 success / processing / default / error / warning
 * @attr {LiteralUnion<PresetColorKey>} color - 自定义小圆点的颜色
 * @attr {React.ReactNode} text - 在设置了 status 的前提下有效，设置状态点的文本
 * @attr {Exclude<SizeType, 'large'> | 'default'} size - 在设置了 count 的前提下有效，设置小圆点的大小，可选 medium / small（default 已废弃，请使用 medium）
 * @attr {[number | string, number | string]} offset - 设置状态点的位置偏移
 * @attr {string | null | false} title - 设置鼠标放在状态点上时显示的文字。设置为 null 或 false 时移除原生 tooltip
 * @attr {React.ReactNode} children - 子元素
 * @attr {BadgeSemanticAllType['classNamesAndFn']} classNames - 自定义组件内部各语义化结构的类名
 * @attr {BadgeSemanticAllType['stylesAndFn']} styles - 自定义组件内部各语义化结构的内联样式
 */
export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'title'> {
  /** Number to show in badge */
  count?: React.ReactNode;
  showZero?: boolean;
  /** Max count to show */
  overflowCount?: number;
  /** Whether to show red dot without number */
  dot?: boolean;
  style?: React.CSSProperties;
  prefixCls?: string;
  scrollNumberPrefixCls?: string;
  className?: string;
  rootClassName?: string;
  status?: PresetStatusColorType;
  color?: LiteralUnion<PresetColorKey>;
  text?: React.ReactNode;
  /**
   * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
   */
  size?: Exclude<SizeType, 'large'> | 'default';
  offset?: [number | string, number | string];
  title?: string | null | false;
  children?: React.ReactNode;
  classNames?: BadgeSemanticAllType['classNamesAndFn'];
  styles?: BadgeSemanticAllType['stylesAndFn'];
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    scrollNumberPrefixCls: customizeScrollNumberPrefixCls,
    children,
    status,
    text,
    color,
    count = null,
    overflowCount = 99,
    dot = false,
    size = 'medium',
    title,
    offset,
    style,
    className,
    rootClassName,
    classNames,
    styles,
    showZero = false,
    ...restProps
  } = props;
  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('badge');

  const prefixCls = getPrefixCls('badge', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Badge');
    warning.deprecated(size !== 'default', 'size="default"', 'size="medium"');
  }

  // =========== Merged Props for Semantic ===========
  const mergedProps: BadgeProps = {
    ...props,
    overflowCount,
    size,
    dot,
    showZero,
  };

  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [contextClassNames, classNames],
    [contextStyles, styles],
    {
      props: mergedProps,
    },
  );

  // ================================ Misc ================================
  const numberedDisplayCount = (
    (count as number) > (overflowCount as number) ? `${overflowCount}+` : count
  ) as string | number | null;

  const isZero =
    numberedDisplayCount === '0' || numberedDisplayCount === 0 || text === '0' || text === 0;

  const ignoreCount = count === null || (isZero && !showZero);

  const hasStatus = (isNonNullable(status) || isNonNullable(color)) && ignoreCount;

  const hasStatusValue = isNonNullable(status) || !isZero;

  const showAsDot = dot && !isZero;

  const mergedCount = showAsDot ? '' : numberedDisplayCount;

  const isHidden = useMemo(() => {
    const isEmpty = !isReactRenderable(mergedCount) && !isReactRenderable(text);
    return (isEmpty || (isZero && !showZero)) && !showAsDot;
  }, [mergedCount, isZero, showZero, showAsDot, text]);

  // Count should be cache in case hidden change it
  const countRef = useRef(count);
  if (!isHidden) {
    countRef.current = count;
  }
  const livingCount = countRef.current;

  // We need cache count since remove motion should not change count display
  const displayCountRef = useRef(mergedCount);
  if (!isHidden) {
    displayCountRef.current = mergedCount;
  }
  const displayCount = displayCountRef.current;

  // We will cache the dot status to avoid shaking on leaved motion
  const isDotRef = useRef(showAsDot);
  if (!isHidden) {
    isDotRef.current = showAsDot;
  }

  // =============================== Styles ===============================
  const mergedStyle = useMemo<React.CSSProperties>(() => {
    if (!offset) {
      return { ...contextStyle, ...style };
    }

    const horizontalOffset = Number.parseInt(offset[0] as string, 10);

    const offsetStyle: React.CSSProperties = {
      marginTop: offset[1],
      insetInlineEnd: -horizontalOffset,
    };

    return { ...offsetStyle, ...contextStyle, ...style };
  }, [offset, style, contextStyle]);

  // =============================== Render ===============================
  // >>> Title
  const fallbackTitleNode =
    isString(livingCount) || isNumber(livingCount) ? livingCount : undefined;
  const titleNode = title === null || title === false ? undefined : (title ?? fallbackTitleNode);

  // >>> Status Text
  const showStatusTextNode = !isHidden && (text === 0 ? showZero : !!text && text !== true);
  const statusTextNode = !showStatusTextNode ? null : (
    <span className={`${prefixCls}-status-text`}>{text}</span>
  );

  // >>> Display Component
  const displayNode = isPlainObject(livingCount)
    ? cloneElement(livingCount, (oriProps) => ({
        style: { ...mergedStyle, ...oriProps.style },
      }))
    : undefined;

  // InternalColor
  const isInternalColor = isPresetColor(color, false);

  // Shared styles
  const statusCls = clsx(mergedClassNames.indicator, {
    [`${prefixCls}-status-dot`]: hasStatus,
    [`${prefixCls}-status-${status}`]: !!status,
    [`${prefixCls}-color-${color}`]: isInternalColor,
  });

  const statusStyle: React.CSSProperties = {};
  if (color && !isInternalColor) {
    statusStyle.color = color;
    statusStyle.background = color;
  }

  const badgeClassName = clsx(
    prefixCls,
    {
      [`${prefixCls}-status`]: hasStatus,
      [`${prefixCls}-not-a-wrapper`]: !children,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    className,
    rootClassName,
    contextClassName,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  // <Badge status="success" />
  if (!children && hasStatus && (text || hasStatusValue || !ignoreCount)) {
    const statusTextColor = mergedStyle.color;
    return (
      <span
        ref={ref}
        {...restProps}
        className={badgeClassName}
        style={{ ...mergedStyles.root, ...mergedStyle }}
      >
        <span className={statusCls} style={{ ...mergedStyles.indicator, ...statusStyle }} />
        {showStatusTextNode && (
          <span style={{ color: statusTextColor }} className={`${prefixCls}-status-text`}>
            {text}
          </span>
        )}
      </span>
    );
  }

  return (
    <span ref={ref} {...restProps} className={badgeClassName} style={mergedStyles.root}>
      {children}
      <CSSMotion
        visible={!isHidden}
        motionName={`${prefixCls}-zoom`}
        motionAppear={false}
        motionDeadline={1000}
      >
        {({ className: motionClassName }) => {
          const scrollNumberPrefixCls = getPrefixCls(
            'scroll-number',
            customizeScrollNumberPrefixCls,
          );

          const isDot = isDotRef.current;

          const scrollNumberCls = clsx(mergedClassNames.indicator, {
            [`${prefixCls}-dot`]: isDot,
            [`${prefixCls}-count`]: !isDot,
            [`${prefixCls}-count-sm`]: size === 'small',
            [`${prefixCls}-multiple-words`]:
              !isDot && displayCount && displayCount.toString().length > 1,
            [`${prefixCls}-status-${status}`]: !!status,
            [`${prefixCls}-color-${color}`]: isInternalColor,
          });

          let scrollNumberStyle: React.CSSProperties = {
            ...mergedStyles.indicator,
            ...mergedStyle,
          };

          if (color && !isInternalColor) {
            scrollNumberStyle = scrollNumberStyle || {};
            scrollNumberStyle.background = color;
          }

          return (
            <ScrollNumber
              prefixCls={scrollNumberPrefixCls}
              show={!isHidden}
              motionClassName={motionClassName}
              className={scrollNumberCls}
              count={displayCount}
              title={titleNode}
              style={scrollNumberStyle}
              key="scrollNumber"
            >
              {displayNode}
            </ScrollNumber>
          );
        }}
      </CSSMotion>
      {statusTextNode}
    </span>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Badge.displayName = 'Badge';
}

export default Badge;
