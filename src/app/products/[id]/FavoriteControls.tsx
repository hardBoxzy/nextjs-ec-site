'use client'; // クライアント（ブラウザ）側で動作

import { useEffect, useState } from 'react';

// カート制御用コンポーネントに渡すデータ（props）の型定義
type FavoriteControlsProps = {
  productId: string;
  productIsFavorite: boolean;
  loggedIn: boolean;
};

// お気に入り制御用コンポーネント（商品詳細ページ専用）
export default function FavoriteControls({ productId, productIsFavorite, loggedIn }: FavoriteControlsProps) {
  const [isFavorite, setIsFavorite] = useState(productIsFavorite);
  const [submitting, setSubmitting] = useState(false); // 送信中フラグ


  // カートボタン押下時のイベントハンドラ
    const handleFavorite = async () => {
        if (isFavorite) {
            try { // レビュー登録APIにPOSTリクエストを送信
                setSubmitting(true);
                const res = await fetch(`/api/favorites/${productId}`, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' }
                });
                if (res.ok) { // 投稿成功時は再更新
                    setSubmitting(false);
                    setIsFavorite(false);
                } 
            } catch {console.error(' お気に入り削除通信エラーが発生しました。');}  
        }else {
            try { // お気に入り登録APIにPOSTリクエストを送信
                setSubmitting(true);
                const res = await fetch(`/api/favorites/${productId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                if (res.ok) { // 投稿成功時は再更新
                    setSubmitting(false);
                    setIsFavorite(true);
                } 
            } catch {console.error(' お気に入り登録通信エラーが発生しました。');} 
        }
    };

  return (
    <div className="space-y-6 mt-8">
        <div className="flex items-end gap-4">
          <button onClick={ handleFavorite }  className="text-teal-800 hover:underline"  disabled={submitting}
          >
            {loggedIn && (
              isFavorite ? 
                 <span style={{ fontFamily: 'sans-serif' }}>&#9829;お気に入りに追加済み</span> 
                :<span>&#9825;お気に入りに追加</span>             
            )}
          </button>
        </div>
    </div>
  );
}