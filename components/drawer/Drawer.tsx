import * as React from 'react';
import type { Placement, DrawerProps as RcDrawerProps } from '@rc-component/drawer';
import RcDrawer from '@rc-component/drawer';
import type { CSSMotionProps } from '@rc-component/motion';
import { composeRef, useId } from '@rc-component/util';
import { clsx } from 'clsx';

import ContextIsolator from '../_util/ContextIsolator';
import { useMergedMask, useZIndex } from '../_util/hooks';
import type { MaskType } from '../_util/hooks';
import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import { isNumber } from '../_util/is';
import { getTransitionName } from '../_util/motion';
import { devUseWarning } from '../_util/warning';
import zIndexContext from '../_util/zindexContext';
import { ConfigContext } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import { usePanelRef } from '../watermark/context';
import type { DrawerPanelProps } from './DrawerPanel';
import DrawerPanel from './DrawerPanel';
import useStyle from './style';
import type { FocusableConfig, OmitFocusType } from './useFocusable';
import useFocusable from './useFocusable';

const _SizeTypes = ['default', 'large'] as const;

type sizeType = (typeof _SizeTypes)[number];

export interface PushState {
  distance: string | number;
}

export interface DrawerResizableConfig {
  onResize?: (size: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

// Drawer diff props: 'open' | 'motion' | 'maskMotion' | 'wrapperClassName'
/**
 * @summary Drawer 抽屉 - 屏幕边缘滑出的浮层面板，从父窗体边缘滑入，覆盖住部分父窗体内容
 * @attr {sizeType | number | string} size - 预设抽屉宽度（或高度），default 378px 和 large 736px，或自定义数字，默认 default
 * @attr {boolean | DrawerResizableConfig} resizable - 是否启用拖拽改变尺寸
 * @attr {boolean} open - Drawer 是否可见，默认 false
 * @attr {(open: boolean) => void} afterOpenChange - 切换抽屉时动画结束后的回调
 * @attr {boolean} destroyOnClose - 已废弃，请使用 destroyOnHidden 替代
 * @attr {boolean} destroyOnHidden - 关闭时销毁 Drawer 里的子元素，默认 false
 * @attr {boolean} maskClosable - 已废弃，请使用 mask.closable 替代
 * @attr {MaskType} mask - 遮罩效果，默认 true
 * @attr {FocusableConfig} focusable - 抽屉内焦点管理的配置
 * @attr {React.ReactNode} title - 标题
 * @attr {React.ReactNode} extra - 抽屉右上角的操作区域
 * @attr {React.ReactNode} footer - 抽屉的页脚
 * @attr {boolean | { closeIcon?: React.ReactNode; disabled?: boolean; placement?: 'start' | 'end' }} closable - 是否显示关闭按钮，默认 true
 * @attr {boolean} loading - 显示骨架屏，默认 false
 * @attr {boolean} forceRender - 预渲染 Drawer 内元素，默认 false
 * @attr {boolean} keyboard - 是否支持键盘 esc 关闭，默认 true
 * @attr {boolean} autoFocus - 是否自动聚焦
 * @attr {Placement} placement - 抽屉的方向，可选值为 top / right / bottom / left，默认 right
 * @attr {boolean | { distance: string | number }} push - 用于设置多层 Drawer 的推动行为，默认 { distance: 180 }
 * @attr {number} maxSize - 可拖拽的最大尺寸
 * @attr {number} zIndex - 设置 Drawer 的 z-index，默认 1000
 * @attr {HTMLElement | (() => HTMLElement) | string | false} getContainer - 指定 Drawer 挂载的节点，默认 body
 * @attr {React.CSSProperties} rootStyle - 可用于设置 Drawer 最外层容器的样式
 * @attr {React.CSSProperties} style - Drawer 面板的样式
 * @attr {string} className - Drawer 容器外层 className 设置
 * @attr {string} rootClassName - 根节点类名
 * @attr {Record<string, string>} classNames - 自定义 Drawer 组件内部各语义化结构的 class
 * @attr {Record<string, React.CSSProperties>} styles - 自定义 Drawer 组件内部各语义化结构的行内 style
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {React.Ref<HTMLDivElement>} panelRef - 面板 ref
 * @attr {(node: ReactNode) => ReactNode} drawerRender - 自定义渲染抽屉
 * @event {(e: React.MouseEvent | React.KeyboardEvent) => void} onClose - 点击遮罩层或左上角叉或取消按钮的回调
 */
export interface DrawerProps
  extends Omit<
      RcDrawerProps,
      | 'maskStyle'
      | 'destroyOnClose'
      | 'mask'
      | 'resizable'
      | 'classNames'
      | 'styles'
      | OmitFocusType
    >,
    Omit<DrawerPanelProps, 'prefixCls' | 'ariaId'> {
  size?: sizeType | number | string;
  resizable?: boolean | DrawerResizableConfig;
  open?: boolean;
  afterOpenChange?: (open: boolean) => void;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  /**
   * @since 5.25.0
   */
  destroyOnHidden?: boolean;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  mask?: MaskType;
  focusable?: FocusableConfig;
}

const DEFAULT_PUSH_STATE: PushState = { distance: 180 };

const DEFAULT_SIZE = 378;

const MOTION_CONFIG: CSSMotionProps = {
  motionAppear: true,
  motionEnter: true,
  motionLeave: true,
  motionDeadline: 500,
} as const;

const Drawer: React.FC<DrawerProps> & {
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
} = (props) => {
  const {
    rootClassName,
    size,
    defaultSize = DEFAULT_SIZE,
    height,
    width,
    mask: drawerMask,
    push = DEFAULT_PUSH_STATE,
    open,
    afterOpenChange,
    onClose,
    prefixCls: customizePrefixCls,
    getContainer: customizeGetContainer,
    panelRef = null,
    style,
    className,
    resizable,
    'aria-labelledby': ariaLabelledby,

    // Focus
    focusable,

    // Deprecated
    maskClosable,
    maskStyle,
    drawerStyle,
    contentWrapperStyle,
    destroyOnClose,
    destroyOnHidden,
    ...rest
  } = props;

  const { placement } = rest;
  const id = useId();
  const ariaId = rest.title ? id : undefined;

  const {
    getPopupContainer,
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
    mask: contextMask,
    focusable: contextFocusable,
  } = useComponentConfig('drawer');

  const prefixCls = getPrefixCls('drawer', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const getContainer =
    // 有可能为 false，所以不能直接判断
    customizeGetContainer === undefined && getPopupContainer
      ? () => getPopupContainer(document.body)
      : customizeGetContainer;

  // ============================ Size ============================
  const drawerSize = React.useMemo<string | number | undefined>(() => {
    if (isNumber(size)) {
      return size;
    }

    if (size === 'large') {
      return 736;
    }

    if (size === 'default') {
      return DEFAULT_SIZE;
    }

    if (typeof size === 'string') {
      if (/^\d+(\.\d+)?$/.test(size)) {
        return Number(size);
      }
      return size;
    }
    if (!placement || placement === 'left' || placement === 'right') {
      return width;
    }

    return height;
  }, [size, placement, width, height]);

  // =========================== Motion ===========================
  const maskMotion: CSSMotionProps = {
    motionName: getTransitionName(prefixCls, 'mask-motion'),
    ...MOTION_CONFIG,
  };

  const panelMotion: RcDrawerProps['motion'] = (motionPlacement) => ({
    motionName: getTransitionName(prefixCls, `panel-motion-${motionPlacement}`),
    ...MOTION_CONFIG,
  });

  // ============================ Refs ============================
  // Select `ant-drawer-content` by `panelRef`
  const innerPanelRef = usePanelRef();
  const mergedPanelRef = composeRef(panelRef, innerPanelRef) as React.Ref<HTMLDivElement>;

  // =========================== zIndex ===========================
  const [zIndex, contextZIndex] = useZIndex('Drawer', rest.zIndex);

  // ============================ Mask ============================
  const [mergedMask, maskBlurClassName, mergedMaskClosable] = useMergedMask(
    drawerMask,
    contextMask,
    prefixCls,
    maskClosable,
  );

  // ========================== Focusable =========================
  const mergedFocusable = useFocusable(
    { ...contextFocusable, ...focusable },
    getContainer !== false && mergedMask,
  );

  // =========================== Render ===========================
  const { classNames, styles, rootStyle } = rest;
  const mergedProps: DrawerProps = {
    ...props,
    zIndex,
    panelRef,
    mask: mergedMask,
    maskClosable: mergedMaskClosable,
    defaultSize,
    push,
    focusable: mergedFocusable,
  };

  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [contextClassNames, classNames],
    [contextStyles, styles],
    {
      props: mergedProps,
    },
  );

  const drawerClassName = clsx(
    {
      'no-mask': !mergedMask,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    rootClassName,
    hashId,
    cssVarCls,
    mergedClassNames.root,
  );

  // ========================== Warning ===========================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Drawer');
    [
      ['headerStyle', 'styles.header'],
      ['bodyStyle', 'styles.body'],
      ['footerStyle', 'styles.footer'],
      ['contentWrapperStyle', 'styles.wrapper'],
      ['maskStyle', 'styles.mask'],
      ['drawerStyle', 'styles.section'],
      ['destroyInactivePanel', 'destroyOnHidden'],
      ['width', 'size'],
      ['height', 'size'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });

    if (getContainer !== undefined && props.style?.position === 'absolute') {
      warning(
        false,
        'breaking',
        '`style` is replaced by `rootStyle` in v5. Please check that `position: absolute` is necessary.',
      );
    }

    warning.deprecated(
      !(mergedClassNames?.content || mergedStyles?.content),
      'classNames.content and styles.content',
      'classNames.section and styles.section',
    );
  }

  return (
    <ContextIsolator form space>
      <zIndexContext.Provider value={contextZIndex}>
        <RcDrawer
          prefixCls={prefixCls}
          onClose={onClose}
          maskMotion={maskMotion}
          motion={panelMotion}
          {...rest}
          classNames={{
            mask: clsx(mergedClassNames.mask, maskBlurClassName.mask),
            section: mergedClassNames.section,
            wrapper: mergedClassNames.wrapper,
            dragger: mergedClassNames.dragger,
          }}
          styles={{
            mask: { ...mergedStyles.mask, ...maskStyle },
            section: { ...mergedStyles.section, ...drawerStyle },
            wrapper: { ...mergedStyles.wrapper, ...contentWrapperStyle },
            dragger: mergedStyles.dragger,
          }}
          open={open}
          mask={mergedMask}
          maskClosable={mergedMaskClosable}
          push={push}
          size={drawerSize}
          defaultSize={defaultSize}
          style={{ ...contextStyle, ...style }}
          rootStyle={{ ...rootStyle, ...mergedStyles.root }}
          className={clsx(contextClassName, className)}
          rootClassName={drawerClassName}
          getContainer={getContainer}
          afterOpenChange={afterOpenChange}
          panelRef={mergedPanelRef}
          zIndex={zIndex}
          {...(resizable ? { resizable } : {})}
          aria-labelledby={ariaLabelledby ?? ariaId}
          destroyOnHidden={destroyOnHidden ?? destroyOnClose}
          // Focusable
          focusTriggerAfterClose={mergedFocusable.focusTriggerAfterClose}
          focusTrap={mergedFocusable.trap}
        >
          <DrawerPanel
            prefixCls={prefixCls}
            size={size}
            {...rest}
            ariaId={ariaId}
            onClose={onClose}
          />
        </RcDrawer>
      </zIndexContext.Provider>
    </ContextIsolator>
  );
};

interface PurePanelInterface {
  prefixCls?: string;
  style?: React.CSSProperties;
  className?: string;
  placement?: Placement;
}

/** @private Internal Component. Do not use in your production. */
const PurePanel: React.FC<Omit<DrawerPanelProps, 'prefixCls'> & PurePanelInterface> = (props) => {
  const {
    prefixCls: customizePrefixCls,
    style,
    className,
    placement = 'right',
    ...restProps
  } = props;
  const { getPrefixCls } = React.useContext(ConfigContext);

  const prefixCls = getPrefixCls('drawer', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const cls = clsx(
    prefixCls,
    `${prefixCls}-pure`,
    `${prefixCls}-${placement}`,
    hashId,
    cssVarCls,
    className,
  );

  return (
    <div className={cls} style={style}>
      <DrawerPanel prefixCls={prefixCls} {...restProps} />
    </div>
  );
};

Drawer._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

if (process.env.NODE_ENV !== 'production') {
  Drawer.displayName = 'Drawer';
}

export default Drawer;
