/**
 * ひるナース｜ASP送客リンク・公式ロゴ差替・広告計測タグ設定
 * - 狭小テーマ特化：看護師の「日勤のみ・病院以外」転職
 * - ASP提携通過後、url にアフィリエイトリンク、officialLogoUrl にASP公式ロゴURLを設定可能
 */
window.NURSE_GUIDE_CONFIG = {
  siteName: 'ひるナース',
  tags: {
    metaPixelId: '',
    googleAdsId: '',
    googleAdsLabel: '',
    yahooAdsId: '',
    yahooAdsLabel: '',
    lineTagId: ''
  },
  defaultSubIdParam: 'pbid',
  passRawUtm: false,
  affiliates: {
    nursesenka: {
      id: 'nursesenka',
      rank: 1,
      name: 'ナース専科 転職',
      subName: '旧：ナース人材バンク',
      url: 'https://tenshoku.nurse-senka.com/',
      officialLogoUrl: '',
      subIdParam: 'pbid',
      asp: 'afb / レントラックス / felmat'
    },
    levwell: {
      id: 'levwell',
      rank: 2,
      name: 'レバウェル看護',
      subName: '旧：看護のお仕事',
      url: 'https://kango-oshigoto.jp/',
      officialLogoUrl: '',
      subIdParam: 'pbid',
      asp: 'A8.net / afb / レントラックス'
    },
    mynavi: {
      id: 'mynavi',
      rank: 3,
      name: 'マイナビ看護師',
      subName: '病院以外の求人に強い',
      url: 'https://kango.mynavi.jp/',
      officialLogoUrl: '',
      subIdParam: 'pbid',
      asp: 'A8.net / afb / アクセストレード'
    },
    kangoroo: {
      id: 'kangoroo',
      rank: 4,
      name: '看護roo!転職',
      subName: '差替予備枠',
      url: 'https://www.kango-roo.com/career/',
      officialLogoUrl: '',
      subIdParam: 'pbid',
      asp: 'afb / レントラックス / Presco'
    }
  }
};
