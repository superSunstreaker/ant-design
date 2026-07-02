import * as React from 'react';
import RcMentions from '@rc-component/mentions';
import type { MentionsProps as RcMentionsProps } from '@rc-component/mentions';
import { composeRef } from '@rc-component/util';
import { clsx } from 'clsx';

import { useAllowClear, useZIndex } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import genPurePanel from '../_util/PurePanel';
import type { InputStatus } from '../_util/statusUtils';
import { getMergedStatus, getStatusClassNames } from '../_util/statusUtils';
import toList from '../_util/toList';
import { devUseWarning } from '../_util/warning';
import { ConfigContext } from '../config-provider';
import type { Variant } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DefaultRenderEmpty from '../config-provider/defaultRenderEmpty';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import { FormItemInputContext } from '../form/context';
import useVariant from '../form/hooks/useVariants';
import Spin from '../spin';
import useStyle from './style';

export const { Option } = RcMentions;

function loadingFilterOption() {
  return true;
}

export type MentionPlacement = 'top' | 'bottom';

export type MentionsOptionProps = NonNullable<RcMentionsProps['options']>[number];
type RcMentionsRef = React.ComponentRef<typeof RcMentions>;

export interface OptionProps {
  value: string;
  children: React.ReactNode;
  [key: string]: any;
}

export type MentionSemanticType = {
  classNames?: {
    root?: string;
    textarea?: string;
    popup?: string;
    suffix?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    textarea?: React.CSSProperties;
    popup?: React.CSSProperties;
    suffix?: React.CSSProperties;
  };
};

export type MentionSemanticAllType = GenerateSemantic<MentionSemanticType, MentionProps>;

/**
 * @summary Mentions 提及 - 用于在输入中提及某人或某事，常用于发布、聊天或评论功能
 * @attr {string} rootClassName - 设置根节点的 className
 * @attr {boolean} loading - 是否加载中
 * @attr {InputStatus} status - 设置校验状态，可选值为 error / warning / success / validating
 * @attr {MentionsOptionProps[]} options - 选项配置，默认 []
 * @attr {string} popupClassName - 弹出层类名
 * @attr {Variant} variant - 形态变体，可选值为 outlined / borderless / filled / underlined，默认 outlined
 * @attr {MentionSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {MentionSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {SizeType} size - 控件大小，可选值为 large / medium / small
 * @attr {boolean | { clearIcon?: ReactNode, disabled?: boolean }} allowClear - 可以点击清除图标删除内容，默认 false
 * @attr {boolean | object} autoSize - 自适应内容高度，可设置为 true / false 或对象，默认 false
 * @attr {string} defaultValue - 默认值
 * @attr {false | ((input: string, option: OptionProps) => boolean)} filterOption - 自定义过滤逻辑
 * @attr {() => HTMLElement} getPopupContainer - 指定建议框挂载的 HTML 节点
 * @attr {ReactNode} notFoundContent - 当下拉列表为空时显示的内容，默认 Not Found
 * @attr {MentionPlacement} placement - 弹出层展示位置，可选值为 top / bottom，默认 bottom
 * @attr {string | string[]} prefix - 设置触发关键字，默认 @
 * @attr {string} split - 设置选中项前后分隔符，默认空格
 * @attr {(text: string, props: MentionsProps) => void} validateSearch - 自定义触发验证逻辑
 * @attr {string} value - 设置值
 * @event {function} onBlur - 失去焦点时触发
 * @event {function} onChange - 值改变时触发
 * @event {function} onClear - 按下清除按钮的回调
 * @event {function} onFocus - 获得焦点时触发
 * @event {function} onResize - resize 回调
 * @event {function} onSearch - 搜索时触发
 * @event {function} onSelect - 选择选项时触发
 * @event {function} onPopupScroll - 滚动时触发
 */
export interface MentionProps extends Omit<RcMentionsProps, 'suffix' | 'classNames' | 'styles'> {
  rootClassName?: string;
  loading?: boolean;
  status?: InputStatus;
  options?: MentionsOptionProps[];
  popupClassName?: string;
  /**
   * @since 5.13.0
   * @default "outlined"
   */
  variant?: Variant;
  classNames?: MentionSemanticAllType['classNamesAndFn'];
  styles?: MentionSemanticAllType['stylesAndFn'];
  size?: SizeType;
}

export interface MentionsProps extends MentionProps {}

export interface MentionsRef extends RcMentionsRef {}

interface MentionsConfig {
  prefix?: string | string[];
  split?: string;
}

interface MentionsEntity {
  prefix: string;
  value: string;
}

