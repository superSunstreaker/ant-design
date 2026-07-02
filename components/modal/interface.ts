import type React from 'react';
import type { DialogProps } from '@rc-component/dialog';

import type { ClosableType, MaskType } from '../_util/hooks';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { Breakpoint } from '../_util/responsiveObserver';
import type { ButtonProps, LegacyButtonType } from '../button/Button';
import type { DirectionType } from '../config-provider';
import type { FocusableConfig, OmitFocusType } from '../drawer/useFocusable';

export type ModalSemanticType = {
  classNames?: {
    root?: string;
    header?: string;
    body?: string;
    footer?: string;
    container?: string;
    title?: string;
    wrapper?: string;
    mask?: string;
    close?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    header?: React.CSSProperties;
    body?: React.CSSProperties;
    footer?: React.CSSProperties;
    container?: React.CSSProperties;
    title?: React.CSSProperties;
    wrapper?: React.CSSProperties;
    mask?: React.CSSProperties;
    close?: React.CSSProperties;
  };
};

export type ModalSemanticAllType = GenerateSemantic<ModalSemanticType, ModalProps>;

interface ModalCommonProps
  extends Omit<
    DialogProps,
    | 'footer'
    | 'width'
    | 'onClose'
    | 'animation'
    | 'maskAnimation'
    | 'transitionName'
    | 'maskTransitionName'
    | 'mask'
    | 'classNames'
    | 'styles'
    | OmitFocusType
  > {
  footer?:
    | React.ReactNode
    | ((
        originNode: React.ReactNode,
        extra: { OkBtn: React.FC; CancelBtn: React.FC },
      ) => React.ReactNode);
  closable?:
    | boolean
    | (Exclude<ClosableType, boolean> & { onClose?: () => void; afterClose?: () => void });
  classNames?: ModalSemanticAllType['classNamesAndFn'];
  styles?: ModalSemanticAllType['stylesAndFn'];
}

/**
 * @summary Modal 对话框 - 展示一个对话框，提供标题、内容区、操作区
 * @attr {boolean} open - 对话框是否可见
 * @attr {boolean} confirmLoading - 确定按钮 loading，默认 false
 * @attr {React.ReactNode} title - 标题
 * @attr {React.ReactNode} footer - 底部内容，当不需要默认底部按钮时，可以设为 footer={null}
 * @attr {boolean | ClosableType} closable - 是否显示右上角的关闭按钮，默认 true
 * @attr {React.ReactNode} closeIcon - 自定义关闭图标，设为 null 或 false 时隐藏关闭按钮
 * @attr {boolean} centered - 垂直居中展示 Modal，默认 false
 * @attr {string | number | Partial<Record<Breakpoint, string | number>>} width - 宽度，默认 520
 * @attr {React.ReactNode} okText - 确认按钮文字，默认 确定
 * @attr {LegacyButtonType} okType - 确认按钮类型，默认 primary
 * @attr {React.ReactNode} cancelText - 取消按钮文字，默认 取消
 * @attr {ButtonProps} okButtonProps - ok 按钮 props
 * @attr {ButtonProps} cancelButtonProps - cancel 按钮 props
 * @attr {boolean} forceRender - 强制渲染 Modal，默认 false
 * @attr {boolean} destroyOnHidden - 关闭时销毁 Modal 里的子元素，默认 false
 * @attr {boolean} keyboard - 是否支持键盘 esc 关闭，默认 true
 * @attr {MaskType} mask - 遮罩效果，默认 true
 * @attr {boolean} maskClosable - 点击蒙层是否允许关闭（已废弃，请使用 mask.closable），默认 true
 * @attr {boolean} loading - 显示骨架屏
 * @attr {boolean} scrollLock - 弹窗打开时是否锁定 body 滚动，默认 true
 * @attr {React.CSSProperties} style - 可用于设置浮层的样式，调整浮层位置等
 * @attr {string} className - 容器类名
 * @attr {string} wrapClassName - 对话框外层容器的类名
 * @attr {number} zIndex - 设置 Modal 的 z-index，默认 1000
 * @attr {string | HTMLElement | getContainerFunc | false} getContainer - 指定 Modal 挂载的节点，false 为挂载在当前位置，默认 document.body
 * @attr {React.ReactNode} children - 子元素
 * @attr {FocusableConfig} focusable - 对话框内焦点管理的配置
 * @event {React.MouseEvent<HTMLButtonElement>} onOk - 点击确定回调
 * @event {React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLElement>} onCancel - 点击遮罩层或右上角叉或取消按钮的回调
 * @event {function} afterClose - Modal 完全关闭后的回调
 * @event {(open: boolean) => void} afterOpenChange - 打开和关闭 Modal 时动画结束后的回调
 */
