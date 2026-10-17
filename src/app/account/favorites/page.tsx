import React from 'react';
import ProductList from '@/components/ProductList';
import { type ProductCardProps } from '@/components/ProductCard';
import FavoriteCard from '@/components/FavoriteCard';
import { type FavoriteCardProps } from '@/components/FavoriteCard';
import { type ProductData } from '@/types/product';
import Pagination from '@/components/Pagination';
import Sort from '@/app/products/Sort';
import Link from 'next/link';
import { isLoggedIn,AUTH_TOKEN } from '@/lib/auth';
import { cookies } from 'next/headers';
// 商品データの型定義
type Product = Pick<ProductData, 'id' | 'name' | 'price' | 'image_url' >;

// 商品一覧ページに必要なデータ群
interface ProductsPageData {
  products: Product[]; // 商品データ配列
  // ページネーション情報
  pagination: {
    currentPage: number;
    perPage: number;
    totalItems: number;
    totalPages: number;
  };
}

// 商品一覧ページ
export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // searchParamsは非同期で取得されるためawaitが必要
  const sp = await searchParams;

  // URLのクエリパラメータから必要なデータを取得
  const page = Number(sp?.page ?? '1');
  const perPage = Number(sp?.perPage ?? '16');
  const sort = typeof sp?.sort === 'string' ? sp.sort : 'new';
  const keyword = typeof sp?.keyword === 'string' ? sp.keyword : '';

  // クエリパラメータを1つの文字列にまとめる
  const query = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
    sort,
    keyword
  });

  // クッキーを取得
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN)?.value;
  if (!token) {return false;}
  const headers: HeadersInit = token ? { 'Cookie': `${AUTH_TOKEN}=${token}` } : {};
  // 商品APIから商品データを取得
  const res = await fetch(`${process.env.BASE_URL}/api/favorites?${query.toString()}`, {
    cache: 'no-store',
    headers: headers,
  });

  // APIから返されたデータをJavaScriptの配列に変換
  const productsPageData: ProductsPageData = await res.json();
  if (!Array.isArray(productsPageData.products)) {
    console.error('商品データの取得に失敗しました。受け取ったデータ:', productsPageData);
    return <p className="text-center text-gray-500 text-lg py-10">商品データの取得に失敗しました。</p>;
  }

  // 商品カードの形式に変換
  const products: FavoriteCardProps[] = productsPageData.products.map((row: Product) => ({
    id: String(row.id),
    title: row.name,
    price: row.price,
    imageUrl: row.image_url ?? undefined
  }));

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-center mb-6">お気に入り一覧</h1>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-600">お気に入りに商品がありません。</p>
          <Link href="/products" className="text-indigo-600 hover:underline">← 商品一覧に戻る</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col space-y-6">
            {products.map((item: FavoriteCardProps) => (
              <FavoriteCard
                key={item.id}
                id={item.id}
                title={item.title}
                price={item.price}
                imageUrl={item.imageUrl}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}