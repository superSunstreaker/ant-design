import * as React from 'react';
import ExclamationCircleFilled from '@ant-design/icons/ExclamationCircleFilled';
import { omit, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import type { RenderFunction } from '../_util/getRenderPropValue';
import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { devUseWarning } from '../_util/warning';
import type { ButtonProps, LegacyButtonType } from '../button/Button';
import { useComponentConfig } from '../config-provider/context';
import type { PopoverProps, PopoverSemanticType } from '../popover';
import Popover from '../popover';
import type { AbstractTooltipProps, TooltipRef } from '../tooltip';
import useMergedArrow from '../tooltip/hook/useMergedArrow';
import PurePanel, { Overlay } from './PurePanel';
import useStyle from './style';

export type PopconfirmSemanticType = {
  classNames?: PopoverSemanticType['classNames'] & {
    icon?: string;
  };
  styles?: PopoverSemanticType['styles'] & {
    icon?: React.CSSProperties;
  };
};

export type PopconfirmSemanticAllType = GenerateSemantic<PopconfirmSemanticType, PopconfirmProps>;

/**
 * @summary Popconfirm 气泡确认框 - 点击元素，弹出气泡式的确认框
 * @attr {React.ReactNode | RenderFunction} title - 确认框标题
 * @attr {React.ReactNode | RenderFunction} description - 确认内容的详细描述
 * @attr {boolean} disabled - 阻止点击 Popconfirm 子元素时弹出确认框，默认 false
 * @attr {React.ReactNode} okText - 确认按钮文字，默认 确定
 * @attr {LegacyButtonType} okType - 确认按钮类型，默认 primary
 * @attr {React.ReactNode} cancelText - 取消按钮文字，默认 取消
 * @attr {ButtonProps} okButtonProps - ok 按钮 props
 * @attr {ButtonProps} cancelButtonProps - cancel 按钮 props
 * @attr {boolean} showCancel - 是否显示取消按钮，默认 true
 * @attr {React.ReactNode} icon - 自定义弹出气泡 Icon 图标，默认 ExclamationCircleFilled
 * @attr {PopconfirmSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {PopconfirmSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @event {React.MouseEvent<HTMLElement>} onConfirm - 点击确认的回调
 * @event {React.MouseEvent<HTMLElement>} onCancel - 点击取消的回调
 * @event {(open: boolean) => void} onOpenChange - 显示隐藏的回调
 * @event {React.MouseEvent<HTMLElement>} onPopupClick - 弹出气泡点击事件
 */
export interface PopconfirmProps extends AbstractTooltipProps {
  title: React.ReactNode | RenderFunction;
  description?: React.ReactNode | RenderFunction;
  disabled?: boolean;
  onConfirm?: (e?: React.MouseEvent<HTMLElement>) => void;
  onCancel?: (e?: React.MouseEvent<HTMLElement>) => void;
  okText?: React.ReactNode;
  okType?: LegacyButtonType;
  cancelText?: React.ReactNode;
  okButtonProps?: ButtonProps;
  cancelButtonProps?: ButtonProps;
  showCancel?: boolean;
  icon?: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  onPopupClick?: (e: React.MouseEvent<HTMLElement>) => void;
  classNames?: PopconfirmSemanticAllType['classNamesAndFn'];
  styles?: PopconfirmSemanticAllType['stylesAndFn'];
}

export interface PopconfirmState {
  open?: boolean;
}

const InternalPopconfirm = React.forwardRef<TooltipRef, PopconfirmProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    placement = 'top',
    trigger,
    okType = 'primary',
    icon = <ExclamationCircleFilled />,
    children,
    overlayClassName,
    onOpenChange,
    overlayStyle,
    styles,
    arrow: popconfirmArrow,
    classNames,
    ...restProps
  } = props;
  const {
    getPrefixCls,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
    arrow: contextArrow,
    trigger: contextTrigger,
  } = useComponentConfig('popconfirm');
  const [open, setOpen] = useControlledState(props.defaultOpen ?? false, props.open);
  const mergedArrow = useMergedArrow(popconfirmArrow, contextArrow);
  const mergedTrigger = trigger || contextTrigger || 'click';

  // ========================== Warning ===========================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Popconfirm');

    warning(
      !onOpenChange || onOpenChange.length <= 1,
      'usage',
      'The second `onOpenChange` parameter is internal and unsupported. Please lock to a previous version if needed.',
    );
  }

  const settingOpen: PopoverProps['onOpenChange'] = (value) => {
    setOpen(value);
    onOpenChange?.(value);
  };

  const close = () => {
    settingOpen(false);
  };

  const onConfirm = (e: React.MouseEvent<HTMLButtonElement>) => props.onConfirm?.call(this, e);

  const onCancel = (e: React.MouseEvent<HTMLButtonElement>) => {
    settingOpen(false);
    props.onCancel?.call(this, e);
  };

  const onInternalOpenChange: PopoverProps['onOpenChange'] = (value) => {
    const { disabled = false } = props;
    if (disabled) {
      return;
    }
    settingOpen(value);
  };

  const prefixCls = getPrefixCls('popconfirm', customizePrefixCls);

  const mergedProps: PopconfirmProps = {
    ...props,
    placement,
    trigger: mergedTrigger,
    okType,
    overlayStyle,
    styles,
    classNames,
  };

  const [mergedClassNames, mergedStyles] = useMergeSemantic(
    [contextClassNames, classNames],
    [contextStyles, styles],
    {
      props: mergedProps,
    },
  );

  const rootClassNames = clsx(prefixCls, contextClassName, overlayClassName, mergedClassNames.root);

  useStyle(prefixCls);

  return (
    <Popover
      arrow={mergedArrow}
      {...omit(restProps, ['title'])}
      trigger={mergedTrigger}
      placement={placement}
      onOpenChange={onInternalOpenChange}
      open={open}
      ref={ref}
      classNames={{
        root: rootClassNames,
        container: mergedClassNames.container,
        arrow: mergedClassNames.arrow,
      }}
      styles={{
        root: { ...contextStyle, ...mergedStyles.root, ...overlayStyle },
        container: mergedStyles.container,
        arrow: mergedStyles.arrow,
      }}
      content={
        <Overlay
          okType={okType}
          icon={icon}
          {...props}
          prefixCls={prefixCls}
          close={close}
          onConfirm={onConfirm}
          onCancel={onCancel}
          classNames={mergedClassNames}
          styles={mergedStyles}
        />
      }
      data-popover-inject
    >
      {children}
    </Popover>
  );
});

type CompoundedComponent = typeof InternalPopconfirm & {
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
};

const Popconfirm = InternalPopconfirm as CompoundedComponent;

// We don't care debug panel
/* istanbul ignore next */
Popconfirm._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

if (process.env.NODE_ENV !== 'production') {
  Popconfirm.displayName = 'Popconfirm';
}

export default Popconfirm;
