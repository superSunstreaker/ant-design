import * as React from 'react';
import FieldForm, { List, useWatch } from '@rc-component/form';
import type {
  FormRef,
  InternalNamePath,
  FormProps as RcFormProps,
  ValidateErrorEntity,
} from '@rc-component/form';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import type { Variant } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext, { DisabledContextProvider } from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import SizeContext from '../config-provider/SizeContext';
import type { ColProps } from '../grid/col';
import type { FormContextProps } from './context';
import { FormContext, FormProvider, NoFormStyle, VariantContext } from './context';
import type { FeedbackIcons } from './FormItem';
import type { FormTooltipProps } from './FormItemLabel';
import useForm from './hooks/useForm';
import type { FormInstance } from './hooks/useForm';
import useFormWarning from './hooks/useFormWarning';
import type { FormLabelAlign, ScrollFocusOptions } from './interface';
import useStyle from './style';
import ValidateMessagesContext from './validateMessagesContext';

export type RequiredMark =
  | boolean
  | 'optional'
  | ((labelNode: React.ReactNode, info: { required: boolean }) => React.ReactNode);
export type FormLayout = 'horizontal' | 'inline' | 'vertical';
export type FormItemLayout = 'horizontal' | 'vertical';

export type { ScrollFocusOptions };

export type FormSemanticType = {
  classNames?: {
    root?: string;
    label?: string;
    content?: string;
    help?: string;
    helpItem?: string;
    extra?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    label?: React.CSSProperties;
    content?: React.CSSProperties;
    help?: React.CSSProperties;
    helpItem?: React.CSSProperties;
    extra?: React.CSSProperties;
  };
};

export type FormSemanticAllType = GenerateSemantic<FormSemanticType, FormProps>;

/**
 * @summary Form 表单 - 高性能表单控件，自带数据域管理，包含数据录入、校验以及对应样式
 * @attr {FormSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {FormSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {string} prefixCls - 设置样式的 className 前缀
 * @attr {boolean} colon - 配置 Form.Item 的 colon 默认值，表示是否显示 label 后面的冒号（仅在 layout 为 horizontal 时有效），默认 true
 * @attr {string} name - 表单名称，会作为表单字段 id 前缀使用
 * @attr {FormLayout} layout - 表单布局，可选值为 horizontal / vertical / inline，默认 horizontal
 * @attr {FormLabelAlign} labelAlign - label 标签的文本对齐方式，可选值为 left / right，默认 right
 * @attr {boolean} labelWrap - label 标签的文本换行方式，默认 false
 * @attr {ColProps} labelCol - label 标签布局，同 Col 组件
 * @attr {ColProps} wrapperCol - 需要为输入控件设置布局样式时使用，用法同 labelCol
 * @attr {FormInstance<Values>} form - 经 Form.useForm() 创建的 form 控制实例，不提供时会自动创建
 * @attr {FeedbackIcons} feedbackIcons - 当 Form.Item 有 hasFeedback 属性时可以自定义图标
 * @attr {SizeType} size - 设置字段组件的尺寸（仅限 antd 组件），可选值为 small / medium / large
 * @attr {boolean} disabled - 设置表单组件禁用，仅对 antd 组件有效，默认 false
 * @attr {ScrollFocusOptions | boolean} scrollToFirstError - 提交失败自动滚动到第一个错误字段，默认 false
 * @attr {RequiredMark} requiredMark - 必选样式，可以切换为必选或者可选展示样式，默认 true
 * @attr {string} rootClassName - 设置根节点的 className
 * @attr {Variant} variant - 表单内控件变体，可选值为 outlined / borderless / filled / underlined，默认 outlined
 * @attr {FormTooltipProps} tooltip - 配置提示属性
 * @event {function} onFieldsChange - 字段更新时触发回调事件
 * @event {function} onFinish - 提交表单且数据验证成功后回调事件
 * @event {function} onFinishFailed - 提交表单且数据验证失败后回调事件
 * @event {function} onValuesChange - 字段值更新时触发回调事件
 */
export interface FormProps<Values = any> extends Omit<RcFormProps<Values>, 'form'> {
  classNames?: FormSemanticAllType['classNamesAndFn'];
  styles?: FormSemanticAllType['stylesAndFn'];
  prefixCls?: string;
  colon?: boolean;
  name?: string;
  layout?: FormLayout;
  labelAlign?: FormLabelAlign;
  labelWrap?: boolean;
  labelCol?: ColProps;
  wrapperCol?: ColProps;
  form?: FormInstance<Values>;
  feedbackIcons?: FeedbackIcons;
  size?: SizeType;
  disabled?: boolean;
  scrollToFirstError?: ScrollFocusOptions | boolean;
  requiredMark?: RequiredMark;
  rootClassName?: string;
  variant?: Variant;
  tooltip?: FormTooltipProps;
}

