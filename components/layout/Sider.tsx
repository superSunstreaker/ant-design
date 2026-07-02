import * as React from 'react';
import { useContext, useEffect, useRef, useState } from 'react';
import BarsOutlined from '@ant-design/icons/BarsOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import type { Breakpoint } from '../_util/responsiveObserver';
import { ConfigContext } from '../config-provider';
import { LayoutContext } from './context';
import useStyle from './style/sider';

const dimensionMaxMap: Record<Breakpoint, string> = {
  xs: '479.98px',
  sm: '575.98px',
  md: '767.98px',
  lg: '991.98px',
  xl: '1199.98px',
  xxl: '1599.98px',
  xxxl: `1839.98px`,
};

const isNumeric = (val: any) =>
  !Number.isNaN(Number.parseFloat(val)) && Number.isFinite(Number(val));

export interface SiderContextProps {
  siderCollapsed?: boolean;
}

export const SiderContext: React.Context<SiderContextProps> = React.createContext({});

export type CollapseType = 'clickTrigger' | 'responsive';

export type SiderTheme = 'light' | 'dark';

export type SiderSemanticType = {
  classNames?: {
    root?: string;
    body?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    body?: React.CSSProperties;
  };
};

export type SiderSemanticAllType = GenerateSemantic<SiderSemanticType, SiderProps>;

/**
 * @summary Layout.Sider 侧边栏 - 布局中的侧边栏，自带默认样式及基本功能
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {boolean} collapsible - 是否可收起，默认 false
 * @attr {boolean} collapsed - 当前收起状态
 * @attr {boolean} defaultCollapsed - 是否默认收起，默认 false
 * @attr {boolean} reverseArrow - 翻转折叠提示箭头的方向，当 Sider 在右边时可以使用，默认 false
 * @attr {React.CSSProperties} zeroWidthTriggerStyle - 指定当 collapsedWidth 为 0 时出现的特殊 trigger 的样式
 * @attr {React.ReactNode} trigger - 自定义 trigger，设置为 null 时隐藏 trigger
 * @attr {number | string} width - 宽度，默认 200
 * @attr {number | string} collapsedWidth - 收缩宽度，设置为 0 会出现特殊 trigger，默认 80
 * @attr {Breakpoint} breakpoint - 触发响应式布局的断点，可选值为 xs / sm / md / lg / xl / xxl / xxxl
 * @attr {SiderTheme} theme - 主题颜色，可选值为 light / dark，默认 dark
 * @attr {SiderSemanticAllType['classNamesAndFn']} classNames - 用于自定义 Sider 组件内部各语义化结构的 class，支持对象或函数
 * @attr {SiderSemanticAllType['stylesAndFn']} styles - 用于自定义 Sider 组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {React.HTMLAttributes<HTMLDivElement>} className - 自定义容器类名
 * @attr {React.CSSProperties} style - 自定义容器样式
 * @event {function} onCollapse - 展开-收起时的回调函数，有点击 trigger 以及响应式反馈两种方式可以触发
 * @event {function} onBreakpoint - 触发响应式布局断点时的回调
 */
export interface SiderProps extends React.HTMLAttributes<HTMLDivElement> {
  prefixCls?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  reverseArrow?: boolean;
  onCollapse?: (collapsed: boolean, type: CollapseType) => void;
  zeroWidthTriggerStyle?: React.CSSProperties;
  trigger?: React.ReactNode;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: Breakpoint;
  theme?: SiderTheme;
  onBreakpoint?: (broken: boolean) => void;
  classNames?: SiderSemanticAllType['classNamesAndFn'];
  styles?: SiderSemanticAllType['stylesAndFn'];
}

export interface SiderState {
  collapsed?: boolean;
  below: boolean;
}

const generateId = (() => {
  let i = 0;
  return (prefix = '') => {
    i += 1;
    return `${prefix}${i}`;
  };
})();

