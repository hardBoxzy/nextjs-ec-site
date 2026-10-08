'use client'; // クライアント（ブラウザ）側で動作
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// 商品登録ページ
export default function ContactPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault(); // デフォルトの送信動作をキャンセル
        setErrorMessage(''); // 送信前にエラーをクリア

        // フォームデータを生成
        const formData = new FormData(e.currentTarget);

        // 各入力データを取得
        const name = formData.get('name') as string;
        const email = formData.get('email') as string;
        const message = formData.get('message') as string;

        // 入力データのバリデーション
        if (!name?.trim() || !email?.trim() || !message?.trim()) {
            setErrorMessage('すべての必須項目を入力してください。');
            return;
        }

        try { // 問い合わせ登録APIにPOSTリクエストを送信
        const res = await fetch('/api/inquiries', {
            method: 'POST',
            body: formData
        });

        if (res.ok) { // 登録成功時は管理者向け商品一覧ページへ
            router.push('/?submitted=1'); // 登録成功をクエリパラメータで通知
        } else { // 登録失敗時はエラー情報を表示
            const data = await res.json();
            setErrorMessage(data.message || '送信に失敗しました。');
        }
        } catch {
            setErrorMessage('通信エラーが発生しました。');
        }
  };

  return (
    <main className="w-full max-w-xl mx-auto py-10">
            <div className="mt-8 pt-4 border-t border-gray-200">
    <Link href="/" className="text-indigo-600 hover:underline">
        ← トップページに戻る
    </Link>
    </div>
      <h1 className="text-center mb-6">お問い合わせ</h1>
      {errorMessage && (
        <p className="text-red-600 text-center mb-4">{errorMessage}</p>
      )}
      <ContactForm
        onSubmit={handleSubmit}
        submitLabel="送信"
      />
    </main>
  );
}