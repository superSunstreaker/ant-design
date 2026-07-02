import dayjsGenerateConfig from '@rc-component/picker/generate/dayjs';
import type { Dayjs } from 'dayjs';

import genPurePanel from '../_util/PurePanel';
import generatePicker from './generatePicker';
import type {
  RangePickerProps as BaseRangePickerProps,
  DatePickerSemanticType,
  PickerProps,
  PickerPropsWithMultiple,
} from './generatePicker/interface';

/**
 * @summary DatePicker 日期选择框 - 输入或选择日期的控件
 * @attr {boolean | { clearIcon?: ReactNode }} allowClear - 自定义清除按钮，默认 true
 * @attr {boolean} bordered - 已废弃，是否带边框，请使用 variant 替代
 * @attr {string} className - 选择器 className
 * @attr {Record<string, string>} classNames - 自定义组件内部各语义化结构的 class
 * @attr {(current: dayjs, info: { originNode: React.ReactElement, today: DateType, range?: 'start' | 'end', type: PanelMode, locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' }) => React.ReactNode} cellRender - 自定义单元格的内容
 * @attr {Record<string, React.ComponentType>} components - 自定义面板
 * @attr {boolean} defaultOpen - 是否默认展开控制弹层
 * @attr {boolean} disabled - 是否禁用，默认 false
 * @attr {(currentDate: dayjs, info: { from?: dayjs, type: Picker }) => boolean} disabledDate - 不可选择的日期
 * @attr {string} dropdownClassName - 已废弃，请使用 classNames.popup.root 替代
 * @attr {FormatType} format - 设置日期格式，支持数组多格式匹配
 * @attr {boolean} order - 多选、范围时是否自动排序，默认 true
 * @attr {boolean} preserveInvalidOnBlur - 失去焦点是否要清空输入框内无效内容，默认 false
 * @attr {string} popupClassName - 已废弃，请使用 classNames.popup.root 替代
 * @attr {(trigger: HTMLElement) => HTMLElement} getPopupContainer - 定义浮层的容器，默认为 body 上新建 div
 * @attr {boolean} inputReadOnly - 设置输入框为只读，默认 false
 * @attr {object} locale - 国际化配置
 * @attr {dayjs} minDate - 最小日期
 * @attr {dayjs} maxDate - 最大日期
 * @attr {'time' | 'date' | 'month' | 'year' | 'decade'} mode - 日期面板的状态
 * @attr {boolean} needConfirm - 是否需要确认按钮
 * @attr {ReactNode} nextIcon - 自定义下一个图标
 * @attr {boolean} open - 控制弹层是否展开
 * @attr {(panelNode: React.ReactNode) => React.ReactNode} panelRender - 自定义渲染面板
 * @attr {'date' | 'week' | 'month' | 'quarter' | 'year'} picker - 设置选择器类型，默认 date
 * @attr {string | [string, string]} placeholder - 输入框提示文字
 * @attr {'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'} placement - 选择框弹出的位置，默认 bottomLeft
 * @attr {ReactNode} prefix - 自定义前缀
 * @attr {ReactNode} prevIcon - 自定义上一个图标
 * @attr {false | 'hover'} previewValue - 用户选择日期悬停选项时输入字段的值临时更改方式，默认 hover
 * @attr {{ label: React.ReactNode, value: Dayjs | (() => Dayjs) }[]} presets - 预设时间范围快捷选择
 * @attr {'large' | 'medium' | 'small'} size - 输入框大小
 * @attr {'error' | 'warning'} status - 设置校验状态
 * @attr {CSSProperties} style - 自定义输入框样式
 * @attr {Record<string, CSSProperties>} styles - 自定义组件内部各语义化结构的行内 style
 * @attr {ReactNode} suffixIcon - 自定义的选择框后缀图标
 * @attr {ReactNode} superNextIcon - 自定义 >> 切换图标
 * @attr {ReactNode} superPrevIcon - 自定义 << 切换图标
 * @attr {Variant} variant - 形态变体，可选值为 outlined / borderless / filled / underlined，默认 outlined
 * @attr {dayjs} defaultPickerValue - 默认面板日期
 * @attr {dayjs} defaultValue - 默认日期
 * @attr {(date: dayjs) => void} disabledTime - 不可选择的时间
 * @attr {boolean} multiple - 是否为多选，默认 false
 * @attr {dayjs} pickerValue - 面板日期
 * @attr {(mode: PanelMode) => React.ReactNode} renderExtraFooter - 在面板中添加额外的页脚
 * @attr {boolean} showNow - 显示当前日期时间的快捷选择
 * @attr {Object | boolean} showTime - 增加时间选择功能
 * @attr {boolean} showWeek - 是否展示当前周，默认 false
 * @attr {dayjs} value - 日期
 * @event {() => void} onClear - 点击清除按钮时的回调
 * @event {(open: boolean) => void} onOpenChange - 弹出日历和关闭日历的回调
 * @event {(value: dayjs, mode: PanelMode) => void} onPanelChange - 日历面板切换的回调
 * @event {(date: dayjs | null, dateString: string | null) => void} onChange - 时间发生变化的回调
 * @event {() => void} onOk - 点击确定按钮的回调
 */
export type DatePickerProps<
  ValueType = Dayjs,
  IsMultiple extends boolean = boolean,
> = PickerPropsWithMultiple<Dayjs, PickerProps<Dayjs>, ValueType, IsMultiple>;
export type MonthPickerProps<ValueType = Dayjs | Dayjs> = Omit<
  DatePickerProps<ValueType>,
  'picker'
>;
export type WeekPickerProps<ValueType = Dayjs | Dayjs> = Omit<DatePickerProps<ValueType>, 'picker'>;
export type RangePickerProps = BaseRangePickerProps<Dayjs>;

export type { DatePickerSemanticType };

const DatePicker = generatePicker<Dayjs>(dayjsGenerateConfig);

export type DatePickerType = typeof DatePicker & {
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
  _InternalRangePanelDoNotUseOrYouWillBeFired: typeof PureRangePanel;
  generatePicker: typeof generatePicker;
};

// We don't care debug panel
/* istanbul ignore next */
const PurePanel = genPurePanel(DatePicker, 'popupAlign', undefined, 'picker');
(DatePicker as DatePickerType)._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;
const PureRangePanel = genPurePanel(DatePicker.RangePicker, 'popupAlign', undefined, 'picker');
(DatePicker as DatePickerType)._InternalRangePanelDoNotUseOrYouWillBeFired = PureRangePanel;
(DatePicker as DatePickerType).generatePicker = generatePicker;

export default DatePicker as DatePickerType;
