<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { CatalogData, Product, ProductCategory } from '~/types/product';

const props = defineProps<{ open: boolean; products: Product[]; categories: ProductCategory[] }>();
const emit = defineEmits<{ close: []; saved: [catalog: CatalogData] }>();
const authenticated = ref(false), configured = ref(false), loading = ref(false), saving = ref(false);
const password = ref(''), error = ref(''), notice = ref(''), editingId = ref<string | null>(null), showForm = ref(false), uploading = ref(false);
const categoryOptions = computed(() => props.categories.filter(c => c.id !== 'all'));
const blank = () => ({ id: '', sku: '', name: '', categoryId: categoryOptions.value[0]?.id ?? 'loans', provider: '', productType: '', description: '', amountInfo: '', rateInfo: '', firstLoanAmount: '', maxLoanAmount: '', ageRange: '', termInfo: '', eligibility: '', affiliateUrl: '', officialUrl: '', logoUrl: '', badge: '', pros: '', cons: '', featured: false, isActive: true });
const draft = reactive(blank());
const editLabel = computed(() => editingId.value ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm tài chính');
function reset() { Object.assign(draft, blank()); editingId.value = null; showForm.value = false; }
async function loadSession() {
  loading.value = true; error.value = '';
  try { const r = await $fetch<{authenticated:boolean;configured:boolean}>('/api/admin/session'); authenticated.value=r.authenticated; configured.value=r.configured; }
  catch { error.value='Không thể kiểm tra trạng thái đăng nhập.'; }
  finally { loading.value=false; }
}
watch(() => props.open, v => { if(v) void loadSession(); else { password.value=''; error.value=''; notice.value=''; } });
async function login() {
  loading.value=true; error.value='';
  try { await $fetch('/api/admin/login',{method:'POST',body:{password:password.value}}); password.value=''; authenticated.value=true; }
  catch(e:any) { error.value=e?.data?.statusMessage || 'Mật khẩu không chính xác.'; }
  finally { loading.value=false; }
}
async function logout() { await $fetch('/api/admin/logout',{method:'POST'}).catch(()=>{}); authenticated.value=false; reset(); }
async function uploadLogo(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowed.includes(file.type)) { error.value = 'Chỉ hỗ trợ JPG, PNG, WebP hoặc AVIF.'; input.value = ''; return; }
  if (file.size > 4 * 1024 * 1024) { error.value = 'Ảnh tối đa 4 MB.'; input.value = ''; return; }
  uploading.value = true; error.value = '';
  try {
    const body = new FormData(); body.append('file', file);
    const result = await $fetch<{url:string}>('/api/admin/upload', { method: 'POST', body });
    draft.logoUrl = result.url;
    notice.value = 'Đã tải ảnh lên Vercel Blob.';
  } catch (e:any) {
    error.value = e?.data?.statusMessage || 'Không thể tải ảnh lên.';
  } finally { uploading.value = false; input.value = ''; }
}
function create() { reset(); draft.id=crypto.randomUUID(); showForm.value=true; }
function edit(p:Product) {
  Object.assign(draft,{id:p.id,sku:p.sku,name:p.name,categoryId:p.categoryId,provider:p.provider,productType:p.productType,description:p.description,amountInfo:p.amountInfo,rateInfo:p.rateInfo,firstLoanAmount:p.firstLoanAmount||'',maxLoanAmount:p.maxLoanAmount||'',ageRange:p.ageRange||'',termInfo:p.termInfo,eligibility:p.eligibility,affiliateUrl:p.affiliateUrl,officialUrl:p.officialUrl||'',logoUrl:p.logoUrl||'',badge:p.badge||'',pros:p.pros.join('\n'),cons:p.cons.join('\n'),featured:p.featured,isActive:p.isActive});
  editingId.value=p.id; showForm.value=true; error.value=''; notice.value='';
}
async function persist(next:Product[]) {
  const result=await $fetch<{catalog:CatalogData;revalidated:boolean}>('/api/admin/catalog',{method:'PUT',body:{categories:props.categories,products:next}});
  emit('saved',result.catalog);
  notice.value=result.revalidated?'Đã lưu dữ liệu và làm mới cache trang chủ.':'Đã lưu dữ liệu. Chưa làm mới cache trang chủ, hãy kiểm tra BYPASS_TOKEN.';
}
async function save() {
  error.value=''; notice.value='';
  if(!draft.name.trim() || !draft.provider.trim() || !draft.categoryId || !draft.affiliateUrl.trim()) { error.value='Vui lòng nhập tên, đơn vị cung cấp, danh mục và liên kết affiliate.'; return; }
  try { new URL(draft.affiliateUrl); if(draft.officialUrl) new URL(draft.officialUrl); if(draft.logoUrl) new URL(draft.logoUrl); }
  catch { error.value='Vui lòng kiểm tra định dạng URL.'; return; }
  saving.value=true;
  try {
    const cat=categoryOptions.value.find(c=>c.id===draft.categoryId); if(!cat) throw new Error('Danh mục không hợp lệ.');
    const product:Product={id:draft.id||crypto.randomUUID(),sku:draft.sku.trim()||draft.id.slice(0,12),name:draft.name.trim(),categoryId:draft.categoryId,category:cat.label,provider:draft.provider.trim(),productType:draft.productType.trim(),description:draft.description.trim(),amountInfo:draft.amountInfo.trim(),rateInfo:draft.rateInfo.trim(),firstLoanAmount:draft.firstLoanAmount.trim(),maxLoanAmount:draft.maxLoanAmount.trim(),ageRange:draft.ageRange.trim(),termInfo:draft.termInfo.trim(),eligibility:draft.eligibility.trim(),affiliateUrl:draft.affiliateUrl.trim(),...(draft.officialUrl.trim()?{officialUrl:draft.officialUrl.trim()}:{}),...(draft.logoUrl.trim()?{logoUrl:draft.logoUrl.trim()}:{}),...(draft.badge.trim()?{badge:draft.badge.trim()}:{}),pros:draft.pros.split('\n').map(x=>x.trim()).filter(Boolean),cons:draft.cons.split('\n').map(x=>x.trim()).filter(Boolean),featured:draft.featured,isActive:draft.isActive,updatedAt:new Date().toISOString()};
    const next=editingId.value?props.products.map(p=>p.id===editingId.value?product:p):[...props.products,product];
    await persist(next); reset();
  } catch(e:any) { error.value=e?.data?.statusMessage||e?.message||'Không thể lưu sản phẩm.'; }
  finally { saving.value=false; }
}
async function remove(p:Product) {
  if(!window.confirm('Xóa sản phẩm '+p.name+'?')) return;
  saving.value=true; error.value=''; notice.value='';
  try { await persist(props.products.filter(x=>x.id!==p.id)); if(editingId.value===p.id) reset(); }
  catch(e:any) { error.value=e?.data?.statusMessage||'Không thể xóa sản phẩm.'; }
  finally { saving.value=false; }
}
</script>

