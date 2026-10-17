import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { getAuthUser, type AuthUser } from '@/lib/auth';

// 指定IDの商品データ
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // URLのパラメータからIDを取得
  const { id } = await context.params;

  // IDを数値に変換
  const productId = parseInt(id, 10);
    
  const user: AuthUser | null = await getAuthUser();
  if (!user) {
    return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
  }

  try {
    // 既存の商品データを取得（存在確認）
    const existing = await executeQuery<{ id: number[] }>(
      'SELECT id AS id FROM favorites WHERE product_id = ? AND user_id = ?;',
      [productId, user.userId]
    );
    if (existing.length === 0) {
      return NextResponse.json({ id: null });
    }
    return NextResponse.json({
         id: id ,
         message: 'お気に入りデータが見つかりました。' 
    });
  } catch (err) {
    console.error('お気に入り取得エラー：', err);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。' },
      { status: 500 }
    );
  }
}

// レビューを新規登録
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // URLのパラメータからIDを取得
  const { id } = await context.params;
  const productId = parseInt(id, 10); // 数値に変換

  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // レビュー情報をfavoritesテーブルに追加
    await executeQuery(`
      INSERT INTO favorites (product_id, user_id)
      VALUES (?, ?);
    `, [productId, user.userId]);

    return NextResponse.json({ message: 'お気に入りに追加しました。' }, { status: 201 });
  } catch (err) {
    console.error('お気に入り登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 指定IDの商品データを削除
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // URLのパラメータからIDを取得
  const { id } = await context.params;

  // IDを数値に変換
  const productId = parseInt(id, 10);

  const user: AuthUser | null = await getAuthUser();
  if (!user) {
    return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
  }

  try {
    // 既存の商品データを取得（存在確認）
    const existing = await executeQuery<{ id: number[] }>(
      'SELECT id AS id FROM favorites WHERE product_id = ? AND user_id = ?;',
      [productId, user.userId]
    );
    if (existing.length === 0) {
      return NextResponse.json(
        { message: `お気に入りデータが見つかりませんでした。productId: ${productId}, user.userId: ${user.userId}` },
        { status: 404 }
      );
    }

    // DBから商品を削除
    await executeQuery(
      'DELETE FROM favorites WHERE product_id = ? AND user_id = ?;',
      [productId, user.userId]
    );

    return NextResponse.json({ message: 'お気に入りから削除しました。' }, { status: 200 });
  } catch (err) {
    console.error('お気に入り削除エラー：', err);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。' },
      { status: 500 }
    );
  }
}