import * as React from 'react';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { ConfigContext } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import { LayoutContext } from './context';
import useHasSider from './hooks/useHasSider';
import useStyle from './style';

export interface GeneratorProps {
  suffixCls?: string;
  tagName: 'header' | 'footer' | 'main' | 'div';
  displayName: string;
}

/**
 * @summary Layout 布局 - 协助进行页面级整体布局，其下可嵌套 Header / Sider / Content / Footer 或 Layout 本身
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {string} suffixCls - 设置样式的 suffix className
 * @attr {string} rootClassName - 设置根节点的 className
 * @attr {boolean} hasSider - 表示子元素里有 Sider，一般不用指定，可用于服务端渲染时避免样式闪动
 * @attr {React.HTMLAttributes<HTMLDivElement>} className - 自定义容器类名
 * @attr {React.CSSProperties} style - 自定义容器样式
 */
export interface BasicProps extends React.HTMLAttributes<HTMLDivElement> {
  prefixCls?: string;
  suffixCls?: string;
  rootClassName?: string;
  hasSider?: boolean;
}

interface BasicPropsWithTagName extends BasicProps {
  tagName: 'header' | 'footer' | 'main' | 'div';
}

const generator = ({ suffixCls, tagName, displayName }: GeneratorProps) => {
  return (Component: React.ComponentType<BasicPropsWithTagName & React.RefAttributes<any>>) => {
    const Adapter = React.forwardRef<HTMLElement, BasicProps>((props, ref) => (
      <Component ref={ref} suffixCls={suffixCls} tagName={tagName} {...props} />
    ));
    if (process.env.NODE_ENV !== 'production') {
      Adapter.displayName = displayName;
    }
    return Adapter;
  };
};

const Basic = React.forwardRef<HTMLDivElement, BasicPropsWithTagName>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    suffixCls,
    className,
    tagName: TagName,
    ...others
  } = props;

  const { getPrefixCls } = React.useContext(ConfigContext);
  const prefixCls = getPrefixCls('layout', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const prefixWithSuffixCls = suffixCls ? `${prefixCls}-${suffixCls}` : prefixCls;

  return (
    <TagName
      className={clsx(customizePrefixCls || prefixWithSuffixCls, className, hashId, cssVarCls)}
      ref={ref}
      {...others}
    />
  );
});

const BasicLayout = React.forwardRef<HTMLDivElement, BasicPropsWithTagName>((props, ref) => {
  const { direction } = React.useContext(ConfigContext);

  const [siders, setSiders] = React.useState<string[]>([]);

  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    children,
    hasSider,
    tagName: Tag,
    style,
    ...others
  } = props;

  const passedProps = omit(others, ['suffixCls']);

  const {
    getPrefixCls,
    className: contextClassName,
    style: contextStyle,
  } = useComponentConfig('layout');
  const prefixCls = getPrefixCls('layout', customizePrefixCls);

  const mergedHasSider = useHasSider(siders, children, hasSider);

  const [hashId, cssVarCls] = useStyle(prefixCls);
  const classString = clsx(
    prefixCls,
    {
      [`${prefixCls}-has-sider`]: mergedHasSider,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    contextClassName,
    className,
    rootClassName,
    hashId,
    cssVarCls,
  );

  const contextValue = React.useMemo(
    () => ({
      siderHook: {
        addSider: (id: string) => {
          setSiders((prev) => [...prev, id]);
        },
        removeSider: (id: string) => {
          setSiders((prev) => prev.filter((currentId) => currentId !== id));
        },
      },
    }),
    [],
  );

  return (
    <LayoutContext.Provider value={contextValue}>
      <Tag ref={ref} className={classString} style={{ ...contextStyle, ...style }} {...passedProps}>
        {children}
      </Tag>
    </LayoutContext.Provider>
  );
});

const Layout = generator({
  tagName: 'div',
  displayName: 'Layout',
})(BasicLayout);

const Header = generator({
  suffixCls: 'header',
  tagName: 'header',
  displayName: 'Header',
})(Basic);

const Footer = generator({
  suffixCls: 'footer',
  tagName: 'footer',
  displayName: 'Footer',
})(Basic);

const Content = generator({
  suffixCls: 'content',
  tagName: 'main',
  displayName: 'Content',
})(Basic);

export { Content, Footer, Header };

export default Layout;