<template>
<Teleport to="body">
<div v-if="open" class="admin-backdrop" @click.self="emit('close')">
<section class="admin-panel" role="dialog" aria-modal="true" aria-label="Quản trị sản phẩm tài chính">
<header class="admin-header"><div><small>FINANCE DIRECTORY / ADMIN</small><h2>Quản trị sản phẩm</h2></div><div class="admin-header-actions"><button v-if="authenticated" class="admin-logout" @click="logout">Đăng xuất</button><button class="admin-close" @click="emit('close')">×</button></div></header>
<div v-if="loading" class="admin-state">Đang tải...</div>
<form v-else-if="!authenticated" class="admin-login" @submit.prevent="login"><h3>Đăng nhập quản trị</h3><p>Quản lý thông tin sản phẩm và liên kết đối tác.</p><input v-model="password" type="password" placeholder="Mật khẩu quản trị" required><p v-if="!configured" class="admin-error">Máy chủ chưa cấu hình thông tin đăng nhập quản trị.</p><p v-if="error" class="admin-error">{{error}}</p><button class="admin-primary" :disabled="!configured">Đăng nhập</button></form>
<div v-else class="admin-content">
<div class="admin-toolbar"><div><b>{{products.length}} sản phẩm</b><span>Dữ liệu được lưu trong Vercel Blob</span></div><button class="admin-primary" @click="create">＋ Thêm sản phẩm</button></div>
<p v-if="notice" class="admin-success">{{notice}}</p><p v-if="error" class="admin-error">{{error}}</p>
<form v-if="showForm" class="admin-product-form" @submit.prevent="save">
<div class="admin-form-heading"><h3>{{editLabel}}</h3><button type="button" class="admin-link-button" @click="reset">Đóng</button></div>
<div class="admin-form-grid">
<label>Tên sản phẩm<input v-model="draft.name" required maxlength="140"></label><label>Đơn vị / thương hiệu cung cấp<input v-model="draft.provider" required maxlength="100"></label>
<label>Danh mục<select v-model="draft.categoryId"><option v-for="c in categoryOptions" :key="c.id" :value="c.id">{{c.label}}</option></select></label><label>Loại sản phẩm<input v-model="draft.productType" maxlength="100"></label>
<label>Mã nội bộ<input v-model="draft.sku" maxlength="60"></label><label>Nhãn nổi bật<input v-model="draft.badge" maxlength="40" placeholder="Ví dụ: Được quan tâm"></label>
<label class="admin-wide">Mô tả ngắn<textarea v-model="draft.description" rows="2" maxlength="500"></textarea></label>
<label>Khoản vay đầu tiên<input v-model="draft.firstLoanAmount" placeholder="Ví dụ: 1.000.000đ"></label><label>Khoản vay tối đa<input v-model="draft.maxLoanAmount" placeholder="Ví dụ: 20.000.000đ"></label>
<label>Độ tuổi áp dụng<input v-model="draft.ageRange" placeholder="Ví dụ: 18–60 tuổi"></label><label>Lãi suất / chi phí<input v-model="draft.rateInfo" placeholder="Ghi rõ nguồn và điều kiện"></label>
<label>Kỳ hạn / điều khoản<input v-model="draft.termInfo"></label><label>Điều kiện cơ bản<input v-model="draft.eligibility"></label>
<label class="admin-wide">Liên kết affiliate<input v-model="draft.affiliateUrl" type="url" required placeholder="https://..."></label>
<label class="admin-wide">Website chính thức<input v-model="draft.officialUrl" type="url" placeholder="https://..."></label><label class="admin-wide">Ảnh / logo sản phẩm
<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" :disabled="uploading" @change="uploadLogo">
<small>{{ uploading ? 'Đang tải ảnh lên Vercel Blob...' : 'JPG, PNG, WebP hoặc AVIF · tối đa 4 MB' }}</small>
<img v-if="draft.logoUrl" :src="draft.logoUrl" alt="Ảnh xem trước" class="admin-image-preview">
<input v-model="draft.logoUrl" type="url" placeholder="Hoặc dán URL ảnh đã có">
</label>
<label>Ưu điểm (mỗi dòng một ý)<textarea v-model="draft.pros" rows="3"></textarea></label><label>Điểm cần lưu ý (mỗi dòng một ý)<textarea v-model="draft.cons" rows="3"></textarea></label>
<label class="admin-check"><input v-model="draft.featured" type="checkbox"> Sản phẩm nổi bật</label><label class="admin-check"><input v-model="draft.isActive" type="checkbox"> Đang hiển thị</label>
</div>
<div class="admin-form-actions"><button type="button" class="admin-secondary" @click="reset">Hủy</button><button class="admin-primary" :disabled="saving">{{saving?'Đang lưu...':'Lưu sản phẩm'}}</button></div>
</form>
<div class="admin-product-list"><article v-for="p in products" :key="p.id" class="admin-product-row"><img v-if="p.logoUrl" :src="p.logoUrl" :alt="p.provider"><div v-else class="admin-product-placeholder">{{p.provider.slice(0,1)}}</div><div class="admin-product-info"><b>{{p.name}}</b><span>{{p.provider}} · {{p.category}}</span><small>{{p.isActive?'Đang hiển thị':'Đã ẩn'}} · {{p.affiliateUrl?'Đã có link affiliate':'Chưa có link'}}</small></div><div class="admin-row-actions"><button class="admin-secondary" @click="edit(p)">Sửa</button><button class="admin-danger" :disabled="saving" @click="remove(p)">Xóa</button></div></article></div>
<p class="admin-footnote">Kiểm tra chính xác thông tin và URL affiliate trước khi bật hiển thị. Không nhập dữ liệu lãi suất, hạn mức hoặc cam kết duyệt vay nếu chưa có nguồn xác thực.</p>
</div>
</section></div></Teleport>
</template>