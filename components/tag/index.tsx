import * as React from 'react';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import type { PresetColorType, PresetStatusColorType } from '../_util/colors';
import { pickClosable, useClosable } from '../_util/hooks';
import type { ClosableType } from '../_util/hooks';
import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import { cloneElement, replaceElement } from '../_util/reactNode';
import type { LiteralUnion } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import Wave from '../_util/wave';
import { ConfigContext } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import CheckableTag from './CheckableTag';
import CheckableTagGroup from './CheckableTagGroup';
import useColor from './hooks/useColor';
import useStyle from './style';
import PresetCmp from './style/presetCmp';
import StatusCmp from './style/statusCmp';

export type { CheckableTagProps } from './CheckableTag';
export type { CheckableTagGroupProps } from './CheckableTagGroup';

export type TagSemanticType = {
  classNames?: {
    root?: string;
    icon?: string;
    content?: string;
    close?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    icon?: React.CSSProperties;
    content?: React.CSSProperties;
    close?: React.CSSProperties;
  };
};

export type TagSemanticAllType = GenerateSemantic<TagSemanticType, TagProps>;

/**
 * @summary Tag 标签 - 进行标记和分类的小标签
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {LiteralUnion<PresetColorType | PresetStatusColorType>} color - 标签色，可选预设色值（magenta / red / volcano / orange / gold / lime / green / cyan / blue / geekblue / purple）及状态色（success / processing / error / default / warning），默认 variant="solid" 时为 default
 * @attr {'filled' | 'solid' | 'outlined'} variant - 标签变体，默认 filled
 * @attr {ClosableType} closable - 是否显示关闭按钮，建议使用 closeIcon 替代
 * @attr {React.ReactNode} closeIcon - 自定义关闭按钮，设置为 null 或 false 时隐藏
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {React.ReactNode} icon - 设置图标
 * @attr {boolean} bordered - 是否带边框，已废弃，请使用 variant="filled" 替代
 * @attr {string} href - 点击跳转的地址，指定后 tag 会渲染成 a 标签
 * @attr {string} target - 相当于 a 标签的 target 属性，href 存在时生效
 * @attr {boolean} disabled - 是否禁用标签，默认 false
 * @attr {object} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {object} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @event {(e: React.MouseEvent<HTMLElement>) => void} onClose - 关闭时的回调，可通过 e.preventDefault() 阻止默认行为
 */
export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  color?: LiteralUnion<PresetColorType | PresetStatusColorType>;
  variant?: 'filled' | 'solid' | 'outlined';
  /** Advised to use closeIcon instead. */
  closable?: ClosableType;
  closeIcon?: React.ReactNode;
  onClose?: (e: React.MouseEvent<HTMLElement>) => void;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
  /** @deprecated Please use `variant="filled"` instead */
  bordered?: boolean;
  href?: string;
  target?: string;
  disabled?: boolean;
  classNames?: TagSemanticAllType['classNamesAndFn'];
  styles?: TagSemanticAllType['stylesAndFn'];
}

