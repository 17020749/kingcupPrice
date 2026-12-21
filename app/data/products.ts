import type { Product, ProductCategory } from '~/types/product';

export const categories: ProductCategory[] = [
  { id: 'all', label: 'Tất cả khoản vay', description: 'Các chương trình vay đang được giới thiệu' },
  { id: 'loans', label: 'Vay online', description: 'Đăng ký vay trực tuyến' },
  { id: 'secured-loans', label: 'Vay thế chấp', description: 'Khoản vay có tài sản bảo đảm' },
  { id: 'vehicle-loans', label: 'Vay theo đăng ký xe', description: 'Tìm hiểu khoản vay theo giấy tờ xe' },
  { id: 'bank-loans', label: 'Vay ngân hàng', description: 'Sản phẩm vay từ ngân hàng và công ty tài chính' },
];

export const sampleProducts: Product[] = [
  {
    id: 'sample-loan', sku: 'DEMO-LOAN', name: 'Sản phẩm vay tiêu dùng',
    categoryId: 'loans', category: 'Vay online', provider: 'Thông tin đang cập nhật',
    productType: 'Vay tiêu dùng trực tuyến',
    description: 'Thông tin khoản vay và điều kiện sẽ được cập nhật theo chương trình của đối tác.',
    amountInfo: 'Cập nhật tại đối tác', rateInfo: 'Xem điều kiện tại đối tác',
    firstLoanAmount: 'Theo chính sách đối tác', maxLoanAmount: 'Theo chính sách đối tác', ageRange: 'Kiểm tra điều kiện',
    termInfo: 'Theo sản phẩm cụ thể', eligibility: 'Kiểm tra điều kiện áp dụng trước khi đăng ký',
    affiliateUrl: '', pros: [], cons: [], featured: true, isActive: true,
    badge: 'Đang cập nhật', updatedAt: '',
  },
];

export const fallbackCatalog = { categories, products: sampleProducts, updatedAt: '' };
