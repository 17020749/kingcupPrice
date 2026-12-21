import { get, head, put } from '@vercel/blob';
import { fallbackCatalog } from '../../app/data/products';
import type { CatalogData, Product, ProductCategory } from '../../app/types/product';

const CATALOG_PATH = 'data/catalog.json';
type PublicBlobOptions = { access: 'public' };
type PrivateBlobOptions = { access: 'private'; storeId: string; useCache?: false };
type CatalogBlobOptions = PublicBlobOptions | PrivateBlobOptions;

function getPrivateCatalogStoreId(): string | null { return process.env.BLOB_CATALOG_STORE_ID?.trim() || null; }
function getCatalogBlobOptions(): CatalogBlobOptions {
  const storeId=getPrivateCatalogStoreId();
  return storeId?{access:'private',storeId,useCache:false}:{access:'public'};
}
function makeDefaultCatalog():CatalogData {
  return {categories:fallbackCatalog.categories.map(c=>({...c})),products:fallbackCatalog.products.map(p=>({...p})),updatedAt:new Date().toISOString()};
}
function isBlobNotFound(error:any):boolean { return error?.name==='BlobNotFoundError'||error?.statusCode===404; }
async function readCatalogFromBlob(options:CatalogBlobOptions):Promise<CatalogData|null> {
  try {
    const result=await get(CATALOG_PATH,options);
    if(!result||result.statusCode!==200||!result.stream)return null;
    return normaliseCatalog(await new Response(result.stream).json());
  } catch(error) { if(isBlobNotFound(error))return null; throw error; }
}
async function writeCatalogToBlob(catalog:CatalogData,etag?:string):Promise<void> {
  const options=getCatalogBlobOptions();
  await put(CATALOG_PATH,JSON.stringify(catalog),{
    access:options.access,...(options.access==='private'?{storeId:options.storeId}:{}),
    addRandomSuffix:false,allowOverwrite:true,contentType:'application/json; charset=utf-8',
    cacheControlMaxAge:60,...(etag?{ifMatch:etag}:{})
  });
}
function cleanList(value:unknown):string[] {
  return Array.isArray(value)?value.filter((x):x is string=>typeof x==='string').map(x=>x.trim().slice(0,250)).filter(Boolean).slice(0,12):[];
}
export function normaliseCatalog(input:unknown):CatalogData {
  if(!input||typeof input!=='object')throw new Error('Dữ liệu danh mục không hợp lệ.');
  const source=input as {categories?:unknown;products?:unknown};
  if(!Array.isArray(source.products)||source.products.length>500)throw new Error('Danh sách sản phẩm không hợp lệ hoặc vượt quá 500 sản phẩm.');
  // Old Kingcup Price catalog entries were physical goods with prices and quantities.
  // Do not reinterpret that legacy inventory as financial affiliate products.
  if(source.products.some((item:any)=>item && typeof item==='object' && !('provider' in item))) {
    return makeDefaultCatalog();
  }
  // The public catalog is now a loan-only directory; migrate old non-loan categories out.
  const rawCats=fallbackCatalog.categories;
  const safeCategories:ProductCategory[]=rawCats.slice(0,40).filter((x:any)=>x&&typeof x.id==='string'&&typeof x.label==='string').map((x:any)=>({id:x.id.trim().slice(0,40),label:x.label.trim().slice(0,80),...(typeof x.description==='string'?{description:x.description.trim().slice(0,200)}:{})})).filter(x=>x.id&&x.label);
  const categoryMap=new Map(safeCategories.map(c=>[c.id,c.label]));
  if(!safeCategories.length||categoryMap.size!==safeCategories.length)throw new Error('Danh mục trống hoặc có ID trùng lặp.');
  const ids=new Set<string>(),skus=new Set<string>();
  const safeProducts:Product[]=source.products.filter((raw:any)=>raw && ['loans','secured-loans','vehicle-loans','bank-loans'].includes(String(raw.categoryId))).map((raw:any)=>{
    if(!raw||typeof raw!=='object')throw new Error('Sản phẩm không hợp lệ.');
    const id=String(raw.id??'').trim().slice(0,80),name=String(raw.name??'').trim().slice(0,140),provider=String(raw.provider??'').trim().slice(0,100),sku=String(raw.sku??id).trim().slice(0,60),categoryId=String(raw.categoryId??'').trim().slice(0,40);
    if(!id||!name||!provider||!categoryMap.has(categoryId))throw new Error('Mỗi sản phẩm cần ID, tên, đơn vị cung cấp và danh mục hợp lệ.');
    if(ids.has(id)||skus.has(sku.toLowerCase()))throw new Error('ID hoặc mã sản phẩm bị trùng.');
    ids.add(id);skus.add(sku.toLowerCase());
    const url=(v:unknown)=>{if(typeof v!=='string'||!v.trim())return undefined;try{const u=new URL(v);return u.protocol==='https:'?u.toString().slice(0,2000):undefined;}catch{return undefined;}};
    const affiliateUrl=url(raw.affiliateUrl);
    return {
      id,sku,name,categoryId,category:categoryMap.get(categoryId)!,provider,
      productType:String(raw.productType??'').trim().slice(0,100),
      description:String(raw.description??'').trim().slice(0,500),
      amountInfo:String(raw.amountInfo??'Thông tin tại đối tác').trim().slice(0,160),
      rateInfo:String(raw.rateInfo??'Kiểm tra tại đơn vị cung cấp').trim().slice(0,160),
      firstLoanAmount:String(raw.firstLoanAmount??raw.amountInfo??'Xem tại đối tác').trim().slice(0,100),
      maxLoanAmount:String(raw.maxLoanAmount??'Xem tại đối tác').trim().slice(0,100),
      ageRange:String(raw.ageRange??'Theo điều kiện đối tác').trim().slice(0,100),
      termInfo:String(raw.termInfo??'Theo điều khoản đối tác').trim().slice(0,160),
      eligibility:String(raw.eligibility??'Xem điều kiện tại đối tác').trim().slice(0,250),
      affiliateUrl:affiliateUrl??'',...(url(raw.officialUrl)?{officialUrl:url(raw.officialUrl)}:{}),...(url(raw.logoUrl)?{logoUrl:url(raw.logoUrl)}:{}),
      ...(typeof raw.badge==='string'&&raw.badge.trim()?{badge:raw.badge.trim().slice(0,40)}:{}),
      pros:cleanList(raw.pros),cons:cleanList(raw.cons),featured:raw.featured===true,isActive:raw.isActive===true,
      updatedAt:typeof raw.updatedAt==='string'?raw.updatedAt:new Date().toISOString()
    };
  });
  return {categories:safeCategories,products:safeProducts,updatedAt:new Date().toISOString()};
}
export async function getCatalog():Promise<CatalogData> {
  const privateStoreId=getPrivateCatalogStoreId();
  if(!privateStoreId) {
    const existing=await readCatalogFromBlob({access:'public'});
    if(existing)return existing;
    const initial=makeDefaultCatalog();await writeCatalogToBlob(initial);return initial;
  }
  const privateOptions:PrivateBlobOptions={access:'private',storeId:privateStoreId,useCache:false};
  const existing=await readCatalogFromBlob(privateOptions);if(existing)return existing;
  const legacy=await readCatalogFromBlob({access:'public'});const initial=legacy??makeDefaultCatalog();await writeCatalogToBlob(initial);
  console.info(legacy?'[catalog] Migrated legacy Public Blob catalog.':'[catalog] Initialized private catalog.');
  return initial;
}
export async function saveCatalog(input:unknown):Promise<CatalogData> {
  const next=normaliseCatalog(input),storeId=getPrivateCatalogStoreId();
  try {
    const current=storeId?await head(CATALOG_PATH,{storeId}):await head(CATALOG_PATH);
    await writeCatalogToBlob(next,current.etag);
  } catch(error:any) {
    if(isBlobNotFound(error))await writeCatalogToBlob(next);
    else if(error?.name==='BlobPreconditionFailedError')throw createError({statusCode:409,statusMessage:'Dữ liệu vừa thay đổi ở nơi khác. Hãy tải lại rồi thử lại.'});
    else throw error;
  }
  return next;
}
