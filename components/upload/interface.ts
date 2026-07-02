import type * as React from 'react';
import type {
  AcceptConfig,
  RcFile as OriRcFile,
  UploadRequestOption as RcCustomRequestOptions,
  UploadProps as RcUploadProps,
} from '@rc-component/upload';

import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import type { ProgressAriaProps, ProgressProps } from '../progress';

export interface RcFile extends OriRcFile {
  readonly lastModifiedDate: Date;
}

export type UploadFileStatus = 'error' | 'done' | 'uploading' | 'removed';

export interface HttpRequestHeader {
  [key: string]: string;
}

export interface UploadFile<T = any> extends ProgressAriaProps {
  uid: string;
  size?: number;
  name: string;
  fileName?: string;
  lastModified?: number;
  lastModifiedDate?: Date;
  url?: string;
  status?: UploadFileStatus;
  percent?: number;
  thumbUrl?: string;
  crossOrigin?: React.ImgHTMLAttributes<HTMLImageElement>['crossOrigin'];
  originFileObj?: RcFile;
  response?: T;
  error?: any;
  linkProps?: any;
  type?: string;
  xhr?: T;
  preview?: string;
}

export interface InternalUploadFile<T = any> extends UploadFile<T> {
  originFileObj: RcFile;
}

export interface UploadChangeParam<T = UploadFile> {
  // https://github.com/ant-design/ant-design/issues/14420
  file: T;
  fileList: T[];
  event?: { percent: number };
}

export interface ShowUploadListInterface<T = any> {
  extra?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  showRemoveIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showPreviewIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showDownloadIcon?: boolean | ((file: UploadFile<T>) => boolean);
  removeIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  downloadIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  previewIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
}

export interface UploadLocale {
  uploading?: string;
  removeFile?: string;
  downloadFile?: string;
  uploadError?: string;
  previewFile?: string;
}

export type UploadType = 'drag' | 'select';
export type UploadListType = 'text' | 'picture' | 'picture-card' | 'picture-circle';
export type UploadListProgressProps = Omit<ProgressProps, 'percent' | 'type'>;

export type ItemRender<T = any> = (
  originNode: React.ReactElement,
  file: UploadFile<T>,
  fileList: Array<UploadFile<T>>,
  actions: {
    download: () => void;
    preview: () => void;
    remove: () => void;
  },
) => React.ReactNode;

type PreviewFileHandler = (file: File | Blob) => PromiseLike<string>;

type BeforeUploadValueType = void | boolean | string | Blob | File;

export type UploadSemanticType = {
  classNames?: {
    root?: string;
    list?: string;
    item?: string;
    trigger?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    list?: React.CSSProperties;
    item?: React.CSSProperties;
    trigger?: React.CSSProperties;
  };
};

export type UploadSemanticAllType<T = any> = GenerateSemantic<UploadSemanticType, UploadProps<T>>;

/**
 * @summary Upload 上传 - 文件选择上传和拖拽上传控件
 * @attr {UploadType} type - 上传类型，可选值为 drag / select
 * @attr {string} name - 发到后台的文件参数名，默认 file
 * @attr {Array<UploadFile<T>>} defaultFileList - 默认已经上传的文件列表
 * @attr {Array<UploadFile<T>>} fileList - 已经上传的文件列表（受控）
 * @attr {string | ((file: RcFile) => string) | ((file: RcFile) => PromiseLike<string>)} action - 上传的地址
 * @attr {boolean} directory - 支持上传文件夹，默认 false
 * @attr {Record<string, unknown> | ((file: UploadFile<T>) => Record<string, unknown> | Promise<Record<string, unknown>>)} data - 上传所需额外参数或返回上传额外参数的方法
 * @attr {'POST' | 'PUT' | 'PATCH' | 'post' | 'put' | 'patch'} method - 上传请求的 http method，默认 post
 * @attr {HttpRequestHeader} headers - 设置上传的请求头部
 * @attr {boolean | ShowUploadListInterface<T>} showUploadList - 是否展示文件列表，可设为对象进行单独配置，默认 true
 * @attr {boolean} multiple - 是否支持多选文件，默认 false
 * @attr {string | AcceptConfig} accept - 接受上传的文件类型
 * @attr {(file: RcFile, fileList: RcFile[]) => BeforeUploadValueType | Promise<BeforeUploadValueType>} beforeUpload - 上传文件之前的钩子，参数为上传的文件，若返回 false 则停止上传
 * @attr {UploadListType} listType - 上传列表的内建样式，可选值为 text / picture / picture-card / picture-circle，默认 text
 * @attr {string} className - 自定义类名
 * @attr {object} classNames - 用于自定义组件内部各语义化结构的 class，支持对象或函数
 * @attr {object} styles - 用于自定义组件内部各语义化结构的行内 style，支持对象或函数
 * @attr {string} rootClassName - 根节点自定义类名
 * @attr {boolean} supportServerRender - 是否支持服务端渲染
 * @attr {React.CSSProperties} style - 自定义样式
 * @attr {boolean} disabled - 是否禁用，默认 false
 * @attr {string} prefixCls - 样式类名前缀
 * @attr {(options: RcCustomRequestOptions<T>, info: { defaultRequest: (option: RcCustomRequestOptions<T>) => void }) => void} customRequest - 通过覆盖默认的上传行为，可以自定义自己的上传实现
 * @attr {boolean} withCredentials - 上传请求时是否携带 cookie，默认 false
 * @attr {boolean} openFileDialogOnClick - 点击打开文件对话框，默认 true
 * @attr {UploadLocale} locale - 语言配置
 * @attr {string} id - 组件 id
 * @attr {(file: File | Blob) => PromiseLike<string>} previewFile - 自定义文件预览逻辑
 * @attr {(file: UploadFile<T>, listType?: UploadListType) => React.ReactNode} iconRender - 自定义显示 icon
 * @attr {(file: UploadFile<T>) => boolean} isImageUrl - 自定义缩略图是否使用 img 标签进行显示
 * @attr {UploadListProgressProps} progress - 自定义进度条样式
 * @attr {ItemRender<T>} itemRender - 自定义上传列表项
 * @attr {number} maxCount - 限制上传数量，当为 1 时始终用最新上传的文件代替当前文件
 * @attr {React.ReactNode} children - 子元素
 * @attr {boolean} capture - 原生 input capture 属性
 * @attr {boolean} hasControlInside - 是否有受控元素在内部
 * @attr {boolean} pastable - 是否支持粘贴文件，默认 false
 * @event {(info: UploadChangeParam<UploadFile<T>>) => void} onChange - 上传文件改变时的回调，上传每个阶段都会触发该事件
 * @event {(event: React.DragEvent<HTMLDivElement>) => void} onDrop - 当文件被拖入上传区域时执行的回调
 * @event {(file: UploadFile<T>) => void} onPreview - 点击文件链接或预览图标时的回调
 * @event {(file: UploadFile<T>) => void} onDownload - 点击下载文件时的回调
 * @event {(file: UploadFile<T>) => void | boolean | Promise<void | boolean>} onRemove - 点击移除文件时的回调，返回值为 false 时不移除
 */
