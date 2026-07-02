import * as React from 'react';
import { clsx } from 'clsx';
import { debounce } from 'throttle-debounce';

import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import Indicator from './Indicator';
import useStyle from './style/index';
import usePercent from './usePercent';

export type SpinIndicator = React.ReactElement<HTMLElement>;

export type SpinSemanticType = {
  classNames?: {
    root?: string;
    section?: string;
    indicator?: string;
    description?: string;

    container?: string;

    /** @deprecated Please use `description` instead */
    tip?: string;
    /** @deprecated Please use `root` instead */
    mask?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    section?: React.CSSProperties;
    indicator?: React.CSSProperties;
    description?: React.CSSProperties;

    container?: React.CSSProperties;

    /** @deprecated Please use `description` instead */
    tip?: React.CSSProperties;
    /** @deprecated Please use `root` instead */
    mask?: React.CSSProperties;
  };
};

export type SpinSemanticAllType = GenerateSemantic<SpinSemanticType, SpinProps>;

/**
 * @summary Spin 加载中 - 用于页面和区块的加载中状态
 * @attr {boolean} spinning - 是否为加载中状态，默认 true
 * @attr {SizeType | 'default'} size - 组件大小，可选值为 small / middle / large，默认 middle
 * @attr {React.ReactNode} tip - 自定义描述文案，已废弃，请使用 description
 * @attr {React.ReactNode} description - 自定义描述文案
 * @attr {number} delay - 延迟显示加载效果的时间（毫秒，防止闪烁）
 * @attr {string} wrapperClassName - 包装器的类属性，已废弃，请使用 classNames.root
 * @attr {SpinIndicator} indicator - 加载指示符
 * @attr {boolean} fullscreen - 显示带有 Spin 组件的背景，默认 false
 * @attr {number | 'auto'} percent - 展示进度，设为 'auto' 时会预估一个永不停止的进度
 * @attr {React.ReactNode} children - 子元素
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 */
export interface SpinProps {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  /** Whether Spin is spinning */
  spinning?: boolean;
  style?: React.CSSProperties;
  /**
   * Note: `default` is deprecated and will be removed in v7, please use `medium` instead.
   */
  size?: SizeType | 'default';
  /** Customize description content when Spin has children */
  /** @deprecated Please use `description` instead */
  tip?: React.ReactNode;
  description?: React.ReactNode;
  /** Specifies a delay in milliseconds for loading state (prevent flush) */
  delay?: number;
  /** The className of wrapper when Spin has children */
  /** @deprecated Please use `classNames.root` instead */
  wrapperClassName?: string;
  /** React node of the spinning indicator */
  indicator?: SpinIndicator;
  children?: React.ReactNode;
  /** Display a backdrop with the `Spin` component */
  fullscreen?: boolean;
  percent?: number | 'auto';
  classNames?: SpinSemanticAllType['classNamesAndFn'];
  styles?: SpinSemanticAllType['stylesAndFn'];
}

export type SpinType = React.FC<SpinProps> & {
  setDefaultIndicator: (indicator: React.ReactNode) => void;
};

// Render indicator
let defaultIndicator: React.ReactNode | undefined;

function shouldDelay(spinning?: boolean, delay?: number): boolean {
  return !!spinning && !!delay && !Number.isNaN(Number(delay));
}

