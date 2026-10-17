import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { writeFile } from 'fs/promises';
import { executeQuery } from '@/lib/db'; // DB共通モジュール
import { type ProductData } from '@/types/product';
import { getAuthUser, type AuthUser } from '@/lib/auth';

type Product = Omit<ProductData, 'description'>;

// お気に入り商品のデータを取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    // クエリパラメータからpageとperPageを取得
    let page    = Number(searchParams.get('page')) || 1;
    let perPage = Number(searchParams.get('perPage')) || 16;

    // 最小値・最大値を超えている場合は補正
    page = Math.max(1, Math.min(page, 1000)); // ページ番号は1～1000
    perPage = Math.max(1, Math.min(perPage, 100)); // 1ページ件数は1～100
    // オフセット（スキップする件数）を計算
    const offset = (page - 1) * perPage;
    const user: AuthUser | null = await getAuthUser();
    const userId = user ? user.userId : null;
    
    // 2つのデータベース操作を並行処理で実施
    const [products, totalItemsResult] = await Promise.all([
      // LIMITとOFFSETを使い、現在のページに表示する商品データだけを取得
      executeQuery<Product[]>(`
        SELECT
          p.id,
          p.name,
          p.price,
          p.stock,
          p.image_url,
          p.updated_at,
          COALESCE(ROUND(AVG(r.score), 1), 0) AS review_avg,
          COALESCE(COUNT(r.id), 0) AS review_count
        FROM products AS p
        JOIN favorites AS f ON p.id = f.product_id
        LEFT JOIN reviews AS r ON p.id = r.product_id
        WHERE f.user_id = ?
        GROUP BY
          p.id, p.name,  p.updated_at, f.created_at
        ORDER BY f.created_at DESC
        LIMIT ?
        OFFSET ?
        ;`, [userId, perPage, offset]
      ),
      // 商品データの全件数を取得
      executeQuery<{ count: number }>(`
        SELECT COUNT(*) AS count
        FROM favorites
        WHERE favorites.user_id = ?
      ;`, [userId])
    ]);
     // 全件数を扱いやすい変数に取得
    const totalItems = totalItemsResult[0].count;
    // 総ページ数を計算
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    // 取得した商品データとページネーション情報を返す
    return NextResponse.json({
      products, // 現在のページの商品データ
      pagination: { currentPage: page, perPage, totalItems, totalPages },
    });
  } catch (err) {
    console.error('商品取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}