import * as React from 'react';
import RightOutlined from '@ant-design/icons/RightOutlined';
import type { CollapseProps as RcCollapseProps } from '@rc-component/collapse';
import RcCollapse from '@rc-component/collapse';
import type { CSSMotionProps } from '@rc-component/motion';
import { omit, toArray } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import initCollapseMotion from '../_util/motion';
import { cloneElement } from '../_util/reactNode';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import type { CollapsibleType } from './CollapsePanel';
import CollapsePanel from './CollapsePanel';
import useStyle from './style';

export type ExpandIconPlacement = 'start' | 'end';

export type CollapseSemanticType = {
  classNames?: {
    root?: string;
    header?: string;
    title?: string;
    body?: string;
    icon?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    header?: React.CSSProperties;
    title?: React.CSSProperties;
    body?: React.CSSProperties;
    icon?: React.CSSProperties;
  };
};

export type CollapseSemanticAllType = GenerateSemantic<CollapseSemanticType, CollapseProps>;

/**
 * @summary Collapse 折叠面板 - 可以折叠/展开的内容区域，用于对复杂区域进行分组和隐藏
 * @attr {Array<string | number> | string | number} activeKey - 当前激活 tab 面板的 key
 * @attr {Array<string | number> | string | number} defaultActiveKey - 初始化选中面板的 key
 * @attr {boolean} accordion - 手风琴模式，默认 false
 * @attr {boolean} destroyInactivePanel - 已废弃，请使用 destroyOnHidden 替代
 * @attr {boolean} destroyOnHidden - 销毁折叠隐藏的面板，默认 false
 * @attr {React.CSSProperties} style - 容器样式
 * @attr {string} className - 容器类名
 * @attr {string} rootClassName - 根节点类名
 * @attr {boolean} bordered - 带边框风格的折叠面板，默认 true
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {(panelProps: PanelProps) => React.ReactNode} expandIcon - 自定义切换图标
 * @attr {ExpandIconPlacement} expandIconPlacement - 设置图标位置，可选值为 start / end，默认 start
 * @attr {ExpandIconPlacement} expandIconPosition - 已废弃，请使用 expandIconPlacement 替代
 * @attr {boolean} ghost - 使折叠面板透明且无边框，默认 false
 * @attr {SizeType} size - 设置折叠面板大小，可选值为 large / medium / small，默认 medium
 * @attr {CollapsibleType} collapsible - 所有子面板是否可折叠或指定可折叠触发区域
 * @attr {React.ReactNode} children - 已废弃，请使用 items 替代
 * @attr {CollapseSemanticAllType['classNamesAndFn']} classNames - 自定义各语义化结构的 class
 * @attr {CollapseSemanticAllType['stylesAndFn']} styles - 自定义各语义化结构的行内 style
 * @event {(key: string[]) => void} onChange - 切换面板的回调
 */
export interface CollapseProps extends Pick<RcCollapseProps, 'items'> {
  activeKey?: Array<string | number> | string | number;
  defaultActiveKey?: Array<string | number> | string | number;
  /** 手风琴效果 */
  accordion?: boolean;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyInactivePanel?: boolean;
  /**
   * @since 5.25.0
   */
  destroyOnHidden?: boolean;
  onChange?: (key: string[]) => void;
  style?: React.CSSProperties;
  className?: string;
  rootClassName?: string;
  bordered?: boolean;
  prefixCls?: string;
  expandIcon?: (panelProps: PanelProps) => React.ReactNode;
  expandIconPlacement?: ExpandIconPlacement;
  /** @deprecated Please use `expandIconPlacement` instead */
  expandIconPosition?: ExpandIconPlacement;
  ghost?: boolean;
  size?: SizeType;
  collapsible?: CollapsibleType;
  /**
   * @deprecated use `items` instead
   */
  children?: React.ReactNode;
  classNames?: CollapseSemanticAllType['classNamesAndFn'];
  styles?: CollapseSemanticAllType['stylesAndFn'];
}