const InternalTag = React.forwardRef<HTMLSpanElement | HTMLAnchorElement, TagProps>(
  (props, ref) => {
    const {
      prefixCls: customizePrefixCls,
      className,
      rootClassName,
      style,
      children,
      icon,
      color,
      variant: _variant,
      onClose,
      bordered,
      disabled: customDisabled,
      href,
      target,
      styles,
      classNames,
      ...restProps
    } = props;

    const {
      getPrefixCls,
      direction,
      className: contextClassName,
      variant: contextVariant,
      style: contextStyle,
      classNames: contextClassNames,
      styles: contextStyles,
    } = useComponentConfig('tag');

    // ===================== Warnings =====================
    if (process.env.NODE_ENV !== 'production') {
      const warning = devUseWarning('Tag');
      warning.deprecated(bordered !== false, 'bordered={false}', 'variant="filled"');
      warning.deprecated(!color?.endsWith('-inverse'), 'color="xxx-inverse"', 'variant="solid"');
    }

    // ====================== Colors ======================
    const [mergedVariant, mergedColor, isPreset, isStatus, customTagStyle] = useColor(
      props,
      contextVariant,
    );

    const isInternalColor = isPreset || isStatus;

    // ===================== Disabled =====================
    const disabled = React.useContext(DisabledContext);
    const mergedDisabled = customDisabled ?? disabled;

    const { tag: tagContext } = React.useContext(ConfigContext);
    const [visible, setVisible] = React.useState(true);

    const domProps = omit(restProps, ['closeIcon', 'closable']);

    // =========== Merged Props for Semantic ===========
    const mergedProps: TagProps = {
      ...props,
      color: mergedColor,
      variant: mergedVariant,
      disabled: mergedDisabled,
    };

    // ====================== Styles ======================
    const [mergedClassNames, mergedStyles] = useMergeSemantic(
      [contextClassNames, classNames],
      [contextStyles, styles],
      {
        props: mergedProps,
      },
    );

    const tagStyle = React.useMemo(() => {
      let nextTagStyle: React.CSSProperties = { ...mergedStyles.root, ...contextStyle, ...style };

      if (!mergedDisabled) {
        nextTagStyle = { ...customTagStyle, ...nextTagStyle };
      }

      return nextTagStyle;
    }, [mergedStyles.root, contextStyle, style, customTagStyle, mergedDisabled]);

    const prefixCls = getPrefixCls('tag', customizePrefixCls);
    const [hashId, cssVarCls] = useStyle(prefixCls);

    const tagClassName = clsx(
      prefixCls,
      contextClassName,
      mergedClassNames.root,
      `${prefixCls}-${mergedVariant}`,
      {
        [`${prefixCls}-${mergedColor}`]: isInternalColor,
        [`${prefixCls}-hidden`]: !visible,
        [`${prefixCls}-rtl`]: direction === 'rtl',
        [`${prefixCls}-disabled`]: mergedDisabled,
      },
      className,
      rootClassName,
      hashId,
      cssVarCls,
    );

    // ===================== Closable =====================
    const triggerClose: React.MouseEventHandler<HTMLElement> = (e) => {
      if (mergedDisabled) {
        return;
      }
      e.stopPropagation();
      onClose?.(e);

      if (e.defaultPrevented) {
        return;
      }
      setVisible(false);
    };

    const handleCloseKeyDown: React.KeyboardEventHandler<HTMLElement> = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.currentTarget.click();
      }
    };

    const [, mergedCloseIcon] = useClosable(pickClosable(props), pickClosable(tagContext), {
      closable: false,
      closeIconRender: (iconNode: React.ReactNode) => {
        const replacement = (
          <span
            role="button"
            tabIndex={mergedDisabled ? -1 : 0}
            aria-disabled={mergedDisabled || undefined}
            className={clsx(`${prefixCls}-close-icon`, mergedClassNames.close)}
            onClick={triggerClose}
            onKeyDown={handleCloseKeyDown}
            style={mergedStyles.close}
          >
            {iconNode}
          </span>
        );
        return replaceElement(iconNode, replacement, (originProps) => ({
          onClick: (e: React.MouseEvent<HTMLElement>) => {
            originProps?.onClick?.(e);
            triggerClose(e);
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
            originProps?.onKeyDown?.(e);

            if (!e.defaultPrevented) {
              handleCloseKeyDown(e);
            }
          },
          role: 'button',
          tabIndex: mergedDisabled ? -1 : 0,
          'aria-disabled': mergedDisabled || undefined,
          className: clsx(
            originProps?.className,
            `${prefixCls}-close-icon`,
            mergedClassNames.close,
          ),
          style: { ...mergedStyles.close, ...originProps?.style },
        }));
      },
    });

    // ====================== Render ======================
    const isNeedWave =
      isFunction(restProps.onClick) ||
      (children && (children as React.ReactElement<any>).type === 'a');

    const iconNode: React.ReactNode = cloneElement(icon, {
      className: clsx(
        React.isValidElement<{ className?: string }>(icon) ? icon.props?.className : undefined,
        mergedClassNames.icon,
      ),
      style: mergedStyles.icon,
    });

    const child: React.ReactNode = iconNode ? (
      <>
        {iconNode}
        {children && (
          <span className={mergedClassNames.content} style={mergedStyles.content}>
            {children}
          </span>
        )}
      </>
    ) : (
      children
    );

    const TagWrapper = href ? 'a' : 'span';

    const tagNode: React.ReactNode = (
      <TagWrapper
        {...domProps}
        ref={ref as React.Ref<HTMLAnchorElement & HTMLSpanElement>}
        className={tagClassName}
        style={tagStyle}
        href={mergedDisabled ? undefined : href}
        target={target}
        onClick={mergedDisabled ? undefined : domProps.onClick}
        {...(href && mergedDisabled ? { 'aria-disabled': true } : {})}
      >
        {child}
        {mergedCloseIcon}
        {isPreset && <PresetCmp key="preset" prefixCls={prefixCls} />}
        {isStatus && <StatusCmp key="status" prefixCls={prefixCls} />}
      </TagWrapper>
    );

    return isNeedWave ? <Wave component="Tag">{tagNode}</Wave> : tagNode;
  },
);

export type TagType = typeof InternalTag & {
  CheckableTag: typeof CheckableTag;
  CheckableTagGroup: typeof CheckableTagGroup;
};

const Tag = InternalTag as TagType;

if (process.env.NODE_ENV !== 'production') {
  Tag.displayName = 'Tag';
}

Tag.CheckableTag = CheckableTag;
Tag.CheckableTagGroup = CheckableTagGroup;

export default Tag;
