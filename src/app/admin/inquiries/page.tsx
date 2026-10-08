import Link from 'next/link';
import { type InquiryData } from '@/types/inquiry';
import Pagination from '@/components/Pagination'; // ページネーションコンポーネント
import DeleteLink from '@/app/admin/products/DeleteLink';

  

// 商品一覧ページに必要なデータ群
interface InquiriesPageData {
  inquiries: InquiryData[]; // お問い合わせデータ配列
  // ページネーション情報
  pagination: {
    currentPage: number;
    perPage: number;
    totalItems: number;
    totalPages: number;
  };
}

// 管理者用の商品一覧ページ
export default async function AdminInquiriesPage({
    searchParams,
  }: {
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
  }) {
  // searchParamsは非同期で取得されるためawaitが必要
  const sp = await searchParams;

  // URLのクエリパラメータから必要なデータを取得
  const page = Number(sp?.page ?? '1');
  const perPage = Number(sp?.perPage ?? '20');

  // お問い合わせAPIからお問い合わせデータを取得
  const res = await fetch(`${process.env.BASE_URL}/api/inquiries?page=${page}&perPage=${perPage}`, {
    cache: 'no-store'
  });
    // console.log('お問い合わせ処理。');
  // APIから返されたデータを取得
  const { inquiries, pagination }: InquiriesPageData = await res.json()
  if (!Array.isArray(inquiries)) {
    console.error('お問い合わせデータの取得に失敗しました。1');
    return <p className="text-center text-gray-500 text-lg py-10">お問い合わせデータの取得に失敗しました。</p>;
  }

  // クエリパラメータに応じたメッセージを設定
  const message =
    sp?.deleted ? 'お問い合わせを削除しました。' :
    null;

  // テーブルの共通スタイル
  const tableStyle = 'px-5 py-3 border-b border-gray-300';

  return (
    <>
      {message && (
        <div className="w-full bg-green-100 text-green-800 p-3 text-center shadow-md flex items-center justify-center">
          {message}
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-center">お問い合わせ一覧</h1>

        <div className="shadow-lg rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-left">
                <th className={tableStyle}>ID</th>
                <th className={tableStyle}>氏名</th>
                <th className={tableStyle}>メールアドレス</th>
                <th className={tableStyle}>お問い合わせ内容</th>
                <th className={tableStyle}>送信日時</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`${tableStyle} text-center text-gray-500`}>
                    お問い合わせが見つかりませんでした。
                  </td>
                </tr>
              ) : (
                inquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="hover:bg-gray-100">
                    <td className={tableStyle}>{inquiry.id}</td>
                    <td className={tableStyle}>{inquiry.name}</td>
                    <td className={tableStyle}>{inquiry.email}</td>
                    <td className={tableStyle}>{inquiry.message}</td>
                    <td className={tableStyle}>
                      {inquiry.created_at ? new Date(inquiry.created_at).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <section className="mb-8">
          {pagination.totalPages > 0 &&
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
          />}
        </section>
      </div>
    </>
  );
}