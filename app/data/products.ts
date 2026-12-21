import type { Product, ProductCategory } from '~/types/product';

export const categories: ProductCategory[] = [
  { id: 'all', label: 'Tất cả sản phẩm', description: 'Khám phá các giải pháp tài chính' },
  { id: 'loans', label: 'Vay tiêu dùng', description: 'Tìm hiểu các sản phẩm vay trực tuyến và tín chấp' },
  { id: 'banking', label: 'Ngân hàng', description: 'Sản phẩm và dịch vụ từ ngân hàng' },
  { id: 'cards', label: 'Thẻ tín dụng', description: 'Tìm hiểu thẻ và các chương trình ưu đãi' },
  { id: 'wallets', label: 'Ví điện tử', description: 'Thanh toán và dịch vụ tài chính số' },
  { id: 'insurance', label: 'Bảo hiểm', description: 'Các giải pháp bảo vệ tài chính' },
  { id: 'other', label: 'Tài chính khác', description: 'Các dịch vụ tài chính khác' },
];

// Dữ liệu minh họa để dựng giao diện. Thay bằng thông tin và link đối tác đã được xác minh trước khi xuất bản.
export const sampleProducts: Product[] = [
  {
    id: 'sample-loan', sku: 'DEMO-LOAN', name: 'Giải pháp vay tiêu dùng',
    categoryId: 'loans', category: 'Vay tiêu dùng', provider: 'Đối tác tài chính',
    productType: 'Vay tiêu dùng trực tuyến',
    description: 'Tìm hiểu điều kiện, lãi suất, phí và quy trình đăng ký trực tiếp tại đơn vị cung cấp.',
    amountInfo: 'Theo hồ sơ và chính sách đối tác', rateInfo: 'Xem lãi suất và phí tại đối tác',
    termInfo: 'Theo sản phẩm cụ thể', eligibility: 'Kiểm tra điều kiện áp dụng trước khi đăng ký',
    affiliateUrl: '', pros: ['Có thể tìm hiểu hồ sơ trực tuyến', 'Thông tin chi tiết tại đơn vị cung cấp'],
    cons: ['Điều kiện và chi phí tùy từng hồ sơ'], featured: true, isActive: true, badge: 'Tìm hiểu thêm', updatedAt: '',
  },
  {
    id: 'sample-card', sku: 'DEMO-CARD', name: 'Thẻ tín dụng',
    categoryId: 'cards', category: 'Thẻ tín dụng', provider: 'Ngân hàng / tổ chức phát hành',
    productType: 'Thẻ tín dụng',
    description: 'Khám phá tính năng, biểu phí, điều kiện mở thẻ và chương trình ưu đãi.',
    amountInfo: 'Hạn mức theo xét duyệt', rateInfo: 'Tham khảo biểu phí chính thức',
    termInfo: 'Theo điều khoản phát hành', eligibility: 'Theo tiêu chí của đơn vị phát hành',
    affiliateUrl: '', pros: ['Có thể có chương trình ưu đãi', 'Nhiều lựa chọn theo nhu cầu'],
    cons: ['Có thể phát sinh phí và lãi nếu không thanh toán đúng hạn'], featured: true, isActive: true, badge: 'Phổ biến', updatedAt: '',
  },
  {
    id: 'sample-bank', sku: 'DEMO-BANK', name: 'Sản phẩm tài chính ngân hàng',
    categoryId: 'banking', category: 'Ngân hàng', provider: 'Ngân hàng đối tác',
    productType: 'Dịch vụ ngân hàng',
    description: 'Tìm hiểu các sản phẩm ngân hàng, điều kiện và chính sách áp dụng.',
    amountInfo: 'Theo sản phẩm', rateInfo: 'Theo biểu phí / lãi suất công bố',
    termInfo: 'Theo điều khoản', eligibility: 'Theo quy định của ngân hàng',
    affiliateUrl: '', pros: ['Thông tin từ đơn vị cung cấp'], cons: ['Cần đọc kỹ điều khoản trước khi sử dụng'],
    featured: false, isActive: true, updatedAt: '',
  },
];

export const fallbackCatalog = { categories, products: sampleProducts, updatedAt: '' };