const InternalMentions = React.forwardRef<MentionsRef, MentionProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    disabled: customDisabled,
    loading,
    filterOption,
    children,
    notFoundContent,
    options,
    status: customStatus,
    allowClear,
    popupClassName,
    style,
    variant: customVariant,
    classNames,
    styles,
    size: customSize,
    ...restProps
  } = props;
  const [focused, setFocused] = React.useState(false);
  const innerRef = React.useRef<MentionsRef>(null);
  const mergedRef = composeRef(ref, innerRef);

  // ===================== Size =====================
  const mergedSize = useSize((ctx) => customSize ?? ctx);

  // =================== Warning =====================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Mentions');
    warning.deprecated(!children, 'Mentions.Option', 'options');
  }

  const {
    getPrefixCls,
    direction,
    allowClear: contextAllowClear,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('mentions');
  const { renderEmpty } = React.useContext(ConfigContext);
  const {
    status: contextStatus,
    hasFeedback,
    feedbackIcon,
  } = React.useContext(FormItemInputContext);
  const mergedStatus = getMergedStatus(contextStatus, customStatus);
  // ===================== Disabled =====================
  const contextDisabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? contextDisabled;

  const prefixCls = getPrefixCls('mentions', customizePrefixCls);

  // =========== Merged Props for Semantic ===========
  const mergedProps: MentionProps = {
    ...props,
    disabled: mergedDisabled,
    status: mergedStatus,
    variant: customVariant,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    MentionSemanticAllType['classNames'],
    MentionSemanticAllType['styles'],
    MentionProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const onFocus: React.FocusEventHandler<HTMLTextAreaElement> = (...args) => {
    if (restProps.onFocus) {
      restProps.onFocus(...args);
    }
    setFocused(true);
  };

  const onBlur: React.FocusEventHandler<HTMLTextAreaElement> = (...args) => {
    if (restProps.onBlur) {
      restProps.onBlur(...args);
    }

    setFocused(false);
  };

  const notFoundContentEle = React.useMemo<React.ReactNode>(() => {
    if (notFoundContent !== undefined) {
      return notFoundContent;
    }
    return renderEmpty?.('Select') || <DefaultRenderEmpty componentName="Select" />;
  }, [notFoundContent, renderEmpty]);

  const mentionOptions = React.useMemo<React.ReactNode>(() => {
    if (loading) {
      return (
        <Option value="ANTD_SEARCHING" disabled>
          <Spin size="small" />
        </Option>
      );
    }
    return children;
  }, [loading, children]);

  const mergedOptions = loading
    ? [
        {
          value: 'ANTD_SEARCHING',
          disabled: true,
          label: <Spin size="small" />,
        },
      ]
    : options;

  const mentionsfilterOption = loading ? loadingFilterOption : filterOption;

  const mergedAllowClear = useAllowClear({
    allowClear,
    contextAllowClear,
    defaultAllowClear: false,
    componentName: 'Mentions',
  });

  // Style
  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  const [variant, enableVariantCls] = useVariant('mentions', customVariant);

  // ====================== zIndex =========================
  const [zIndex] = useZIndex('SelectLike', mergedStyles.popup?.zIndex as number);

  const suffixNode = hasFeedback && <>{feedbackIcon}</>;

  const mergedClassName = clsx(
    contextClassName,
    className,
    rootClassName,
    cssVarCls,
    rootCls,
    mergedClassNames.root,
    {
      [`${prefixCls}-sm`]: mergedSize === 'small',
      [`${prefixCls}-lg`]: mergedSize === 'large',
    },
  );

  return (
    <RcMentions
      silent={loading}
      prefixCls={prefixCls}
      notFoundContent={notFoundContentEle}
      className={mergedClassName}
      disabled={mergedDisabled}
      allowClear={mergedAllowClear}
      direction={direction}
      style={mergedStyles.root}
      {...restProps}
      filterOption={mentionsfilterOption}
      onFocus={onFocus}
      onBlur={onBlur}
      ref={mergedRef}
      options={mergedOptions}
      suffix={suffixNode}
      styles={{
        textarea: mergedStyles.textarea,
        popup: { ...mergedStyles.popup, zIndex },
        suffix: mergedStyles.suffix,
      }}
      classNames={{
        textarea: clsx(mergedClassNames.textarea),
        popup: clsx(
          mergedClassNames.popup,
          popupClassName,
          rootClassName,
          hashId,
          cssVarCls,
          rootCls,
        ),
        suffix: mergedClassNames.suffix,
        mentions: clsx(
          {
            [`${prefixCls}-disabled`]: mergedDisabled,
            [`${prefixCls}-focused`]: focused,
            [`${prefixCls}-rtl`]: direction === 'rtl',
          },
          hashId,
        ),
        variant: clsx(
          {
            [`${prefixCls}-${variant}`]: enableVariantCls,
          },
          getStatusClassNames(prefixCls, mergedStatus),
        ),
        affixWrapper: hashId,
      }}
    >
      {mentionOptions}
    </RcMentions>
  );
});

type CompoundedComponent = typeof InternalMentions & {
  Option: typeof Option;
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
  getMentions: (value: string, config?: MentionsConfig) => MentionsEntity[];
};

const Mentions = InternalMentions as CompoundedComponent;

if (process.env.NODE_ENV !== 'production') {
  Mentions.displayName = 'Mentions';
}

Mentions.Option = Option;

// We don't care debug panel
/* istanbul ignore next */
const PurePanel = genPurePanel(Mentions, undefined, undefined, 'mentions');
Mentions._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

Mentions.getMentions = (value = '', config: MentionsConfig = {}): MentionsEntity[] => {
  const { prefix = '@', split = ' ' } = config;
  const prefixList: string[] = toList(prefix);

  return value.split(split).reduce<MentionsEntity[]>((list, str = '') => {
    let hitPrefix: string | null = null;

    prefixList.some((prefixStr) => {
      const startStr = str.slice(0, prefixStr.length);
      if (startStr === prefixStr) {
        hitPrefix = prefixStr;
        return true;
      }
      return false;
    });

    if (hitPrefix !== null) {
      const entity = {
        prefix: hitPrefix,
        value: str.slice((hitPrefix as string).length),
      };
      if (entity.value) {
        list.push(entity);
      }
    }
    return list;
  }, []);
};

export default Mentions;