interface PanelProps {
  isActive?: boolean;
  header?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  showArrow?: boolean;
  forceRender?: boolean;
  extra?: React.ReactNode;
  collapsible?: CollapsibleType;
  classNames?: CollapseSemanticAllType['classNames'];
  styles?: CollapseSemanticAllType['styles'];
}

const Collapse = React.forwardRef<HTMLDivElement, CollapseProps>((props, ref) => {
  const {
    getPrefixCls,
    direction,
    expandIcon: contextExpandIcon,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('collapse');

  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    style,
    bordered = true,
    ghost,
    size: customizeSize,
    expandIconPlacement,
    expandIconPosition,
    children,
    destroyInactivePanel,
    destroyOnHidden,
    expandIcon,
    classNames,
    styles,
  } = props;

  const mergedSize = useSize((ctx) => customizeSize ?? ctx ?? 'middle');
  const prefixCls = getPrefixCls('collapse', customizePrefixCls);
  const rootPrefixCls = getPrefixCls();
  const [hashId, cssVarCls] = useStyle(prefixCls);
  const mergedPlacement = expandIconPlacement ?? expandIconPosition ?? 'start';

  // =========== Merged Props for Semantic ===========
  const mergedProps: CollapseProps = {
    ...props,
    size: mergedSize,
    bordered,
    expandIconPlacement: mergedPlacement,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    CollapseSemanticAllType['classNames'],
    CollapseSemanticAllType['styles'],
    CollapseProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const mergedExpandIcon = expandIcon ?? contextExpandIcon;

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Collapse');
    [
      ['destroyInactivePanel', 'destroyOnHidden'],
      ['expandIconPosition', 'expandIconPlacement'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });
  }

  const renderExpandIcon = React.useCallback(
    (panelProps: PanelProps = {}) => {
      const icon = isFunction(mergedExpandIcon) ? (
        mergedExpandIcon(panelProps)
      ) : (
        <RightOutlined
          rotate={panelProps.isActive ? (direction === 'rtl' ? -90 : 90) : undefined}
          aria-label={panelProps.isActive ? 'expanded' : 'collapsed'}
        />
      );
      return cloneElement(icon, (oriProps) => ({
        className: clsx(oriProps.className, `${prefixCls}-arrow`),
      }));
    },
    [mergedExpandIcon, prefixCls, direction],
  );

  const collapseClassName = clsx(
    `${prefixCls}-icon-placement-${mergedPlacement}`,
    {
      [`${prefixCls}-borderless`]: !bordered,
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-ghost`]: !!ghost,
      [`${prefixCls}-large`]: mergedSize === 'large',
      [`${prefixCls}-small`]: mergedSize === 'small',
    },
    contextClassName,
    className,
    rootClassName,
    hashId,
    cssVarCls,
    mergedClassNames.root,
  );

  const openMotion = React.useMemo<CSSMotionProps>(
    () => ({
      ...initCollapseMotion(rootPrefixCls),
      motionAppear: false,
      leavedClassName: `${prefixCls}-panel-hidden`,
    }),
    [rootPrefixCls, prefixCls],
  );

  const items = React.useMemo<React.ReactNode[] | null>(() => {
    if (children) {
      return toArray(children).map((child) => child);
    }
    return null;
  }, [children]);

  return (
    // @ts-ignore
    <RcCollapse
      ref={ref}
      openMotion={openMotion}
      {...omit(props, ['rootClassName'])}
      expandIcon={renderExpandIcon}
      prefixCls={prefixCls}
      className={collapseClassName}
      style={mergedStyles.root}
      classNames={mergedClassNames}
      styles={mergedStyles}
      destroyOnHidden={destroyOnHidden ?? destroyInactivePanel}
    >
      {items}
    </RcCollapse>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Collapse.displayName = 'Collapse';
}

export default Object.assign(Collapse, { Panel: CollapsePanel });
