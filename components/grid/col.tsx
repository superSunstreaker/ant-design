import * as React from 'react';
import { clsx } from 'clsx';

import { isNonNullable, isNumber, isPlainObject } from '../_util/is';
import { responsiveArrayReversed } from '../_util/responsiveObserver';
import type { Breakpoint } from '../_util/responsiveObserver';
import type { LiteralUnion } from '../_util/type';
import { ConfigContext } from '../config-provider';
import { genCssVar } from '../theme/util/genStyleUtils';
import RowContext from './RowContext';
import { useColStyle } from './style';

// https://github.com/ant-design/ant-design/issues/14324
type ColSpanType = number | string;

type FlexType = number | LiteralUnion<'none' | 'auto'>;

export interface ColSize {
  flex?: FlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
}

/**
 * @summary Col 栅格列 - 24 栅格系统中的列容器，用于放置内容
 * @attr {FlexType} flex - flex 布局属性，可为数字或字符串
 * @attr {ColSpanType} span - 栅格占位格数，为 0 时相当于 display: none
 * @attr {ColSpanType} order - 栅格顺序，默认 0
 * @attr {ColSpanType} offset - 栅格左侧的间隔格数，间隔内不可以有栅格，默认 0
 * @attr {ColSpanType} push - 栅格向右移动格数，默认 0
 * @attr {ColSpanType} pull - 栅格向左移动格数，默认 0
 * @attr {ColSpanType | ColSize} xs - 窗口宽度 < 576px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} sm - 窗口宽度 >= 576px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} md - 窗口宽度 >= 768px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} lg - 窗口宽度 >= 992px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} xl - 窗口宽度 >= 1200px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} xxl - 窗口宽度 >= 1600px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {ColSpanType | ColSize} xxxl - 窗口宽度 >= 1920px 响应式栅格，可为栅格数或包含其他属性的对象
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {React.HTMLAttributes<HTMLDivElement>} className - 自定义容器类名
 * @attr {React.CSSProperties} style - 自定义容器样式
 */
export interface ColProps
  extends React.HTMLAttributes<HTMLDivElement>,
    Partial<Record<Breakpoint, ColSpanType | ColSize>> {
  flex?: FlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
  prefixCls?: string;
}

function parseFlex(flex: FlexType): string {
  if (flex === 'auto') {
    return '1 1 auto';
  }

  if (isNumber(flex)) {
    return `${flex} ${flex} auto`;
  }

  if (/^\d+(\.\d+)?(px|em|rem|%)$/.test(flex)) {
    return `0 0 ${flex}`;
  }

  return flex;
}

const Col = React.forwardRef<HTMLDivElement, ColProps>((props, ref) => {
  const { getPrefixCls, direction } = React.useContext(ConfigContext);
  const { gutter, wrap } = React.useContext(RowContext);

  const {
    prefixCls: customizePrefixCls,
    span,
    order,
    offset,
    push,
    pull,
    className,
    children,
    flex,
    style,
    ...others
  } = props;

  const prefixCls = getPrefixCls('col', customizePrefixCls);
  const rootPrefixCls = getPrefixCls();

  const [hashId, cssVarCls] = useColStyle(prefixCls);

  const [varName] = genCssVar(rootPrefixCls, 'col');

  // ===================== Size ======================
  const sizeStyle: Record<string, string> = {};

  let sizeClassObj: Record<string, boolean | ColSpanType> = {};
  responsiveArrayReversed.forEach((size) => {
    let sizeProps: ColSize = {};
    const propSize = props[size];
    if (isNumber(propSize)) {
      sizeProps.span = propSize;
    } else if (isPlainObject(propSize)) {
      sizeProps = propSize || {};
    }

    delete others[size];

    sizeClassObj = {
      ...sizeClassObj,
      [`${prefixCls}-${size}-${sizeProps.span}`]: isNonNullable(sizeProps.span),
      [`${prefixCls}-${size}-order-${sizeProps.order}`]: sizeProps.order || sizeProps.order === 0,
      [`${prefixCls}-${size}-offset-${sizeProps.offset}`]:
        sizeProps.offset || sizeProps.offset === 0,
      [`${prefixCls}-${size}-push-${sizeProps.push}`]: sizeProps.push || sizeProps.push === 0,
      [`${prefixCls}-${size}-pull-${sizeProps.pull}`]: sizeProps.pull || sizeProps.pull === 0,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    };

    // Responsive flex layout
    if (sizeProps.flex) {
      sizeClassObj[`${prefixCls}-${size}-flex`] = true;
      sizeStyle[varName(`${size}-flex`)] = parseFlex(sizeProps.flex);
    }
  });

  // ==================== Normal =====================
  const classes = clsx(
    prefixCls,
    {
      [`${prefixCls}-${span}`]: span !== undefined,
      [`${prefixCls}-order-${order}`]: order,
      [`${prefixCls}-offset-${offset}`]: offset,
      [`${prefixCls}-push-${push}`]: push,
      [`${prefixCls}-pull-${pull}`]: pull,
    },
    className,
    sizeClassObj,
    hashId,
    cssVarCls,
  );

  const mergedStyle: React.CSSProperties = {};
  // Horizontal gutter use padding
  if (gutter?.[0]) {
    const horizontalGutter = isNumber(gutter[0]) ? `${gutter[0] / 2}px` : `calc(${gutter[0]} / 2)`;
    mergedStyle.paddingInline = horizontalGutter;
  }

  if (flex) {
    mergedStyle.flex = parseFlex(flex);

    // Hack for Firefox to avoid size issue
    // https://github.com/ant-design/ant-design/pull/20023#issuecomment-564389553
    if (wrap === false && !mergedStyle.minWidth) {
      mergedStyle.minWidth = 0;
    }
  }

  // ==================== Render =====================
  return (
    <div
      {...others}
      style={{ ...mergedStyle, ...style, ...sizeStyle }}
      className={classes}
      ref={ref}
    >
      {children}
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Col.displayName = 'Col';
}

export default Col;
