
// お問い合わせデータの基本型定義
export type InquiryData = {
  id: number;
  name: string;
  email: string;
  message: string ;
  created_at?: string;
};