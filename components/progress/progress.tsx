import * as React from 'react';
import { FastColor } from '@ant-design/fast-color';
import CheckCircleFilled from '@ant-design/icons/CheckCircleFilled';
import CheckOutlined from '@ant-design/icons/CheckOutlined';
import CloseCircleFilled from '@ant-design/icons/CloseCircleFilled';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import type { SizeType } from '../config-provider/SizeContext';
import Circle from './Circle';
import Line from './Line';
import Steps from './Steps';
import useStyle from './style';
import { getSize, getSuccessPercent, validProgress } from './utils';

export type ProgressSemanticType = {
  classNames?: {
    root?: string;
    body?: string;
    rail?: string;
    track?: string;
    indicator?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    body?: React.CSSProperties;
    rail?: React.CSSProperties;
    track?: React.CSSProperties;
    indicator?: React.CSSProperties;
  };
};

export type ProgressSemanticAllType = GenerateSemantic<ProgressSemanticType, ProgressProps>;

export const ProgressTypes = ['line', 'circle', 'dashboard'] as const;
export type ProgressType = (typeof ProgressTypes)[number];
const ProgressStatuses = ['normal', 'exception', 'active', 'success'] as const;
/**
 * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
 */
export type ProgressSize = Exclude<SizeType, 'large'> | 'default';
export type StringGradients = Record<string, string>;
type FromToGradients = { from: string; to: string };
export type ProgressGradient = { direction?: string } & (StringGradients | FromToGradients);
export interface PercentPositionType {
  align?: 'start' | 'center' | 'end';
  type?: 'inner' | 'outer';
}

export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}

export type ProgressAriaProps = Pick<React.AriaAttributes, 'aria-label' | 'aria-labelledby'>;

export type GapPlacement = 'top' | 'bottom' | 'start' | 'end';

export type GapPosition = 'top' | 'bottom' | 'left' | 'right';

/**
 * @summary Progress 进度条 - 展示操作的当前进度
 * @attr {string} prefixCls - 样式前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点类名
 * @attr {ProgressSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {ProgressSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {ProgressType} type - 类型，可选 line / circle / dashboard，默认 line
 * @attr {number} percent - 百分比，默认 0
 * @attr {function} format - 内容的模板函数，参数为 percent 和 successPercent，默认 (percent) => percent + '%'
 * @attr {'normal' | 'exception' | 'active' | 'success'} status - 状态，可选 success / exception / normal / active（仅限 line）
 * @attr {boolean} showInfo - 是否显示进度数值或状态图标，默认 true
 * @attr {number} strokeWidth - 进度条线的宽度
 * @attr {'butt' | 'square' | 'round'} strokeLinecap - 进度条的样式，默认 round
 * @attr {string | string[] | ProgressGradient} strokeColor - 进度条的色彩
 * @attr {string} trailColor - 未完成的分段的颜色（已废弃，请使用 railColor）
 * @attr {string} railColor - 未完成的分段的颜色
 * @attr {number} width - 宽度（已废弃，请使用 size）
 * @attr {SuccessProps} success - 成功进度条相关配置
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {number} gapDegree - 仪表盘进度条缺口角度，可取值 0 ~ 295
 * @attr {GapPlacement} gapPlacement - 仪表盘进度条缺口位置，可选 top / bottom / start / end
 * @attr {GapPosition} gapPosition - 仪表盘进度条缺口位置（已废弃，请使用 gapPlacement）
 * @attr {number | [number | string, number] | ProgressSize | { width?: number; height?: number }} size - 进度条的尺寸，默认 medium
 * @attr {number | { count: number; gap: number }} steps - 进度条总共步数
 * @attr {PercentPositionType} percentPosition - 进度数值位置，默认 { align: 'end', type: 'outer' }
 * @attr {React.ReactNode} children - 子元素
 * @attr {(step: number) => number} rounding - 用于四舍五入数值的函数
 */
