/**
 * ナースの働き方比較ガイド｜ASP送客リンク・広告計測タグ設定
 * - ASP提携完了後、各サービスの url と subIdParam（afb: 'p' / レントラックス: 'ut' 等）を設定してください。
 * - passRawUtm: false の場合、本番ASPリダイレクトを壊さないよう公式の subIdParam 1本だけにクリックIDを格納します。
 */
window.NURSE_GUIDE_CONFIG = {
  siteName: 'ナースの働き方比較ガイド',
  tags: {
    metaPixelId: '',
    googleAdsId: '',
    googleAdsLabel: '',
    yahooAdsId: '',
    yahooAdsLabel: '',
    lineTagId: ''
  },
  // デフォルト：ASP仕様を壊さない1本パラメータ渡し（クリックID・媒体・配置を格納）
  defaultSubIdParam: 'pbid',
  passRawUtm: false,
  affiliates: {
    nursesenka: {
      id: 'nursesenka',
      rank: 1,
      name: 'ナース専科 転職',
      subName: '旧：ナース人材バンク',
      url: 'https://tenshoku.nurse-senka.com/',
      subIdParam: 'pbid',
      asp: 'afb / レントラックス / felmat'
    },
    levwell: {
      id: 'levwell',
      rank: 2,
      name: 'レバウェル看護',
      subName: '旧：看護のお仕事',
      url: 'https://kango-oshigoto.jp/',
      subIdParam: 'pbid',
      asp: 'A8.net / afb / レントラックス'
    },
    mynavi: {
      id: 'mynavi',
      rank: 3,
      name: 'マイナビ看護師',
      subName: '病院以外の求人に強い',
      url: 'https://kango.mynavi.jp/',
      subIdParam: 'pbid',
      asp: 'A8.net / afb / アクセストレード'
    },
    kangoroo: {
      id: 'kangoroo',
      rank: 4,
      name: '看護roo!転職',
      subName: '差替予備枠',
      url: 'https://www.kango-roo.com/career/',
      subIdParam: 'pbid',
      asp: 'afb / レントラックス / Presco'
    }
  }
};
