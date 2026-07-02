import type { ReactNode } from 'react';
import type { QRProps } from '@rc-component/qrcode';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { Locale } from '../locale';

type ImageSettings = QRProps['imageSettings'];

export type { ImageSettings, QRProps };

export type QRPropsCanvas = QRProps & React.CanvasHTMLAttributes<HTMLCanvasElement>;

export type QRPropsSvg = QRProps & React.SVGAttributes<SVGSVGElement>;

export type QRStatus = 'active' | 'expired' | 'loading' | 'scanned';

export type StatusRenderInfo = {
  status: Exclude<QRStatus, 'active'>;
  locale: Locale['QRCode'];
  onRefresh?: () => void;
};

export type QRCodeSemanticType = {
  classNames?: {
    root?: string;
    cover?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    cover?: React.CSSProperties;
  };
};

export type QRCodeSemanticAllType = GenerateSemantic<QRCodeSemanticType, QRCodeProps>;

/**
 * @summary QRCode 二维码 - 能够将文本转换生成二维码的组件，支持自定义配色和 Logo 配置
 * @attr {'canvas' | 'svg'} type - 渲染类型，默认 canvas
 * @attr {string} className - 自定义类名
 * @attr {string} rootClassName - 根节点类名
 * @attr {string} prefixCls - 样式前缀
 * @attr {string} icon - 二维码中图片的地址（目前只支持图片地址）
 * @attr {number | { width: number; height: number }} iconSize - 二维码中图片的大小，默认 40
 * @attr {boolean} bordered - 是否有边框，默认 true
 * @attr {'L' | 'M' | 'Q' | 'H'} errorLevel - 二维码纠错等级，默认 M
 * @attr {QRStatus} status - 二维码状态，可选 active / expired / loading / scanned，默认 active
 * @attr {QRCodeSemanticAllType['classNamesAndFn']} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {QRCodeSemanticAllType['stylesAndFn']} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {string | string[]} value - 扫描后的文本
 * @attr {number} size - 二维码大小，默认 160
 * @attr {string} color - 二维码颜色，默认 #000
 * @attr {string} bgColor - 二维码背景颜色，默认 transparent
 * @attr {number} marginSize - 留白（安静区）大小（单位为模块数），0 表示无留白，默认 0
 * @attr {boolean} boostLevel - 如果启用，自动提升纠错等级，默认 true
 * @attr {(info: StatusRenderInfo) => ReactNode} statusRender - 自定义状态渲染器
 * @event {function} onRefresh - 点击刷新的回调
 */
export interface QRCodeProps extends QRProps, React.HTMLAttributes<HTMLDivElement> {
  type?: 'canvas' | 'svg';
  className?: string;
  rootClassName?: string;
  prefixCls?: string;
  icon?: string;
  iconSize?: number | { width: number; height: number };
  bordered?: boolean;
  errorLevel?: 'L' | 'M' | 'Q' | 'H';
  status?: QRStatus;
  onRefresh?: () => void;
  statusRender?: (info: StatusRenderInfo) => ReactNode;
  classNames?: QRCodeSemanticAllType['classNamesAndFn'];
  styles?: QRCodeSemanticAllType['stylesAndFn'];
}
