/** true ở bản web tĩnh (npm run build:web): không có máy chủ, đăng nhập hay đồng bộ. */
export const IS_STATIC = import.meta.env.MODE === 'web';

/** Địa chỉ một tệp trong public/, đúng cả khi web nằm trong thư mục con. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