const Sider = React.forwardRef<HTMLDivElement, SiderProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    trigger,
    children,
    defaultCollapsed = false,
    theme = 'dark',
    style = {},
    collapsible = false,
    reverseArrow = false,
    width = 200,
    collapsedWidth = 80,
    zeroWidthTriggerStyle,
    breakpoint,
    onCollapse,
    onBreakpoint,
    classNames,
    styles,
    ...otherProps
  } = props;
  const { siderHook } = useContext(LayoutContext);

  const [collapsed, setCollapsed] = useState(
    'collapsed' in props ? props.collapsed : defaultCollapsed,
  );
  const [below, setBelow] = useState(false);

  useEffect(() => {
    if ('collapsed' in props) {
      setCollapsed(props.collapsed);
    }
  }, [props.collapsed]);

  const handleSetCollapsed = (value: boolean, type: CollapseType) => {
    if (!('collapsed' in props)) {
      setCollapsed(value);
    }
    onCollapse?.(value, type);
  };

  const semanticProps: SiderProps = {
    ...props,
    collapsed,
    defaultCollapsed,
    theme,
    style,
    collapsible,
    reverseArrow,
    width,
    collapsedWidth,
    zeroWidthTriggerStyle,
    breakpoint,
    onCollapse,
    onBreakpoint,
  };

  const [mergedClassNames, mergedStyles] = useMergeSemantic([classNames], [styles], {
    props: semanticProps,
  });

  // =========================== Prefix ===========================
  const { getPrefixCls, direction } = useContext(ConfigContext);
  const prefixCls = getPrefixCls('layout-sider', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  // ========================= Responsive =========================
  const responsiveHandlerRef = useRef<(mql: MediaQueryListEvent | MediaQueryList) => void>(null);
  responsiveHandlerRef.current = (mql: MediaQueryListEvent | MediaQueryList) => {
    setBelow(mql.matches);
    onBreakpoint?.(mql.matches);

    if (collapsed !== mql.matches) {
      handleSetCollapsed(mql.matches, 'responsive');
    }
  };

  useEffect(() => {
    function responsiveHandler(mql: MediaQueryListEvent | MediaQueryList) {
      return responsiveHandlerRef.current?.(mql);
    }
    let mql: MediaQueryList;
    if (typeof window?.matchMedia !== 'undefined' && breakpoint && breakpoint in dimensionMaxMap) {
      mql = window.matchMedia(`screen and (max-width: ${dimensionMaxMap[breakpoint]})`);
      if (isFunction(mql?.addEventListener)) {
        mql.addEventListener('change', responsiveHandler);
      }
      responsiveHandler(mql);
    }
    return () => {
      if (isFunction(mql?.removeEventListener)) {
        mql.removeEventListener('change', responsiveHandler);
      }
    };
  }, [breakpoint]); // in order to accept dynamic 'breakpoint' property, we need to add 'breakpoint' into dependency array.

  useEffect(() => {
    const uniqueId = generateId('ant-sider-');
    siderHook.addSider(uniqueId);
    return () => siderHook.removeSider(uniqueId);
  }, []);

  const toggle = () => {
    handleSetCollapsed(!collapsed, 'clickTrigger');
  };

  const divProps = omit(otherProps, ['collapsed']);
  const rawWidth = collapsed ? collapsedWidth : width;
  // use "px" as fallback unit for width
  const siderWidth = isNumeric(rawWidth) ? `${rawWidth}px` : String(rawWidth);
  // special trigger when collapsedWidth == 0
  const zeroWidthTrigger =
    Number.parseFloat(String(collapsedWidth || 0)) === 0 ? (
      <span
        onClick={toggle}
        className={clsx(
          `${prefixCls}-zero-width-trigger`,
          `${prefixCls}-zero-width-trigger-${reverseArrow ? 'right' : 'left'}`,
        )}
        style={zeroWidthTriggerStyle}
      >
        {trigger || <BarsOutlined />}
      </span>
    ) : null;

  const reverseIcon = (direction === 'rtl') === !reverseArrow;

  const iconObj = {
    expanded: reverseIcon ? <RightOutlined /> : <LeftOutlined />,
    collapsed: reverseIcon ? <LeftOutlined /> : <RightOutlined />,
  };

  const status = collapsed ? 'collapsed' : 'expanded';
  const defaultTrigger = iconObj[status];
  const triggerDom =
    trigger !== null
      ? zeroWidthTrigger || (
          <div className={`${prefixCls}-trigger`} onClick={toggle} style={{ width: siderWidth }}>
            {trigger || defaultTrigger}
          </div>
        )
      : null;

  const divStyle: React.CSSProperties = {
    ...style,
    flex: `0 0 ${siderWidth}`,
    maxWidth: siderWidth, // Fix width transition bug in IE11
    minWidth: siderWidth, // https://github.com/ant-design/ant-design/issues/6349
    width: siderWidth,
  };

  const siderCls = clsx(
    prefixCls,
    `${prefixCls}-${theme}`,
    {
      [`${prefixCls}-collapsed`]: !!collapsed,
      [`${prefixCls}-has-trigger`]: collapsible && trigger !== null && !zeroWidthTrigger,
      [`${prefixCls}-below`]: !!below,
      [`${prefixCls}-zero-width`]: Number.parseFloat(siderWidth) === 0,
    },
    className,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  const contextValue = React.useMemo<SiderContextProps>(
    () => ({ siderCollapsed: collapsed }),
    [collapsed],
  );

  return (
    <SiderContext.Provider value={contextValue}>
      <aside
        className={siderCls}
        {...divProps}
        style={{ ...mergedStyles.root, ...divStyle }}
        ref={ref}
      >
        <div
          className={clsx(`${prefixCls}-children`, mergedClassNames.body)}
          style={mergedStyles.body}
        >
          {children}
        </div>
        {collapsible || (below && zeroWidthTrigger) ? triggerDom : null}
      </aside>
    </SiderContext.Provider>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Sider.displayName = 'Sider';
}

export default Sider;
