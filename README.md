# mineoAutoDeclareDevolve

mineoのゆずるねを完全に自動化します
## 仕様

- 毎日 `05:00` JST に `declare_devolve` API(ゆずるね宣言) を1回呼び出します
- `access_token` は12時間ごとにリフレッシュします
- `refresh_token` が更新された場合は `state.json` に保存します

## 前提

- Node.js 18 以上

## 初期設定
初回実行前に`src/config.js`の一行目に`const INITIAL_REFRESH_TOKEN =`から始まる行があるのでそこの`""`の間にmitmproxyなどで取得した`refresh_token`を入れてください
また、同じファイルの１２行目の`""`の間にmitmproxyなどで取得した`custId`を入れてください


## 使い方

```bash
npm start
```

1回だけすぐ実行したい場合:

```bash
node src/index.js --once
```

通信せずに流れだけ確認したい場合:

```bash
node src/index.js --dry-run --once
```

## 保存されるファイル

- `state.json`
  - `accessToken`
  - `refreshToken`
  - `accessTokenExpiresAt`
  - `lastTokenRefreshAt`
  - `lastDeclareDate`

