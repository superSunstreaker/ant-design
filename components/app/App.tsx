import type { ReactNode } from 'react';
import React, { useContext } from 'react';
import { clsx } from 'clsx';

import type { AnyObject, CustomComponent } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useMessage from '../message/useMessage';
import useModal from '../modal/useModal';
import useNotification from '../notification/useNotification';
import type { AppConfig, useAppProps } from './context';
import AppContext, { AppConfigContext } from './context';
import useStyle from './style';

/**
 * @summary App 包裹组件 - 提供重置样式和提供消费上下文的默认环境
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 自定义根元素的类名
 * @attr {string} prefixCls - 设置样式的伪类前缀
 * @attr {ReactNode} children - 子元素
 * @attr {CustomComponent<P> | false} component - 设置渲染元素，为 false 则不创建 DOM 节点，默认 div
 * @attr {MessageConfig} message - App 内 Message 的全局配置
 * @attr {NotificationConfig} notification - App 内 Notification 的全局配置
 */
export interface AppProps<P = AnyObject> extends AppConfig {
  style?: React.CSSProperties;
  className?: string;
  rootClassName?: string;
  prefixCls?: string;
  children?: ReactNode;
  component?: CustomComponent<P> | false;
}

const App = React.forwardRef<HTMLElement, AppProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    children,
    className,
    rootClassName,
    message,
    notification,
    style,
    component = 'div',
  } = props;

  const {
    direction,
    getPrefixCls,
    className: contextClassName,
    style: contextStyle,
  } = useComponentConfig('app');

  const prefixCls = getPrefixCls('app', customizePrefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls);

  const customClassName = clsx(hashId, prefixCls, className, rootClassName, cssVarCls, {
    [`${prefixCls}-rtl`]: direction === 'rtl',
  });

  const appConfig = useContext<AppConfig>(AppConfigContext);

  const mergedAppConfig = React.useMemo<AppConfig>(
    () => ({
      message: { ...appConfig.message, ...message },
      notification: { ...appConfig.notification, ...notification },
    }),
    [message, notification, appConfig.message, appConfig.notification],
  );

  const [messageApi, messageContextHolder] = useMessage(mergedAppConfig.message);
  const [notificationApi, notificationContextHolder] = useNotification(
    mergedAppConfig.notification,
  );
  const [ModalApi, ModalContextHolder] = useModal();

  const memoizedContextValue = React.useMemo<useAppProps>(
    () => ({
      message: messageApi,
      notification: notificationApi,
      modal: ModalApi,
    }),
    [messageApi, notificationApi, ModalApi],
  );

  // https://github.com/ant-design/ant-design/issues/48802#issuecomment-2097813526
  devUseWarning('App')(
    !(cssVarCls && component === false),
    'usage',
    'When using cssVar, ensure `component` is assigned a valid React component string.',
  );

  devUseWarning('App')(
    !ref || component !== false,
    'usage',
    '`ref` is not supported when `component` is `false`. Please provide a valid `component` instead.',
  );

  // ============================ Render ============================
  const Component = component === false ? React.Fragment : component;

  const rootProps: AppProps = {
    className: clsx(contextClassName, customClassName),
    style: { ...contextStyle, ...style },
  };

  return (
    <AppContext.Provider value={memoizedContextValue}>
      <AppConfigContext.Provider value={mergedAppConfig}>
        <Component {...(component === false ? undefined : { ...rootProps, ref })}>
          {ModalContextHolder}
          {messageContextHolder}
          {notificationContextHolder}
          {children}
        </Component>
      </AppConfigContext.Provider>
    </AppContext.Provider>
  );
});

if (process.env.NODE_ENV !== 'production') {
  App.displayName = 'App';
}

export default App;
