import type * as React from 'react';

import type { ClosableType } from '../_util/hooks';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';

interface DivProps extends React.HTMLProps<HTMLDivElement> {
  'data-testid'?: string;
}

export const NotificationPlacements = [
  'top',
  'topLeft',
  'topRight',
  'bottom',
  'bottomLeft',
  'bottomRight',
] as const;

export type NotificationPlacement = (typeof NotificationPlacements)[number];

export type IconType = 'success' | 'info' | 'error' | 'warning';

export type NotificationSemanticType = {
  classNames?: {
    list?: string;
    listContent?: string;
    wrapper?: string;
    root?: string;
    title?: string;
    description?: string;
    actions?: string;
    icon?: string;
    section?: string;
    close?: string;
    progress?: string;
  };
  styles?: {
    list?: React.CSSProperties;
    listContent?: React.CSSProperties;
    wrapper?: React.CSSProperties;
    root?: React.CSSProperties;
    title?: React.CSSProperties;
    description?: React.CSSProperties;
    actions?: React.CSSProperties;
    icon?: React.CSSProperties;
    section?: React.CSSProperties;
    close?: React.CSSProperties;
    progress?: React.CSSProperties;
  };
};

export type NotificationSemanticAllType = GenerateSemantic<NotificationSemanticType, ArgsProps>;

/**
 * @summary Notification 通知提醒框 - 全局展示通知提醒信息
 * @attr {React.ReactNode} message - 通知提醒标题（已废弃，请使用 title 替换）
 * @attr {React.ReactNode} title - 通知提醒标题
 * @attr {React.ReactNode} description - 通知提醒内容
 * @attr {React.ReactNode} btn - 自定义按钮组（已废弃，请使用 actions 替换）
 * @attr {React.ReactNode} actions - 自定义按钮组
 * @attr {React.Key} key - 当前通知唯一标志
 * @attr {number | false} duration - 默认 4.5 秒后自动关闭，配置为 0 或 false 则不会自动关闭，默认 4.5
 * @attr {boolean} showProgress - 显示自动关闭通知框的进度条
 * @attr {boolean} pauseOnHover - 悬停时是否暂停计时器，默认 true
 * @attr {React.ReactNode} icon - 自定义图标
 * @attr {NotificationPlacement} placement - 弹出位置，可选 top / topLeft / topRight / bottom / bottomLeft / bottomRight，默认 topRight
 * @attr {React.CSSProperties} style - 自定义内联样式
 * @attr {string} className - 自定义 CSS class
 * @attr {NotificationSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {NotificationSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {IconType} type - 通知类型，可选 success / info / error / warning
 * @attr {React.ReactNode} closeIcon - 自定义关闭图标
 * @attr {boolean | ClosableType} closable - 是否显示右上角的关闭按钮，默认 true
 * @attr {DivProps} props - 透传至通知 div 上的 props 对象
 * @attr {'alert' | 'status'} role - 供屏幕阅读器识别的通知内容语义，默认 alert
 * @event {function} onClick - 点击通知时触发的回调函数
 * @event {function} onClose - 当通知关闭时触发
 */
export interface ArgsProps {
  /** @deprecated Please use `title` instead */
  message?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** @deprecated Please use `actions` instead */
  btn?: React.ReactNode;
  actions?: React.ReactNode;
  key?: React.Key;
  onClose?: () => void;
  duration?: number | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  icon?: React.ReactNode;
  placement?: NotificationPlacement;
  style?: React.CSSProperties;
  className?: string;
  classNames?: NotificationSemanticAllType['classNamesAndFn'];
  styles?: NotificationSemanticAllType['stylesAndFn'];
  readonly type?: IconType;
  onClick?: () => void;
  closeIcon?: React.ReactNode;
  closable?:
    | boolean
    | null
    | (Exclude<NonNullable<ClosableType>, boolean> & { onClose?: () => void });
  props?: DivProps;
  role?: 'alert' | 'status';
}

type StaticFn = (args: ArgsProps) => void;

export interface NotificationInstance {
  success: StaticFn;
  error: StaticFn;
  info: StaticFn;
  warning: StaticFn;
  open: StaticFn;
  destroy: (key?: React.Key) => void;
}

export interface GlobalConfigProps {
  top?: number;
  bottom?: number;
  duration?: number | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  prefixCls?: string;
  getContainer?: () => HTMLElement | ShadowRoot;
  placement?: NotificationPlacement;
  closeIcon?: React.ReactNode;
  closable?: ClosableType;
  rtl?: boolean;
  maxCount?: number;
  props?: DivProps;
}

export interface NotificationConfig {
  top?: number;
  bottom?: number;
  prefixCls?: string;
  getContainer?: () => HTMLElement | ShadowRoot;
  placement?: NotificationPlacement;
  maxCount?: number;
  rtl?: boolean;
  stack?: boolean | { threshold?: number };
  duration?: number | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  closeIcon?: React.ReactNode;
  classNames?: NotificationSemanticAllType['classNamesAndFn'];
  styles?: NotificationSemanticAllType['stylesAndFn'];
}
