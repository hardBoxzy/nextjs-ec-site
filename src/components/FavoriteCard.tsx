'use client'; // クライアント（ブラウザ）側で動作
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import FavoriteControls from '@/app/products/[id]/FavoriteControls';
import { useRouter } from 'next/navigation';

// 商品カードコンポーネントに渡すデータ（props）の型定義
export interface FavoriteCardProps {
  id: string; // 商品ID
  title: string; // 商品タイトル
  price: number; // 商品価格
  imageUrl?: string; // 商品画像URL
  imageSize?: 120 | 120; // 画像サイズ
}

// 商品カードの共通コンポーネント
export default function FavoriteCard({
  id,
  title,
  price,
  imageUrl,
  imageSize = 120
}: FavoriteCardProps) {
  const router = useRouter();
  // カート管理用の関数を取得
  const { addItem, isInCart } = useCart();
  const inCart = isInCart(id); // カートに追加済みか

  // カートボタン押下時のイベントハンドラ
  const handleCart = () => {
    // カートに追加
    addItem({ id, title, price, imageUrl });
  };
  // お気に入り削除ボタン押下時のイベントハンドラ
  const handleFavorite = async  () => {
    if (!confirm(`本当に「${title}」をお気に入りから削除しますか？`)) {
      return; // 削除をキャンセル
    }
    try { // お気に入り削除APIにDELETEリクエストを送信
        const res = await fetch(`/api/favorites/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });
        if (res.ok) { // 削除成功時は再更新
          router.push(`/account/favorites?deleted=1`);
        } 
    } catch {console.error(' お気に入り削除通信エラーが発生しました。');} 
  };
  // 画像の指定がなければダミー画像を表示
  const finalImageUrl = imageUrl
    ? `/uploads/${imageUrl}`
    : '/images/no-image.jpg';

  return (
    <div className="flex items-center gap-12 border border-gray-200 rounded p-8">
      <Link href={`/products/${id}`}>
        <Image
          src={finalImageUrl}
          alt={title || '商品画像'}
          width={imageSize}
          height={imageSize}
          className="w-full object-contain aspect-square"          
        />
      </Link>
      <div className="flex flex-col">
       <h2 className="text-xl">{title}</h2>
        <p className="text-indigo-600 font-bold text-xl">
          ¥{price.toLocaleString()}
          <span className="text-base font-normal text-gray-500">（税込）</span>
        </p>
      </div>

       <div className="flex justify-end mb-4 ml-auto">
          <div className="flex flex-col">
            <button
              onClick={!inCart ? handleCart : undefined}
              disabled={inCart}
              className={`border py-2 px-4 rounded-sm
                ${inCart ? ' bg-gray-400 text-white hover:bg-gray-300 ' : 'bg-indigo-500 text-white'}
              `}
            >
              {inCart ? '追加済み' : 'カートに追加'}
            </button>
            <button 
              onClick={handleFavorite}
              className="border py-2 px-4 rounded-sm flex justify-between items-center w-full mt-4
                bg-red-500 text-white  hover:bg-red-300 hover:text-white"
            >
              お気に入り解除
            </button>
          </div>
       </div>
    </div>
  )
}