import * as React from 'react';
import { pickAttrs } from '@rc-component/util';
import { clsx } from 'clsx';

import type { HTMLAriaDataAttributes } from '../_util/aria-data-attrs';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import Skeleton from '../skeleton';
import StatisticNumber from './Number';
import useStyle from './style';
import type { FormatConfig, valueType } from './utils';

export type StatisticSemanticType = {
  classNames?: {
    root?: string;
    content?: string;
    value?: string /* 👈 6.4.0+ */;
    title?: string;
    header?: string;
    prefix?: string;
    suffix?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    content?: React.CSSProperties;
    value?: React.CSSProperties /* 👈 6.4.0+ */;
    title?: React.CSSProperties;
    header?: React.CSSProperties;
    prefix?: React.CSSProperties;
    suffix?: React.CSSProperties;
  };
};

export type StatisticSemanticAllType = GenerateSemantic<StatisticSemanticType, StatisticProps>;

export interface StatisticRef {
  nativeElement: HTMLDivElement;
}

/**
 * @summary Statistic 统计数值 - 展示统计数值
 * @attr {valueType} value - 数值内容
 * @attr {React.ReactNode} title - 数值的标题
 * @attr {React.ReactNode} prefix - 设置数值的前缀
 * @attr {React.ReactNode} suffix - 设置数值的后缀
 * @attr {(value) => ReactNode} formatter - 自定义数值展示
 * @attr {number} precision - 数值精度
 * @attr {string} decimalSeparator - 设置小数点，默认 .
 * @attr {string} groupSeparator - 设置千分位标识符，默认 ,
 * @attr {boolean} loading - 数值是否加载中，默认 false
 * @attr {(node: React.ReactNode) => React.ReactNode} valueRender - 自定义渲染数值节点
 * @attr {React.CSSProperties} valueStyle - 设置数值区域的样式，已废弃，请使用 styles.content
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {object} classNames - 语义化 className 配置，支持对象或函数
 * @attr {object} styles - 语义化 style 配置，支持对象或函数
 * @event {React.MouseEventHandler<HTMLDivElement>} onMouseEnter - 鼠标移入时触发
 * @event {React.MouseEventHandler<HTMLDivElement>} onMouseLeave - 鼠标移出时触发
 */
interface StatisticReactProps extends FormatConfig {
  prefixCls?: string;
  className?: string;
  classNames?: StatisticSemanticAllType['classNamesAndFn'];
  styles?: StatisticSemanticAllType['stylesAndFn'];
  rootClassName?: string;
  style?: React.CSSProperties;
  value?: valueType;
  /** @deprecated Please use `styles.content` instead */
  valueStyle?: React.CSSProperties;
  valueRender?: (node: React.ReactNode) => React.ReactNode;
  title?: React.ReactNode;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  loading?: boolean;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
}

export type StatisticProps = HTMLAriaDataAttributes & StatisticReactProps;

const Statistic = React.forwardRef<StatisticRef, StatisticProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    style,
    valueStyle,
    value = 0,
    title,
    valueRender,
    prefix,
    suffix,
    loading = false,
    /* --- FormatConfig starts --- */
    formatter,
    precision,
    decimalSeparator = '.',
    groupSeparator = ',',
    /* --- FormatConfig starts --- */
    onMouseEnter,
    onMouseLeave,
    styles,
    classNames,
    ...rest
  } = props;

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('statistic');

  const prefixCls = getPrefixCls('statistic', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const mergedProps: StatisticProps = {
    ...props,
    decimalSeparator,
    groupSeparator,
    loading,
    value,
  };
  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    StatisticSemanticAllType['classNames'],
    StatisticSemanticAllType['styles'],
    StatisticProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  // ============================= Warning ==============================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Statistic');

    [['valueStyle', 'styles.content']].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });
  }

  const rootClassNames = clsx(
    prefixCls,
    {
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    contextClassName,
    className,
    rootClassName,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  const headerClassNames = clsx(`${prefixCls}-header`, mergedClassNames.header);

  const titleClassNames = clsx(`${prefixCls}-title`, mergedClassNames.title);

  const contentClassNames = clsx(`${prefixCls}-content`, mergedClassNames.content);

  const valueClassNames = clsx(`${prefixCls}-content-value`, mergedClassNames.value);

  const prefixClassNames = clsx(`${prefixCls}-content-prefix`, mergedClassNames.prefix);

  const suffixClassNames = clsx(`${prefixCls}-content-suffix`, mergedClassNames.suffix);

  const valueNode = (
    <StatisticNumber
      decimalSeparator={decimalSeparator}
      groupSeparator={groupSeparator}
      prefixCls={prefixCls}
      formatter={formatter}
      precision={precision}
      value={value}
      className={valueClassNames}
      style={mergedStyles.value}
    />
  );

  const internalRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: internalRef.current!,
  }));

  const restProps = pickAttrs(rest, { aria: true, data: true });

  return (
    <div
      {...restProps}
      className={rootClassNames}
      style={mergedStyles.root}
      ref={internalRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {title && (
        <div className={headerClassNames} style={mergedStyles.header}>
          <div className={titleClassNames} style={mergedStyles.title}>
            {title}
          </div>
        </div>
      )}
      <Skeleton paragraph={false} loading={loading} className={`${prefixCls}-skeleton`} active>
        <div className={contentClassNames} style={{ ...valueStyle, ...mergedStyles.content }}>
          {prefix && (
            <span className={prefixClassNames} style={mergedStyles.prefix}>
              {prefix}
            </span>
          )}
          {isFunction(valueRender) ? valueRender(valueNode) : valueNode}
          {suffix && (
            <span className={suffixClassNames} style={mergedStyles.suffix}>
              {suffix}
            </span>
          )}
        </div>
      </Skeleton>
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Statistic.displayName = 'Statistic';
}

export default Statistic;
