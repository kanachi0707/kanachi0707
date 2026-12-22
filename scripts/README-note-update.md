# Latest note

既存の3記事は固定で残し、その上に公式RSSの最新記事を1件表示します。

`python scripts/update-note.py` でタイトル・公開日・見出し画像・リンクを更新します。
画像のない記事も表示できます。取得や検証に失敗した場合はHTMLを変更しません。

GitHub Actionsはmainへのpush時、6時間ごと、手動実行時に取得し、GitHub Pagesに公開します。
リポジトリの Settings → Pages → Build and deployment → Source は **GitHub Actions** に設定します。
取得失敗時は公開処理も停止し、前回公開したページを維持します。
スケジュール実行には遅延が生じる場合があります。
