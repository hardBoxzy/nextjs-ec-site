import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db'; // DB共通モジュール
import { type InquiryData } from '@/types/inquiry';

// 全商品のデータを取得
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


    // SQL文に埋め込むパラメータを構築
    const productsParams = [ perPage, offset];

    // 2つのデータベース操作を並行処理で実施
    const [inquiries, totalItemsResult] = await Promise.all([
      // LIMITとOFFSETを使い、現在のページに表示する商品データだけを取得
      executeQuery<InquiryData[]>(`
        SELECT *
        FROM inquiries
        ORDER BY created_at DESC
        LIMIT ?
        OFFSET ?
        ;`, productsParams
      ),
      // 商品データの全件数を取得
      executeQuery<{ count: number }>(`
        SELECT COUNT(*) AS count
        FROM inquiries
      ;`)
    ]);

    // 全件数を扱いやすい変数に取得
    const totalItems = totalItemsResult[0].count;

    // 総ページ数を計算
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    // 取得した商品データとページネーション情報を返す
    return NextResponse.json({
      inquiries, // 現在のページの商品データ
      pagination: { currentPage: page, perPage, totalItems, totalPages },
    });
  } catch (err) {
    console.error('商品取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// お問い合わせデータを新規登録
export async function POST(request: NextRequest) {
  try {
    // 画像ファイルを含むフォームデータを取得
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim() || '';
    const email = formData.get('email')?.toString().trim() || '';
    const message = formData.get('message')?.toString().trim() || '';



    // 入力値のバリデーション
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ message: '必須項目が不足しています。' }, { status: 400 });
    }


    // 商品情報をproductsテーブルに追加
    await executeQuery(`
      INSERT INTO inquiries (name, email, message)
      VALUES (?, ?, ?);
    `, [ name, email, message ]);

    return NextResponse.json({ message: 'お問い合わせを送信しました。' }, { status: 201 });
  } catch (err) {
    console.error('商品登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}