const Spin: SpinType = (props) => {
  const {
    prefixCls: customizePrefixCls,
    spinning: customSpinning = true,
    delay = 0,
    className,
    rootClassName,
    size,
    tip,
    description,
    wrapperClassName,
    style,
    children,
    fullscreen = false,
    indicator,
    percent,
    classNames,
    styles,
    ...restProps
  } = props;

  const {
    getPrefixCls,
    direction,
    indicator: contextIndicator,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('spin');

  const prefixCls = getPrefixCls('spin', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const [spinning, setSpinning] = React.useState<boolean>(
    () => customSpinning && !shouldDelay(customSpinning, delay),
  );

  const mergedPercent = usePercent(spinning, percent);

  React.useEffect(() => {
    if (customSpinning) {
      const showSpinning = debounce(delay, () => {
        setSpinning(true);
      });
      showSpinning();
      return () => {
        showSpinning?.cancel?.();
      };
    }

    setSpinning(false);
  }, [delay, customSpinning]);

  // ======================= Size ======================
  const mergedSize = useSize((ctx) => size ?? ctx);

  // ======================= Description ======================
  const mergedDescription = description ?? tip;

  // =============== Merged Props for Semantic ================
  const mergedProps: SpinProps = {
    ...props,
    size: mergedSize,
    spinning,
    tip: mergedDescription,
    description: mergedDescription,
    fullscreen,
    children,
    percent: mergedPercent,
  };

  // ========================= Style ==========================
  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [contextClassNames, classNames],
    [contextStyles, styles],
    {
      props: mergedProps,
    },
  );

  // ======================== Warning =========================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Spin');

    warning.deprecated(size !== 'default', 'size="default"', 'size="medium"');
    warning.deprecated(!tip, 'tip', 'description');
    warning.deprecated(!wrapperClassName, 'wrapperClassName', 'classNames.root');

    warning.deprecated(
      !(mergedClassNames?.tip || mergedStyles?.tip),
      'classNames.tip and styles.tip',
      'classNames.description and styles.description',
    );
    warning.deprecated(
      !(mergedClassNames?.mask || mergedStyles?.mask),
      'classNames.mask and styles.mask',
      'classNames.root and styles.root',
    );
  }

  // ======================= Indicator ========================
  const mergedIndicator = indicator ?? contextIndicator ?? defaultIndicator;

  // ========================= Render =========================
  const hasChildren = typeof children !== 'undefined';
  const isNested = hasChildren || fullscreen;

  const indicatorNode = (
    <>
      <Indicator
        className={clsx(mergedClassNames.indicator)}
        style={mergedStyles.indicator}
        prefixCls={prefixCls}
        indicator={mergedIndicator}
        percent={mergedPercent}
      />
      {mergedDescription && (
        <div
          className={clsx(
            `${prefixCls}-description`,
            mergedClassNames.tip,
            mergedClassNames.description,
          )}
          style={{
            ...mergedStyles.tip,
            ...mergedStyles.description,
          }}
        >
          {mergedDescription}
        </div>
      )}
    </>
  );

  return (
    <div
      className={clsx(
        prefixCls,
        {
          [`${prefixCls}-sm`]: mergedSize === 'small',
          [`${prefixCls}-lg`]: mergedSize === 'large',
          [`${prefixCls}-spinning`]: spinning,
          [`${prefixCls}-rtl`]: direction === 'rtl',
          [`${prefixCls}-fullscreen`]: fullscreen,
        },
        rootClassName,
        mergedClassNames.root,
        fullscreen && mergedClassNames.mask,
        isNested ? wrapperClassName : [`${prefixCls}-section`, mergedClassNames.section],
        contextClassName,
        className,
        hashId,
        cssVarCls,
      )}
      style={{
        ...mergedStyles.root,
        ...(!isNested ? mergedStyles.section : {}),
        ...(fullscreen ? mergedStyles.mask : {}),
        ...contextStyle,
        ...style,
      }}
      aria-live="polite"
      aria-busy={spinning}
      {...restProps}
    >
      {/* Indicator */}
      {spinning &&
        (isNested ? (
          <div
            className={clsx(`${prefixCls}-section`, mergedClassNames.section)}
            style={mergedStyles.section}
          >
            {indicatorNode}
          </div>
        ) : (
          indicatorNode
        ))}

      {/* Children */}
      {hasChildren && (
        <div
          className={clsx(`${prefixCls}-container`, mergedClassNames.container)}
          style={mergedStyles.container}
        >
          {children}
        </div>
      )}
    </div>
  );
};

Spin.setDefaultIndicator = (indicator: React.ReactNode) => {
  defaultIndicator = indicator;
};

if (process.env.NODE_ENV !== 'production') {
  Spin.displayName = 'Spin';
}

export default Spin;