const InternalForm: React.ForwardRefRenderFunction<FormRef, FormProps> = (props, ref) => {
  const contextDisabled = React.useContext(DisabledContext);
  const {
    getPrefixCls,
    direction,
    requiredMark: contextRequiredMark,
    colon: contextColon,
    scrollToFirstError: contextScrollToFirstError,
    className: contextClassName,
    style: contextStyle,
    styles: contextStyles,
    classNames: contextClassNames,
    tooltip: contextTooltip,
    labelAlign: contextLabelAlign,
    labelWrap: contextLabelWrap,
  } = useComponentConfig('form');

  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    size,
    disabled = contextDisabled,
    form,
    colon,
    labelAlign,
    labelWrap,
    labelCol,
    wrapperCol,
    layout = 'horizontal',
    scrollToFirstError,
    requiredMark,
    onFinishFailed,
    name,
    style,
    feedbackIcons,
    variant,
    classNames,
    styles,
    tooltip,
    ...restFormProps
  } = props;

  const mergedSize = useSize(size);

  const contextValidateMessages = React.useContext(ValidateMessagesContext);

  if (process.env.NODE_ENV !== 'production') {
    useFormWarning(props);
  }

  const mergedRequiredMark = React.useMemo(() => {
    if (requiredMark !== undefined) {
      return requiredMark;
    }

    if (contextRequiredMark !== undefined) {
      return contextRequiredMark;
    }

    return true;
  }, [requiredMark, contextRequiredMark]);

  const mergedColon = colon ?? contextColon;

  const mergedLabelAlign = labelAlign ?? contextLabelAlign;

  const mergedLabelWrap = labelWrap ?? contextLabelWrap;

  const mergedTooltip = { ...contextTooltip, ...tooltip };

  const prefixCls = getPrefixCls('form', customizePrefixCls);

  // Style
  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  // =========== Merged Props for Semantic ===========
  const mergedProps: FormProps = {
    ...props,
    size: mergedSize,
    disabled,
    layout,
    colon: mergedColon,
    requiredMark: mergedRequiredMark,
    labelAlign: mergedLabelAlign,
    labelWrap: mergedLabelWrap,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    FormSemanticAllType['classNames'],
    FormSemanticAllType['styles'],
    FormProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const formClassName = clsx(
    prefixCls,
    `${prefixCls}-${layout}`,
    {
      [`${prefixCls}-hide-required-mark`]: mergedRequiredMark === false, // todo: remove in next major version
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-large`]: mergedSize === 'large',
      [`${prefixCls}-small`]: mergedSize === 'small',
    },
    cssVarCls,
    rootCls,
    hashId,
    contextClassName,
    className,
    rootClassName,
    mergedClassNames.root,
  );

  const [wrapForm] = useForm(form);
  const { __INTERNAL__ } = wrapForm;
  __INTERNAL__.name = name;

  const formContextValue = React.useMemo<FormContextProps>(
    () => ({
      name,
      labelAlign: mergedLabelAlign,
      labelCol,
      labelWrap: mergedLabelWrap,
      wrapperCol,
      layout,
      colon: mergedColon,
      requiredMark: mergedRequiredMark,
      itemRef: __INTERNAL__.itemRef,
      form: wrapForm,
      feedbackIcons,
      tooltip: mergedTooltip,
      classNames: mergedClassNames,
      styles: mergedStyles,
    }),
    [
      name,
      mergedLabelAlign,
      mergedLabelWrap,
      labelCol,
      wrapperCol,
      layout,
      mergedColon,
      mergedRequiredMark,
      wrapForm,
      feedbackIcons,
      mergedClassNames,
      mergedStyles,
      mergedTooltip,
    ],
  );

  const nativeElementRef = React.useRef<FormRef>(null);
  React.useImperativeHandle(ref, () => ({
    ...wrapForm,
    nativeElement: nativeElementRef.current?.nativeElement,
  }));

  const scrollToField = (options: ScrollFocusOptions | boolean, fieldName: InternalNamePath) => {
    if (options) {
      let defaultScrollToFirstError: ScrollFocusOptions = { block: 'nearest' };
      if (isPlainObject(options)) {
        defaultScrollToFirstError = { ...defaultScrollToFirstError, ...options };
      }
      wrapForm.scrollToField(fieldName, defaultScrollToFirstError);
    }
  };

  const onInternalFinishFailed = (errorInfo: ValidateErrorEntity) => {
    onFinishFailed?.(errorInfo);
    if (errorInfo.errorFields.length) {
      const fieldName = errorInfo.errorFields[0].name;
      if (scrollToFirstError !== undefined) {
        scrollToField(scrollToFirstError, fieldName);
        return;
      }

      if (contextScrollToFirstError !== undefined) {
        scrollToField(contextScrollToFirstError, fieldName);
      }
    }
  };

  return (
    <VariantContext.Provider value={variant}>
      <DisabledContextProvider disabled={disabled}>
        <SizeContext.Provider value={mergedSize}>
          <FormProvider
            {...{
              // This is not list in API, we pass with spread
              validateMessages: contextValidateMessages,
            }}
          >
            <FormContext.Provider value={formContextValue}>
              <NoFormStyle status>
                <FieldForm
                  id={name}
                  {...restFormProps}
                  name={name}
                  onFinishFailed={onInternalFinishFailed}
                  form={wrapForm}
                  ref={nativeElementRef}
                  style={mergedStyles?.root}
                  className={formClassName}
                />
              </NoFormStyle>
            </FormContext.Provider>
          </FormProvider>
        </SizeContext.Provider>
      </DisabledContextProvider>
    </VariantContext.Provider>
  );
};

const Form = React.forwardRef<FormRef, FormProps>(InternalForm) as (<Values = any>(
  props: React.PropsWithChildren<FormProps<Values>> & React.RefAttributes<FormRef<Values>>,
) => React.ReactElement) &
  Pick<React.FC, 'displayName'>;

if (process.env.NODE_ENV !== 'production') {
  Form.displayName = 'Form';
}

export { type FormInstance, List, useForm, useWatch };

export default Form;