export interface UploadProps<T = any>
  extends Pick<RcUploadProps, 'capture' | 'hasControlInside' | 'pastable'> {
  type?: UploadType;
  name?: string;
  defaultFileList?: Array<UploadFile<T>>;
  fileList?: Array<UploadFile<T>>;
  action?: string | ((file: RcFile) => string) | ((file: RcFile) => PromiseLike<string>);
  directory?: boolean;
  data?:
    | Record<string, unknown>
    | ((file: UploadFile<T>) => Record<string, unknown> | Promise<Record<string, unknown>>);
  method?: 'POST' | 'PUT' | 'PATCH' | 'post' | 'put' | 'patch';
  headers?: HttpRequestHeader;
  showUploadList?: boolean | ShowUploadListInterface<T>;
  multiple?: boolean;
  accept?: string | AcceptConfig;
  beforeUpload?: (
    file: RcFile,
    fileList: RcFile[],
  ) => BeforeUploadValueType | Promise<BeforeUploadValueType>;
  onChange?: (info: UploadChangeParam<UploadFile<T>>) => void;
  onDrop?: (event: React.DragEvent<HTMLDivElement>) => void;
  listType?: UploadListType;
  className?: string;
  classNames?: UploadSemanticAllType<T>['classNamesAndFn'];
  styles?: UploadSemanticAllType<T>['stylesAndFn'];
  rootClassName?: string;
  onPreview?: (file: UploadFile<T>) => void;
  onDownload?: (file: UploadFile<T>) => void;
  onRemove?: (file: UploadFile<T>) => void | boolean | Promise<void | boolean>;
  supportServerRender?: boolean;
  style?: React.CSSProperties;
  disabled?: boolean;
  prefixCls?: string;
  customRequest?: (
    options: RcCustomRequestOptions<T>,
    info: {
      /**
       * @since 5.28.0
       */
      defaultRequest: (option: RcCustomRequestOptions<T>) => void;
    },
  ) => void;
  withCredentials?: boolean;
  openFileDialogOnClick?: boolean;
  locale?: UploadLocale;
  id?: string;
  previewFile?: PreviewFileHandler;
  iconRender?: (file: UploadFile<T>, listType?: UploadListType) => React.ReactNode;
  isImageUrl?: (file: UploadFile<T>) => boolean;
  progress?: UploadListProgressProps;
  itemRender?: ItemRender<T>;
  /** Config max count of `fileList`. Will replace current one when `maxCount` is 1 */
  maxCount?: number;
  children?: React.ReactNode;
}

export interface UploadState<T = any> {
  fileList: UploadFile<T>[];
  dragState: string;
}

export interface UploadListProps<T = any> {
  classNames?: UploadSemanticAllType['classNames'];
  styles?: UploadSemanticAllType['styles'];
  listType?: UploadListType;
  onPreview?: (file: UploadFile<T>) => void;
  onDownload?: (file: UploadFile<T>) => void;
  onRemove?: (file: UploadFile<T>) => void | boolean;
  items?: Array<UploadFile<T>>;
  progress?: UploadListProgressProps;
  prefixCls?: string;
  className?: string;
  showRemoveIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showDownloadIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showPreviewIcon?: boolean | ((file: UploadFile<T>) => boolean);
  removeIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  downloadIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  previewIcon?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  extra?: React.ReactNode | ((file: UploadFile<T>) => React.ReactNode);
  locale: UploadLocale;
  previewFile?: PreviewFileHandler;
  iconRender?: (file: UploadFile<T>, listType?: UploadListType) => React.ReactNode;
  isImageUrl?: (file: UploadFile<T>) => boolean;
  appendAction?: React.ReactNode;
  appendActionVisible?: boolean;
  itemRender?: ItemRender<T>;
  /**
   * @internal Only the internal remove button is provided for use
   */
  disabled?: boolean;
}
