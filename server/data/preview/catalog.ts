import type { CatalogData } from '../../../app/types/product';

/** Fake records used only when a Preview/local catalog has not been created yet. */
export function createPreviewCatalog(): CatalogData {
  const updatedAt = new Date().toISOString();
  return {
    schemaVersion: 2,
    updatedAt,
    categories: [
      { id: 'demo-vay-tin-chap', label: 'Vay tín chấp (DEMO)', description: 'Danh mục giả lập để thử giao diện và CRUD.', icon: '🧪' },
      { id: 'demo-vay-the-chap', label: 'Vay thế chấp (DEMO)', description: 'Dữ liệu kiểm thử, không phải sản phẩm thật.', icon: '🏦' },
    ],
    products: [
      {
        id: 'demo-product-active', sku: 'DEMO-001', name: 'Sản phẩm vay thử nghiệm',
        categoryId: 'demo-vay-tin-chap', category: 'Vay tín chấp (DEMO)',
        provider: 'Đối tác giả lập', productType: 'Dữ liệu kiểm thử',
        description: 'Bản ghi mẫu để kiểm tra hiển thị thẻ, liên kết và thao tác quản trị.',
        amountInfo: 'Thông tin minh họa', rateInfo: 'Không phải lãi suất thật',
        firstLoanAmount: '1.000.000đ (demo)', maxLoanAmount: '10.000.000đ (demo)',
        ageRange: '18–60 tuổi (demo)', termInfo: '7–30 ngày (demo)',
        eligibility: 'Dữ liệu giả lập, không dùng để đăng ký vay.',
        affiliateUrl: 'https://example.com/demo-affiliate', officialUrl: 'https://example.com',
        badge: 'DỮ LIỆU DEMO', pros: ['Dùng để kiểm tra giao diện'], cons: ['Không phải chương trình vay thật'],
        featured: true, isActive: true, updatedAt,
      },
      {
        id: 'demo-product-hidden', sku: 'DEMO-002', name: 'Sản phẩm thử nghiệm đang ẩn',
        categoryId: 'demo-vay-the-chap', category: 'Vay thế chấp (DEMO)',
        provider: 'Đối tác giả lập', productType: 'Dữ liệu kiểm thử',
        description: 'Bản ghi ẩn để kiểm tra bộ lọc trạng thái trong trang quản trị.',
        amountInfo: 'Chỉ dùng để test', rateInfo: 'Không áp dụng',
        firstLoanAmount: 'Không áp dụng', maxLoanAmount: 'Không áp dụng',
        ageRange: 'Không áp dụng', termInfo: 'Không áp dụng',
        eligibility: 'Dữ liệu giả lập.', affiliateUrl: 'https://example.com/demo-hidden',
        badge: 'ĐANG ẨN', pros: [], cons: [], featured: false, isActive: false, updatedAt,
      },
    ],
  };
}