export interface ProgressProps extends ProgressAriaProps {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  classNames?: ProgressSemanticAllType['classNamesAndFn'];
  styles?: ProgressSemanticAllType['stylesAndFn'];

  type?: ProgressType;
  percent?: number;
  format?: (percent?: number, successPercent?: number) => React.ReactNode;
  status?: (typeof ProgressStatuses)[number];
  showInfo?: boolean;
  strokeWidth?: number;
  strokeLinecap?: 'butt' | 'square' | 'round';
  strokeColor?: string | string[] | ProgressGradient;
  /** @deprecated Please use `railColor` instead */
  trailColor?: string;
  railColor?: string;
  /** @deprecated Use `size` instead */
  width?: number;
  success?: SuccessProps;
  style?: React.CSSProperties;
  gapDegree?: number;
  gapPlacement?: GapPlacement;
  /** @deprecated please use `gapPlacement` instead */
  gapPosition?: GapPosition;
  size?: number | [number | string, number] | ProgressSize | { width?: number; height?: number };
  steps?: number | { count: number; gap: number };
  percentPosition?: PercentPositionType;
  children?: React.ReactNode;
  rounding?: (step: number) => number;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    classNames,
    styles,
    steps,
    strokeColor,
    percent = 0,
    size = 'medium',
    showInfo = true,
    type = 'line',
    status,
    format,
    style,
    percentPosition = {},
    ...restProps
  } = props;

  // ========================= MISC =========================
  const { align: infoAlign = 'end', type: infoPosition = 'outer' } = percentPosition;
  const strokeColorNotArray = Array.isArray(strokeColor) ? strokeColor[0] : strokeColor;
  const strokeColorNotGradient =
    typeof strokeColor === 'string' || Array.isArray(strokeColor) ? strokeColor : undefined;
  const strokeColorIsBright = React.useMemo(() => {
    if (strokeColorNotArray) {
      const color =
        typeof strokeColorNotArray === 'string'
          ? strokeColorNotArray
          : Object.values(strokeColorNotArray)[0];
      return new FastColor(color).isLight();
    }
    return false;
  }, [strokeColor]);

  const percentNumber = React.useMemo<number>(() => {
    const successPercent = getSuccessPercent(props);
    return Number.parseInt(
      successPercent !== undefined ? (successPercent ?? 0)?.toString() : (percent ?? 0)?.toString(),
      10,
    );
  }, [percent, props.success]);

  const progressStatus = React.useMemo<(typeof ProgressStatuses)[number]>(() => {
    if (!ProgressStatuses.includes(status!) && percentNumber >= 100) {
      return 'success';
    }
    return status || 'normal';
  }, [status, percentNumber]);

  // ======================= Context ========================
  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('progress');

  const prefixCls = getPrefixCls('progress', customizePrefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls);

  const mergedProps: ProgressProps = {
    ...props,
    percent,
    type,
    size,
    showInfo,
    percentPosition,
  };

  // ======================== Styles ========================
  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    ProgressSemanticAllType['classNames'],
    ProgressSemanticAllType['styles'],
    ProgressProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  // ========================= Info =========================
  const isLineType = type === 'line';
  const isPureLineType = isLineType && !steps;
  const progressInfo = React.useMemo<React.ReactNode>(() => {
    if (!showInfo) {
      return null;
    }
    const successPercent = getSuccessPercent(props);
    let text: React.ReactNode;
    const textFormatter = format || ((number) => `${number}%`);
    const isBrightInnerColor = isLineType && strokeColorIsBright && infoPosition === 'inner';
    if (
      infoPosition === 'inner' ||
      format ||
      (progressStatus !== 'exception' && progressStatus !== 'success')
    ) {
      text = textFormatter(validProgress(percent), validProgress(successPercent));
    } else if (progressStatus === 'exception') {
      text = isLineType ? <CloseCircleFilled /> : <CloseOutlined />;
    } else if (progressStatus === 'success') {
      text = isLineType ? <CheckCircleFilled /> : <CheckOutlined />;
    }

    return (
      <span
        className={clsx(
          `${prefixCls}-indicator`,
          {
            [`${prefixCls}-indicator-bright`]: isBrightInnerColor,
            [`${prefixCls}-indicator-${infoAlign}`]: isPureLineType,
            [`${prefixCls}-indicator-${infoPosition}`]: isPureLineType,
          },
          mergedClassNames.indicator,
        )}
        style={mergedStyles.indicator}
        title={typeof text === 'string' ? text : undefined}
      >
        {text}
      </span>
    );
  }, [
    showInfo,
    percent,
    percentNumber,
    progressStatus,
    type,
    prefixCls,
    format,
    isLineType,
    strokeColorIsBright,
    infoPosition,
    infoAlign,
    isPureLineType,
    mergedClassNames.indicator,
    mergedStyles.indicator,
  ]);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Progress');
    [
      ['width', 'size'],
      ['trailColor', 'railColor'],
      ['gapPosition', 'gapPlacement'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });

    if (type === 'circle' || type === 'dashboard') {
      if (Array.isArray(size)) {
        warning(
          false,
          'usage',
          'Type "circle" and "dashboard" do not accept array as `size`, please use number or preset size instead.',
        );
      } else if (isPlainObject(size)) {
        warning(
          false,
          'usage',
          'Type "circle" and "dashboard" do not accept object as `size`, please use number or preset size instead.',
        );
      }
    }

    warning.deprecated(size !== 'default', 'size="default"', 'size="medium"');
  }

  // ======================== Render ========================
  const sharedProps = {
    ...props,
    classNames: mergedClassNames,
    styles: mergedStyles,
  };

  let progress: React.ReactNode;
  // Render progress shape
  if (type === 'line') {
    progress = steps ? (
      <Steps
        {...sharedProps}
        strokeColor={strokeColorNotGradient}
        prefixCls={prefixCls}
        steps={isPlainObject(steps) ? steps.count : steps}
      >
        {progressInfo}
      </Steps>
    ) : (
      <Line
        {...sharedProps}
        strokeColor={strokeColorNotArray}
        prefixCls={prefixCls}
        direction={direction}
        percentPosition={{
          align: infoAlign,
          type: infoPosition,
        }}
      >
        {progressInfo}
      </Line>
    );
  } else if (type === 'circle' || type === 'dashboard') {
    progress = (
      <Circle
        {...sharedProps}
        strokeColor={strokeColorNotArray}
        prefixCls={prefixCls}
        progressStatus={progressStatus}
      >
        {progressInfo}
      </Circle>
    );
  }

  const classString = clsx(
    prefixCls,
    `${prefixCls}-status-${progressStatus}`,
    {
      [`${prefixCls}-${(type === 'dashboard' && 'circle') || type}`]: type !== 'line',
      [`${prefixCls}-inline-circle`]: type === 'circle' && getSize(size, 'circle')[0] <= 20,
      [`${prefixCls}-line`]: isPureLineType,
      [`${prefixCls}-line-align-${infoAlign}`]: isPureLineType,
      [`${prefixCls}-line-position-${infoPosition}`]: isPureLineType,
      [`${prefixCls}-steps`]: steps,
      [`${prefixCls}-show-info`]: showInfo,
      [`${prefixCls}-small`]: size === 'small',
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    contextClassName,
    className,
    rootClassName,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  return (
    <div
      ref={ref}
      style={mergedStyles.root}
      className={classString}
      role="progressbar"
      aria-valuenow={percentNumber}
      aria-valuemin={0}
      aria-valuemax={100}
      {...omit(restProps, [
        'railColor',
        'trailColor',
        'strokeWidth',
        'width',
        'gapDegree',
        'gapPosition',
        'gapPlacement',
        'strokeLinecap',
        'success',
      ])}
    >
      {progress}
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Progress.displayName = 'Progress';
}

export default Progress;