export interface ModalProps extends ModalCommonProps {
  /** Whether the modal dialog is visible or not */
  open?: boolean;
  /** Whether to apply loading visual effect for OK button or not */
  confirmLoading?: boolean;
  /** The modal dialog's title */
  title?: React.ReactNode;
  /** Specify a function that will be called when a user clicks the OK button */
  onOk?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Specify a function that will be called when a user clicks mask, close button on top right or Cancel button, or presses Esc key */
  onCancel?: (e: React.MouseEvent<HTMLButtonElement> | React.KeyboardEvent<HTMLElement>) => void;
  afterClose?: () => void;
  /** Callback when the animation ends when Modal is turned on and off */
  afterOpenChange?: (open: boolean) => void;
  /** Centered Modal */
  centered?: boolean;
  /** Width of the modal dialog */
  width?: string | number | Partial<Record<Breakpoint, string | number>>;
  /** Text of the OK button */
  okText?: React.ReactNode;
  /** Button `type` of the OK button */
  okType?: LegacyButtonType;
  /** Text of the Cancel button */
  cancelText?: React.ReactNode;
  /**
   * @deprecated Please use `mask.closable` instead
   * @description Whether to close the modal dialog when the mask (area outside the modal) is clicked
   */
  maskClosable?: boolean;
  /** Force render Modal */
  forceRender?: boolean;
  okButtonProps?: ButtonProps;
  cancelButtonProps?: ButtonProps;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  /**
   * @since 5.25.0
   */
  destroyOnHidden?: boolean;
  style?: React.CSSProperties;
  wrapClassName?: string;
  maskTransitionName?: string;
  transitionName?: string;
  className?: string;
  rootClassName?: string;
  rootStyle?: React.CSSProperties;
  getContainer?: string | HTMLElement | getContainerFunc | false;
  zIndex?: number;
  /** @deprecated Please use `styles.body` instead */
  bodyStyle?: React.CSSProperties;
  /** @deprecated Please use `styles.mask` instead */
  maskStyle?: React.CSSProperties;
  mask?: MaskType;
  keyboard?: boolean;
  /** Control whether to lock body scroll when modal opens. Default is true. */
  scrollLock?: boolean;
  wrapProps?: any;
  prefixCls?: string;
  closeIcon?: React.ReactNode;
  modalRender?: (node: React.ReactNode) => React.ReactNode;
  children?: React.ReactNode;
  mousePosition?: MousePosition;
  /**
   * @since 5.18.0
   */
  loading?: boolean;

  // Focusable
  /** @deprecated Please use `focusable.focusTriggerAfterClose` instead */
  focusTriggerAfterClose?: boolean;
  focusable?: FocusableConfig;
}

type getContainerFunc = () => HTMLElement;

export interface ModalFuncProps extends ModalCommonProps {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  open?: boolean;
  title?: React.ReactNode;
  content?: React.ReactNode;
  // TODO: find out exact types
  onOk?: (...args: any[]) => any;
  onCancel?: (...args: any[]) => any;
  afterClose?: () => void;
  okButtonProps?: ButtonProps;
  cancelButtonProps?: ButtonProps;
  centered?: boolean;
  width?: string | number;
  okText?: React.ReactNode;
  okType?: LegacyButtonType;
  cancelText?: React.ReactNode;
  icon?: React.ReactNode;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  mask?: MaskType;
  zIndex?: number;
  okCancel?: boolean;
  style?: React.CSSProperties;
  wrapClassName?: string;
  /** @deprecated Please use `styles.mask` instead */
  maskStyle?: React.CSSProperties;
  type?: 'info' | 'success' | 'error' | 'warn' | 'warning' | 'confirm';
  keyboard?: boolean;
  /** Control whether to lock body scroll when modal opens. Default is true. */
  scrollLock?: boolean;
  getContainer?: string | HTMLElement | getContainerFunc | false;

  transitionName?: string;
  maskTransitionName?: string;
  direction?: DirectionType;
  /** @deprecated Please use `styles.body` instead */
  bodyStyle?: React.CSSProperties;
  closeIcon?: React.ReactNode;
  footer?: ModalProps['footer'];
  modalRender?: (node: React.ReactNode) => React.ReactNode;

  // Focusable
  /** @deprecated Please use `focusable.focusTriggerAfterClose` instead */
  focusTriggerAfterClose?: boolean;
  /** @deprecated Please use `focusable.autoFocusButton` instead */
  autoFocusButton?: null | 'ok' | 'cancel';
  focusable?: FocusableConfig & {
    autoFocusButton?: null | 'ok' | 'cancel';
  };
}

export interface ModalLocale {
  okText: string;
  cancelText: string;
  justOkText: string;
}

export type MousePosition = { x: number; y: number } | null;
