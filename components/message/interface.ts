import type * as React from 'react';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';

export type NoticeType = 'info' | 'success' | 'error' | 'warning' | 'loading';

export type MessageSemanticType = {
  classNames?: {
    list?: string;
    listContent?: string;
    root?: string;
    wrapper?: string;
    icon?: string;
    title?: string;
  };
  styles?: {
    list?: React.CSSProperties;
    listContent?: React.CSSProperties;
    root?: React.CSSProperties;
    wrapper?: React.CSSProperties;
    icon?: React.CSSProperties;
    title?: React.CSSProperties;
  };
};

export type MessageSemanticAllType = GenerateSemantic<MessageSemanticType, ArgsProps>;

export interface ConfigOptions {
  top?: string | number;
  duration?: number;
  prefixCls?: string;
  getContainer?: () => HTMLElement;
  transitionName?: string;
  maxCount?: number;
  rtl?: boolean;
  stack?: boolean | { threshold?: number };
  /**
   * @descCN 悬停时是否暂停计时器
   * @descEN keep the timer running or not on hover
   */
  pauseOnHover?: boolean;
  classNames?: MessageSemanticAllType['classNamesAndFn'];
  styles?: MessageSemanticAllType['stylesAndFn'];
}

/**
 * @summary Message 全局提示 - 全局展示操作反馈信息
 * @attr {React.ReactNode} content - 提示内容
 * @attr {number} duration - 自动关闭的延时，单位秒。设为 0 时不自动关闭，默认 3
 * @attr {NoticeType} type - 消息通知的类型，可选值为 info / success / error / warning / loading
 * @attr {React.ReactNode} icon - 自定义图标
 * @attr {string | number} key - 当前提示的唯一标志
 * @attr {React.CSSProperties} style - 自定义内联样式
 * @attr {string} className - 自定义 CSS class
 * @attr {MessageSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {MessageSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {boolean} pauseOnHover - 悬停时是否暂停计时器，默认 true
 * @event {React.MouseEvent<HTMLDivElement>} onClick - 点击 message 时触发的回调函数
 * @event {function} onClose - 关闭时触发的回调函数
 */
export interface ArgsProps {
  /**
   * @descCN 消息通知的内容，接收组件或者字符串
   * @descEN The content of the message notification, receiving component or string
   */
  content: React.ReactNode;
  /**
   * @descCN 消息通知持续显示的时间
   * @descEN How long the message notification remains displayed
   */
  duration?: number;
  /**
   * @descCN 消息通知的类型，可以是 'info'、'success'、'error'、'warning' 或 'loading'
   * @descEN The type of message notification, which can be 'info', 'success', 'error', 'warning' or 'loading'
   */
  type?: NoticeType;
  /**
   * @descCN 消息通知关闭时进行调用的回调函数
   * @descEN The callback function called when the message notification is closed
   */
  onClose?: () => void;
  icon?: React.ReactNode;
  key?: string | number;
  style?: React.CSSProperties;
  className?: string;
  classNames?: MessageSemanticAllType['classNamesAndFn'];
  styles?: MessageSemanticAllType['stylesAndFn'];
  /**
   * @descCN 消息通知点击时的回调函数
   * @descEN Callback function when message notification is clicked
   */
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  /**
   * @descCN 悬停时是否暂停计时器
   * @descEN keep the timer running or not on hover
   */
  pauseOnHover?: boolean;
}

export type JointContent = React.ReactNode | ArgsProps;

export interface MessageType extends PromiseLike<boolean> {
  (): void;
}

export type TypeOpen = (
  content: JointContent,
  /**
   * @descCN 消息通知持续显示的时间，也可以直接使用 onClose。
   * @descEN You can also use onClose directly to determine how long the message notification continues to be displayed.
   */
  duration?: number | VoidFunction,
  /**
   * @descCN 消息通知关闭时进行调用的回调函数
   * @descEN The callback function called when the message notification is closed
   */
  onClose?: VoidFunction,
) => MessageType;

export interface MessageInstance {
  info: TypeOpen;
  success: TypeOpen;
  error: TypeOpen;
  warning: TypeOpen;
  loading: TypeOpen;
  open: (args: ArgsProps) => MessageType;
  destroy: (key?: React.Key) => void;
}
