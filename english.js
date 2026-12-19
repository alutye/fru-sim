// Localize rendered UI only. All room IDs, mechanics, key codes and
// comparison values remain identical regardless of the viewer's language.
const exact=new Map(), templates=[];
const japanese=/[぀-ヿ㐀-鿿]/;
function catalog(rows){
 for(const row of rows.trim().split('\n')){
  if(!row.trim())continue;
  const [source,value]=row.split('|');
  if(!source||!value)throw Error('Invalid translation: '+row);
  if(!source.includes('{}')){exact.set(source,value);continue}
  const escaped=source.split('{}').map(s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&'));
  templates.push([new RegExp('^'+escaped.join('(.+?)')+'$'),value,source.replaceAll('{}','').length]);
 }
}
catalog(String.raw`
絶エデン P4・P5 ｜ ギミック練習シミュレーター|Futures Rewritten (Ultimate) · P4 & P5 Practice
絶エデンP4・P5のソロ・パーティ練習用。光と闇の竜詩、時間結晶と最終フェーズの配置・移動を回転・拡大できる2D盤面で練習できます。|Practice Darklit Dragonsong, Crystallize Time and the final phase of FRU, solo or with a party.
絶エデン|FRU
練習範囲|Practice tabs
光と闇の竜詩|Darklit Dragonsong
時間結晶|Crystallize Time
P4通し|Full P4
最終|Final
効果音をオン|Enable sound
効果音をオフ|Mute
同時練習のルーム|Multiplayer room
ルーム|Room
キーコンフィグ|Key bindings
キー設定|Controls
使い方|Help
練習のしかた|How to practice
フルパーティ|Full party
ジョブ変更|Jobs
操作するポジション|Select your role
練習設定|Practice
ミス記録|Mistake log
ミス記録 {}|Mistakes {1}
今回の練習|This attempt
続ける|Continue
自分の画面だけ停止中です|Only your view is paused.
続けるとルームの現在の場面に戻ります|Continue to rejoin the room at the current step.
一時停止中です|Practice is paused.
続けるとここから再開します|Continue to resume from here.
続けると練習結果を表示します|Continue to view your results.
希望ロール|Preferred role
途中参加できます|You can join during a pull.
希望ロールが埋まっている場合は、空いているロールに入ります|If your preferred role is taken, you’ll get an open role.
時間をおいてもう一度参加してください|Please try joining again later.
自分の頭割り範囲に必要な人数が集まりませんでした|Too few players were inside your stack.
どちらのウォタガの範囲にも入っていません|You missed both Water circles.
{}の頭割り範囲から外れました|You were outside {1}’s stack.
担当の塔に入っていません|You missed your assigned tower.
ウォタガの人数が4人ずつに分かれていません|Water did not split into two groups of four.
リターンの記録位置がY字の担当範囲から外れています|Your recorded point was outside your part of the Y formation.
担当の直線範囲に入っていません|You were outside your assigned lane.
誘導タンクが最遠になっていないか、味方が円範囲に入っています|The bait tank was not farthest away, or the circle clipped another player.
リターンの設置位置を確認してください|Check your recorded Return position.
{} 場面をノーミスで通過|{1} checkpoints without mistakes.
ミス記録で原因と位置を確認できます|Open the mistake log to review causes and positions.
被弾記録|Hit log
被弾記録 {}|Hit log {1}
再生速度|Speed
手動|Manual
本番モード|Raid mode
点・円も非表示|No targets
移動のヒントと目標の点・円をすべて隠します|Hide all movement hints, target dots and rings
移動ガイド|Move guide
エクサの避け方|Exaflare guide
ぬけまる式|Nukemaru
イディル式|Idyll
視点固定式|Fixed view
初弾の予兆で視点を自動固定|Lock camera at the first telegraph
盤面デバフ|Debuff HUD
自分のみ|Self
全員|Party
非表示|Hidden
出題条件を指定|Choose mechanic patterns
パターン設定|Patterns
配置を再抽選|Reroll pattern
練習フィールド|Practice arena
敵の詠唱|Enemy cast bars
練習盤面|Practice arena.
左ドラッグで視点、右ドラッグで向きと視点を回転|Left-drag to orbit or right-drag to turn with the camera.
左右同時押しで前進|Hold both mouse buttons to run forward.
{} または左スティックで移動、{}で北に戻す|Move with {1} or the left stick. Press {2} to face north.
視点の操作|Camera controls
左を向く|Turn left
右を向く|Turn right
ズームアウト|Zoom out
ズームイン|Zoom in
全体・北向きに戻す|Reset zoom and face north
北向きに戻す|Face north
マウス設定|Mouse settings
オートラン|Auto-run
発光した組の進行方向|Exaflare directions
被弾記録を確認|View hit log
ダメ低|DMG ↓
リターン|Return
秒|s
操作ガイド|Control reference
操作|Input
移動|Move
視点|Camera
開始|Start
停止|Stop
中止|Cancel
やり直し|Retry
次のタブ|Next tab
キーボード|Keyboard
コントローラー|Controller
パッド|Pad
アクション|Actions
アームズレングス|Arm's Length
堅実魔|Surecast
リミットブレイク LB3|Limit Break 3
スプリント|Sprint
待機中|Ready
タイムライン|Timeline
P5の練習開始位置|P5 starting point
最初からやり直す|Restart
閉じる|Close
または|or
上部タブ|Tabs
上部のタブで練習する場面を選択|Select a practice tab above
左スティックで移動|Move with the left stick
右スティックの左右でカメラ回転|Rotate the camera with the right stick
視点回転　{} ／ {}　ズーム　{} ／ {}|Turn {1} / {2} · Zoom {3} / {4}
視点回転　{} / {}　ズーム　{} / {}|Turn {1} / {2} · Zoom {3} / {4}
{} でリセット、{} で同じ配置|{1} to reset, {2} to retry this pattern
{}　光と闇の竜詩 → 時間結晶 → P4通し → P5 → 光と闇の竜詩|{1} · Darklit Dragonsong → Crystallize Time → Full P4 → P5 → Darklit Dragonsong
左スティックで移動 ／ 右スティックで回転 ／ {} ズーム|Left stick to move, right stick to turn, {1} to zoom
最初から（{}）／ 同じ配置でやり直す（{}）|Restart ({1}) / Retry the same pattern ({2})
前進|Forward
左へ移動|Move left
後退|Back
右へ移動|Move right
アムレン・堅実魔|Arm's Length / Surecast
リミットブレイク|Limit Break
開始・停止・手動判定|Start / stop / check
開始・再開・手動判定|Start / resume / check
一時停止|Pause
最初から|Restart
同じ配置でやり直し|Retry same pattern
次の練習タブへ|Next practice tab
左に回転|Rotate left
右に回転|Rotate right
自分を中央に|Center on me
練習|Practice
カメラ|Camera
ろ|Intl. backslash
ナイト|Paladin
戦士|Warrior
暗黒騎士|Dark Knight
暗黒|DRK
ガンブレイカー|Gunbreaker
ガンブレ|GNB
白魔道士|White Mage
白魔|WHM
学者|Scholar
占星術師|Astrologian
占星|AST
賢者|Sage
モンク|Monk
竜騎士|Dragoon
忍者|Ninja
侍|Samurai
リーパー|Reaper
ヴァイパー|Viper
ヴァイパ|VPR
吟遊詩人|Bard
詩人|BRD
機工士|Machinist
踊り子|Dancer
黒魔道士|Black Mage
黒魔|BLM
召喚士|Summoner
赤魔道士|Red Mage
赤魔|RDM
ピクトマンサー|Pictomancer
ピクト|PCT
青魔道士|Blue Mage
青魔|BLU
タンク|Tank
ヒーラー|Healer
近接DPS|Melee DPS
遠隔物理DPS|Physical ranged DPS
遠隔魔法DPS|Magical ranged DPS
リミテッドジョブ（表示用）|Limited job (display only)
近接|Melee
ブリザガ|Dark Blizzard III
エアロガ|Dark Aero III
エラプション|Dark Eruption
ウォタガ|Dark Water III
ホーリー|Unholy Darkness
赤爪|Red Claw
青牙|Blue Fang
リターン設置|Return placement
クワイタス|Quietus
赤ブリザガ|Red Ice
赤エアロガ|Red Wind
青エラプション|Blue Eruption
青エラプ|Blue Eruption
青ウォタガ|Blue Water
青ホーリー|Blue Holy
青ブリザガ|Blue Ice
リボン|Bow tie
四角|Square
砂時計|Hourglass
黄線|Yellow
無色|Unlinked
紫線|Purple
北|N
南|S
東|E
西|W
北東|NE
北西|NW
南東|SE
南西|SW
南北|N/S
東西|E/W
中央|center
左|Left
右|Right
上|Up
下|Down
左上|Upper left
右上|Upper right
左下|Lower left
右下|Lower right
光|Light
闇|Dark
6時|6 o’clock

入力機器|Input device
ゲームパッド|Gamepad
入れ替える|Swap
解除|Clear
取消|Cancel
アムレン・堅実魔とLBを同じボタンにすると、LBの場面ではLBを優先します|If knockback immunity and LB share a binding, LB takes priority during LB checks.
設定はこのブラウザーに保存され、ルームのほかの人には影響しません|Bindings are local to this browser and do not affect other players.
初期設定に戻す|Restore defaults
保存|Save
キー欄を選んで、割り当てたいキーを押してください|Select a binding, then press the new key.
左スティックで移動、右スティックの左右で回転|Use the left stick to move and the right stick to turn.
L2（LT）を押しながら、X（左）・Y（上）・B（右）などを押します|Hold L2 (LT) and press X (left), Y (top) or B (right).
サブ|Secondary
メイン|Primary
ボタン|Button
未設定|Unbound
Shift と同時押しで同じ配置|Hold Shift for the same pattern
開始・再開・手動判定（サブ）|Start / resume / check (alt)
{} は「{}」で使用中です|{1} is bound to {2}.
別のキーを選んでください|Choose a different key.
L2の単押しとL2の組み合わせは同時に設定できません|Choose either L2 alone or L2 combinations.
この操作には割り当てられません|Invalid binding for this action.
付け替える|Reassign
「{}」と付け替えますか？|Reassign it to {1}?
「{}」と入れ替えますか？|Swap with {1}?
「{}」に {} を設定しました|Bound {2} to {1}.
保存すると反映されます|Save to apply.
「{}」のキーを押してください|Press a key for {1}.
Escで取消|Esc to cancel
文字・数字・矢印・Shiftなど、単独のキーを押してください|Press one key, such as a letter, number, arrow or Shift.
サブキーを解除しました|Secondary binding cleared.
割り当てを変更しました|Binding changed.
{}を初期設定に戻しました|Restored {1} defaults.
キー設定を保存しました|Bindings saved
保存できないため、このページを開いている間だけ反映します|Storage unavailable. Settings apply until you leave this page.
左ドラッグで視点だけを回し、右ドラッグで自分の向きも変えます|Left-drag to orbit or right-drag to turn with the camera.
左右同時押しで前進し、ホイールクリックでオートランを切り替えます|Hold both buttons to run. Middle-click to toggle auto-run.
回転方法|Rotation
左右に動かす|Horizontal drag
円を描く|Circular drag
回転感度|Sensitivity
回転方向|Direction
標準|Normal
反転|Inverted
左クリックで移動|Click to move
オフ|Off
オン|On
円を描く場合は、盤面の中心を囲むようにドラッグしてください|For circular rotation, drag around the center of the arena.
設定はこのブラウザーに保存されます|Settings are saved in this browser.
パッド入力を利用できません|Gamepad input unavailable
パッドが標準配列に未対応です|This controller does not use the standard layout.
コントローラーが切断されました|Controller disconnected
練習タブの切り替えはホストが操作します|Only the host can change practice tabs.
ランダム|Random
自分の担当|My assignment
線あり・塔|Tether / tower
線なし・扇|No tether / cone
線の形|Tether shape
扇前の調整|Cone swap
あり|Yes
なし|No
ウィング安置|Safe side
宵闇の誘導|Dance bait
自分のデバフ|My debuff
赤ブリ・爆走|Red Ice / run
赤ブリ・待機|Red Ice / hold
赤風・多人数側|Red Wind / group
赤風・孤独側|Red Wind / solo
北西・南東|NW / SE
北東・南西|NE / SW
自分の青番号|Blue marker
② 南東|② SE
③ 南西|③ SW
東西の波の起点|E/W wave origin
南北の波の起点|N/S wave origin
基準点|Reference point
北 A|N · A
東 B|E · B
南 C|S · C
西 D|W · D
発光順|Rotation
反時計回り|Counterclockwise
時計回り|Clockwise
1組目|First pair
{}から|From {1}
最初の塔|First tower
片翼の順番|Wing order
光 → 闇|Light → Dark
闇 → 光|Dark → Light
2塔目の位置|Second tower
第1塔基準・左|Left of tower 1
第1塔基準・右|Right of tower 1
各周で抽選します|Each cycle rolls independently.
固定した条件は全ての周に適用します|Fixed choices apply to every cycle.
お手本と自分で操作を切り替えると配置を維持できます|Switch between Demo and Play to keep the same pattern.
操作モード|Mode
自分で操作|Play
お手本再生|Demo
開幕の出現側|Spawn side
操作モードだけを切り替えると、同じ配置で練習とお手本を切り替えられます|Change only the mode to replay the same pattern.
赤の動きを指定すると紫線は優先順に合わせて決まります|A fixed red assignment also sets purple tethers according to priority.
青牙の4人には攻撃番号が自動で付きます|The four Blue Fangs receive automatic attack markers.
自分の青番号を指定すると、その番号で練習できます|Select your blue marker to practice a specific number.
初期設定|Defaults
適用して再抽選|Apply & reroll
同じ配置で練習|Play this pattern
同じ配置で見る|Watch this pattern
お手本モード|Demo mode
設定を反映しました|Settings applied
担当条件を反映しました|Assignment applied
{} に交代|Switched to {1}
配置を再抽選しました|New pattern
同じ配置でリセット|Reset to the same pattern
練習開始時に再抽選します|A new pattern will roll at the start
同じブラウザー|Same browser
中継|Relay
直接通信|Direct
招待できます ・ {}|Ready to invite · {1}
再接続中…|Reconnecting…
同じブラウザー内は利用可能|Local tabs still work
再接続中…　同じブラウザー内は利用可能|Reconnecting… Local tabs still work.
満員です|The room is full.
接続済み ・ {}|Connected · {1}
直接通信でホストを探しています…|Searching for a direct host…
直接通信のホストが見つかりません|Direct host not found.
コードと接続方法を確認してください|Check the code and connection method.
オンライン接続には HTTPS が必要です|Online play requires HTTPS.
中継に再接続しました|Relay reconnected
中継でホストを探しています…|Searching for a host via relay…
中継に再接続中…|Reconnecting to relay…
ホストから応答がありません|The host did not respond.
コードとホストの接続方法を確認してください|Check the code and the host’s connection method.
接続できません|Connection failed.
ホストと同じ接続方法を選び、通信環境を確認してください|Match the host’s connection method and check your network.
外部に接続できません|Cannot reach the network.
再試行中…|Retrying…
再試行中…（同じブラウザー内は利用可能）|Retrying… Local tabs still work.
練習中です|A pull is in progress.
ホストがリセットしたら参加できます|Join after the host resets.
{} が参加しました|{1} joined
ホストとの接続が終了しました|Disconnected from the host
{} はNPCに交代しました|An NPC took over {1}
ロール変更は待機中にできます|Change roles while waiting.
ジョブ変更を確認できません|Job change not confirmed.
接続後にもう一度選んでください|Try again after reconnecting.
接続中…|Connecting…
反映中…|Applying…
ルーム {}|Room {1}
ホストと同期中|Synced with host
ホストの再挑戦待ち|Waiting for retry
ホストの操作待ち|Waiting for host
{} / 8人|{1} / 8
空き枠を選ぶと担当ロールを交代できます|Select an open seat to switch roles.
ロールの交代はホストがリセットすると可能になります|Roles can change after the host resets.
自分・ホスト|You · Host
ホスト|Host
自分|You
参加中|Joined
ルームを終了しました|Room closed
ルームから退出しました|Left the room
自分・進行役|You · Leader
進行役|Leader
Cloudflare 接続済み ・ 進行役|Cloudflare connected · Leader
Cloudflare 接続済み|Cloudflare connected
Cloudflare との接続が終了しました|Disconnected from Cloudflare.
Cloudflare に接続できません|Could not connect to Cloudflare.
自動を選んでルームを作成し直してください|Select Auto and create a new room.
ルームが見つかりません|Room not found.
招待コードを確認してください|Check your invitation code.
別のコードでルームを作成し直してください|Create a new room with a different code.
パーティ練習|Party practice
最大8人で同じ盤面を操作できます|Up to eight players can practice together.
空いているロールはNPCが担当します|NPCs fill empty roles.
接続方法|Connection
自動|Auto
中継のみ|Relay only
直接通信のみ|Direct only
招待コードまたはリンク|Invite code or link
10文字のコード|10-character code
参加する|Join
自動では同じブラウザー内、直接通信（PeerJS Cloud）、暗号化中継（itty.ws）の順に試します|Auto tries local tabs, direct connections (PeerJS Cloud), then encrypted relay (itty.ws).
信頼できる仲間とだけコードを共有してください|Share your code only with people you trust.
音声・映像は送信しません|No audio or video is sent.
ルームを作成|Create room
10文字の招待コードを確認してください|Check the 10-character invite code.
ルームを管理|Manage room
招待コード|Invite code
招待リンクをコピー|Copy invite link
自分のジョブ|Your job
担当ロール|Roles
編成を変更|Edit party
自分とNPCのジョブを変更できます|You can change your job and the NPC jobs.
開始と進行はホストが操作します|The host controls the pull.
ルームを終了|Close room
退出する|Leave
盤面へ|Back to arena
コピーしました|Copied
ホストに接続中…|Connecting to host…
オンライン接続を準備中…|Preparing connection…
{} のジョブ|{1} job
{}のジョブ|{1} job
自分のジョブを選んでください|Choose your job.
選んだ編成はこのブラウザーに保存されます|Your party setup is saved in this browser.
初期編成に戻す|Default party
反映する|Apply
お手本|Demo
練習中|In progress
手動練習|Manual
ミス|Failed
完了|Complete
準備中|Get ready
{}　{}周目|{1} · Cycle {2}
再開|Resume
判定|Check
お手本終了|Demo complete
練習終了|Practice complete
{}　詠唱中|Casting {1}
P5　最終フェーズ|P5 · Final phase
通し練習|Full P4
「お手本設定」で「自分で操作」に切り替えると、同じ配置を練習できます|Select Play in Demo settings to try the same pattern.
{} 場面をクリア|{1} checkpoints cleared.
ダメ低あり|Damage Down applied.
被弾記録から場所を確認できます|See the hit log for locations.
一度もミスせずに完走しました|Perfect run!
同じ配置での再挑戦や、再抽選ができます|Retry this pattern or roll a new one.
攻撃|Attack
青牙解除済み|Blue Fang cleared
{}の白円|White circle at {1}
Y字設置から再挑戦|Retry from Y formation
リターンから再挑戦|Retry from Return
ここから再挑戦|Retry checkpoint
もう一度|Retry
位置を判定|Check position
同じ配置で開始|Repeat pattern
練習開始|Start practice
ここから開始|Start here
白円回収から再挑戦|Retry from pickups
仲間が白円を回収中|Waiting for pickups
リターンまで|Return in
リターン設置まで|Record in
お手本設定|Demo settings
条件を変更|Edit pattern
{} またはボタンでLB3を発動|Press {1} or click LB3.
{}が未発動|{1} missed
{} がゲージの点灯中にホットバー中央のLB3ボタンか設定したキーで発動します|{1} must press LB3 when the gauge lights up.
リターン設置　青い円が戻り先です|Return recorded at the blue circle.
{}未使用|{1} not used
{}の効果が1発目までに切れます|{1} expires before the first hit.
2発目は防げません|The second knockback is unavoidable.
Y字の設置位置をもう少し{}寄りに|Record the Y position farther {1}.
効果時間が足りません|Immunity expired.
リターン残り2秒から {}で1発目を防ぎます|Use {1} with 2s left on Return to block the first push.
{}発目で場外へ|Out of bounds on hit {1}
{}からのノックバックで落下|Knocked off by the push from {1}.
ダメ低の被弾記録|Damage Down log
上が北です|North is up.
オレンジの × が被弾位置です|Orange crosses mark hits.
このブラウザの直近20件を新しい順に表示します|The last 20 hits in this browser appear newest first.
ダメ低の記録はまだありません|No hits recorded yet.
設置位置とノックバック対策を確認してください|Check your recorded position and knockback immunity.
パーティの位置を確認して、同じ配置でもう一度|Check the party's positions and retry this pattern.
{} にダメ低|{1} received Damage Down
ダメ低　{}に被弾|Damage Down · {1}
白円を回収　青牙解除|Circle collected · Blue Fang cleared
線あり|Tethered
扇誘導|Bait cone
無敵受け|Invuln
中央待機|Hold center
単独受け|Solo
7人受け|Stack 7
頭割り|Stack
{}マーカー|Marker {1}
北組|N group
南組|S group
左前|Front left
右前|Front right
中央組|Center
相方 {}|Partner {1}
↓低|↓DMG
与ダメージ低下|Damage Down
参加者|Player
HP・MPは表示例です|Sample HP and MP
{}を操作|Play {1}
{}の詠唱|{1} cast
残り{}秒|{1}s left
{}秒|{1}s
{} 発動済み|{1} used
{} 発動！|{1} now!
{} 受付終了|{1} closed
{} 待機|{1} wait
{}を発動 [{}]|Use {1} [{2}]
ゲージの点灯中に発動してください|Use LB while the gauge is lit.
{}　残り {} 秒|{1} · {2}s left
1発目を防げます|First push covered
1発目までに効果切れ|Expires before hit 1
{}を今発動|Use {1} now
リターン残り2秒で発動|Use at 2s on Return
1発目を無効化|First push blocked
1発目　{} → {}|Push 1 · {1} → {2}
2発目　{} → {}（無効化不可）|Push 2 · {1} → {2} (forced)
効果 {}秒|Duration {1}s
再使用まで {}秒|Ready in {1}s
リキャスト {}秒|Recast {1}s
パンドラの櫃でタンク、パラダイスロストで近接が発動|Tank for Pandora’s Box, melee for Paradise Lost
光塵 {}|Blade {1}
片翼 {}|Wings {1}
星霊 {}|Strikes {1}
櫃|Box
時間切れ|Enrage
この場面から練習|Practice from here
2本ずつ発動する帯の外で判定を迎えます|Avoid both moving lines at each hit.
残る帯を避け、ボスの左右で4人ずつ頭割り|Dodge the remaining lines and form two light parties beside the boss.
外周の帯に注意して次の攻撃に備えます|Watch for lines at the edge.
塔の順番と光った翼を確認|Read the tower order and glowing wing.
開始まで|Starting in
カウント秒数|Countdown in seconds
カウント開始|Countdown
カウント中止|Cancel countdown
カウントを中止しました|Countdown canceled
カウント中|Counting down
立ち位置と担当ロールを確認してください|Check your position and role before the pull.
鎖が切れました|Tether snapped
鎖切れ（近すぎ）|Tether snapped (too close)
鎖切れ（遠すぎ）|Tether snapped (too far)
鎖切れ（近・遠）|Tethers snapped (both limits)
鎖の相手とはそれぞれ{}〜{}mを保ってください|Stay {1}–{2}m from each tether partner.
線でつながった相手とは{}m以内を保ってください|Stay within {1}m of each tether partner.
扇と線を分けます|Keep the cone away from the tether.
左右の直線で頭割り|Stack in the two lanes.
先頭の順番に注意|Check who goes first.
残った直線を避けてから次の列へ|Dodge the lingering lines before joining the next stack.
線とウォタガの位置を確認し、塔と扇に分かれてください|Check tethers and water stacks, then take towers or bait cones.
光った半面を避け、南北2組で頭割り|Avoid the glowing half and stack in north and south groups.
{}が東か西の外周へ誘導|{1} baits at the east or west edge.
残り7人は中央で待機|The other seven wait at center.
{}は宵闇を誘導した側のマーカー上で単独受け|{1} takes the hit alone on the Dance bait marker.
残り7人は中央で頭割り|The other seven stack at center.
{}の着地点を確認|Check where {1} landed.
中央とB・Dの中間で、STと残り7人に分かれます|Split ST and the other seven halfway from center to B and D.
出現位置は{}|Spawn at {1}.
数字マーカーで誘導|Bait on the numbered markers.
南北の大波を避け、4列目の着弾時にY字で設置|Dodge N/S Tidal Light and record the Y on hit 4.
青い円が記録した位置です|The blue circle is your recorded position.
テイカーは散開|Spread for Spirit Taker.
リターン前にノックバック対策を使ってください|Use knockback immunity before Return.
オレンジの帯を避けてください|Avoid the orange line.
紫の砂時計も同時に発動します|Purple hourglasses also resolve.
デバフと紫線から立ち位置を判断|Read debuffs and purple tethers.
赤は優先順、青は番号を確認|Red uses priority. Blue checks attack markers.
移動先の点と円が目安です|The dot and ring show a suggested position.
判定までに担当の処理をしてください|Resolve your mechanic before the check.
同じ配置で開始します|Repeat the same pattern.
開始時に担当を抽選します|Assignments roll on start.
開始時に配置を抽選|Pattern rolls on start.
白線の位置と最初に光る2本を確認します|Find the white lines and the first glowing pair.
最初の2本が光ると視点を自動で合わせます|The camera locks when the first pair lights up.
十字の4区画を使います|Move between the four quadrants.
縦の線が左右どちらか、斜めの線が奥になるように視点を合わせます|Rotate so the vertical line is on either side and the diagonal is at the far end.
次の2本の矢印が進む方向を見て、待機位置を先読みします|Use the next pair of arrows to predict your waiting spot.
床が光ったら交点のひし形に入り、広い角度の方へ下がります|Enter the flashing diamond, then back into the wider angle.
線とウォタガ|Tethers and water stacks
デバフと攻撃番号|Debuffs and attack markers
最初の誘導位置|The first bait spot
2秒後に{}が表示されます|{1} appear in 2s.
まもなく{}が表示されます|{1} appear shortly.
{}はNPCが自動発動|An NPC uses {1}.
集合して詠唱完了を待ちます|Stack and wait for the cast to finish.
{} が{}を担当|{1} handles {2}.
残り2秒で {} または「{}」|Press {1} or use {2} with 2s left.
1発目だけを防ぎます|Only the first push can be blocked.
2発目は{}が必ず切れ、全員が{}へ吹き飛びます|{1} expires before hit 2. Everyone is pushed {2}.
次はSTの着地点を確認|Check where ST lands.
1発目は{}から|First hit from {1}.
{}で防ぎます|Block it with {1}.
2発目は{}へ吹き飛びます|The second push sends you {1}.
1発目は{}から{}へ、2発目は{}へ吹き飛びます|First push from {1} to {2}, second toward {3}.
青牙は解除済み|Blue Fang cleared.
南北の大波の2列目を避けてからY字へ|Dodge the second N/S line, then form the Y.
オレンジの帯を避ける|Dodge the orange line.
紫の砂時計にも注意|Watch the purple hourglasses.
B（東）|B (E)
2（南東）|2 (SE)
3（南西）|3 (SW)
D（西）|D (W)
アク・モーン|Akh Morn
モーン・アファー|Morn Afah
アク・ラーイ|Akh Rhai
アク・ラーイ・着弾|Akh Rhai hit
アク・ラーイ誘導|Bait Akh Rhai
南北整列|Line up N/S
塔踏み・扇誘導|Towers & cones
スピリットテイカー|Spirit Taker
ウィング＋ウォタガ|Wings + Water
宵闇の舞踏技|Somber Dance
時間結晶・初期配置|Crystallize Time
エアロガ・ブリザガ|Aero & Blizzard
ホーリー・砂時計|Unholy Darkness & hourglasses
竜頭処理済み|Dragon head taken.
次の大波に備える|Get ready for the next Tidal Light.
竜頭処理|Dragon heads
竜頭|Dragon heads
東西の大波|E/W Tidal Light
南北の大波|N/S Tidal Light
東西の大波・待機|E/W wave · Hold
東西の大波・回避|E/W wave · Dodge
南北の大波・白円回収|N/S wave · Pickups
Y字リターン設置|Record the Y
テイカー散開|Spirit Taker spread
リターン・ノックバック|Return & knockback
ホーリーウィング|Hallowed Wings
光の波動|The Path of Light
大波|Tidal Light
{}マーカー上|on {1}
{}と中央の中間|halfway from center to {1}
宵闇を誘導した側の{}で4連撃を単独受け|Take four hits alone {1} on the Dance bait side.
着地点に近い側の{}で4連撃を単独受け|Take four hits alone {1} on your landing side.
残り7人は{}へ|The other seven go to {1}.
中央で7人頭割り|Stack seven at center.
{}で7人頭割り|Stack seven {1}.
{}は{}で単独受け|{1} takes it alone {2}.
{}で単独受け|Take it alone {1}.
中央で8人頭割り|Stack all eight at center.
実戦では2体のHP差にも注意|Watch the HP gap between bosses in the raid.
{}出現|Spawn at {1}.
{}の{}マーカー内の南寄りに集合|Group on the south side of {2} ({1}).
北の欠片を避ける|Avoid the northern fragment.
{}の{}マーカーに集合|Group on {2} ({1}).
設置した円を離れる|Leave the circles.
北で左から H1・H2・MT・ST の順に整列|North row, left to right — H1, H2, MT, ST.
南で左から D1・D2・D3・D4 の順に整列|South row, left to right — D1, D2, D3, D4.
{}型|{1} tethers.
{} と入れ替わり、{}の塔の{}に入る|Swap with {1}. Take the {3} side of the {2} tower.
D1・D2に線|D1 and D2 are tethered.
D3・D4に線|D3 and D4 are tethered.
タンクとDPSの交代なし|No tank/DPS swap.
{}の塔の{}に入る|Take the {2} side of the {1} tower.
頭割りの調整なし|No stack swap.
水が偏るので {} と交代|Swap with {1} to balance Water.
中央の{}側で扇を誘導|Bait the cone just {1} of center.
{}と{}の間に散開|Spread between {1} and {2}.
{}の南端より少し中央へ|Move a little in from the south edge of {1}.
Cの左右に広がる|Spread to either side of C.
{}より少し外側へ|Stand just outside {1}.
隣とは6mを超える距離を取る|Keep over 6m apart.
{}半面を避ける|Avoid the {1} half.
{}組の4人で{}側に寄って頭割り|Your {1} group stacks on the {2} side.
東か西の外周で無敵を使い、2回受ける|Invuln at the east or west edge and take both hits.
{}が外周に誘導|{1} baits at the edge.
中央で待機し、2回受けたら誘導側のマーカーへ|Wait at center. After hit 2, go to the bait-side marker.
中央で待機し、そのまま次の頭割りを受ける|Stay at center for the next stack.
赤氷は{}の{}から外へ約2m|Red Ice, stand about 2m beyond {2} ({1}).
北から回る竜頭を正面で受ける|Meet the dragon head coming from north head-on.
赤風は優先順で南{}へ|Red Wind, take the S{1} side by priority.
外周寄りで黄色の砂時計を避ける|Stay near the edge, clear of yellow hourglasses.
エラプは北の紫線へ|Eruption goes to the northern purple tether.
北{}の外周で待機|Wait at the N{1} edge.
南の紫線へ|Go to the southern purple tether.
南{}の赤風と一緒に黄線の範囲外で待機|Wait with S{1} Red Wind outside the yellow blasts.
自分側の北にエラプあり|Eruption is north on your side.
竜頭に当たったらホーリーへ|Take the head, then join the Unholy Darkness stack.
自分側の北にエラプなし|No Eruption north on your side.
竜頭に当たったらすぐ北へ|Run north as soon as you take the head.
黄線の範囲が消えたら{}時の外周へ|When yellow clears, move to the edge at {1} o’clock.
ラグビーボール模様の先端で青3人が飛ぶまで止まる|Hold at the tip of the oval until all three blues are launched.
ラグビーボール模様の先端で一人で受ける|Take it solo at the tip of the oval.
外周にエラプを捨てる|Drop Eruption at the edge.
欠片から離れ、飛んでくる3人を待つ|Stay clear of the fragment and wait for the three players.
黄線の範囲が消えたら{}時の赤風の少し内側へ|When yellow clears, move just inside Red Wind at {1} o’clock.
赤風と北{}のエラプを結ぶ直線上に重なる|Stack in line with Red Wind and N{1} Eruption.
エアロガ後は南寄りに退避|After Aero, retreat south.
無色の砂時計が消えるのを待つ|Wait for the unlinked hourglasses to clear.
飛ばしたらすぐ竜頭へ|Take your dragon head immediately after the knockback.
発動後は南へ退避|Move south after Aero resolves.
青3人を飛ばしたらすぐに自分側の竜頭を取り、南へ戻る|After launching the three blues, immediately take your head and return south.
南へ戻る|Return south.
南で待機|Wait in the south.
反対側の竜頭に近づかない|Stay clear of the opposite head.
南側へ移動|Move south.
爆走|Run!
北の外周へ走り、無色の砂時計を避ける|Run to the north edge and dodge the unlinked hourglasses.
北{}でホーリー頭割り|Stack for Unholy Darkness in the N{1}.
欠片に当たらないよう少し南へ|Stay a little south to avoid the fragment.
無色の着弾後、南{}の{}の外側で小さい竜頭の鼻先に当たる|After the unlinked blasts, touch the small head's nose outside {2} (S{1}).
北の欠片側へ寄り、紫の砂時計から離れる|Move toward the north fragment, away from purple hourglasses.
東西の大波の向きを確認|Check the E/W wave direction.
{}から大波|Wave from {1}.
2列目は紫の砂時計にも注意|Watch purple hourglasses on hit 2.
通過した帯に入り、攻撃{}の白円に近づく|Step behind the line and approach white circle {1}.
次の波の向きも確認|Check the next wave.
通過した帯に入り、南北の波に備えて中央寄りへ|Step behind the line and move inward for the N/S wave.
帯を避けながら攻撃{}の白円（{}）を踏む|Dodge and collect white circle {1} at {2}.
白円と帯を避け、2列目が通過したらY字へ|Avoid circles and lines. Form the Y after hit 2.
{}を正面に{}前方の数字マーカーを越えて外周側へ|Face {1}. Go past the front {2} number toward the edge.
{}を正面に中央から少し前へ|Face {1}. Step forward from center.
南北の大波4列目と同時に位置を記録|Your position locks on N/S hit 4.
設置位置で待機|Stay on your recorded position.
欠片と味方から離れて受ける|Stay away from players and the fragment.
{}を正面にして散開|Face {1} and spread.
盤面の{}で他の人と距離を取る|Keep clear of others at {1}.
残り2秒から「{}」を使う|Use {1} when Return shows 2s.
北の欠片を避けて足元に円を捨てる|Drop the circles away from the north fragment.
味方と北の欠片を巻き込まないように散開|Spread clear of the party and the north fragment.
鎖の距離にも注意|Watch your tether distances.
味方から離れて4連撃を単独受け|Take all four hits alone, clear of the party.
{}を中心に7人で頭割り|Seven players stack on {1}.
単独受けの円を避ける|Keep clear of the solo tank's circle.
MTを中心に8人頭割り|All eight stack on MT.
MTと8人で頭割りしてください|Stack all eight on MT.
7人で頭割りしてください|Keep all seven in the stack.
味方より遠くで無敵を使い、2回受ける|Stay farthest from the boss and invuln both hits.
{}の誘導を邪魔せず、円範囲を避ける|Let {1} bait both hits. Stay outside the circle.
ウォタガ対象者を中心に4人ずつ頭割り|Stack four on each Water carrier.
光った半面を避け、ウォタガ対象者を中心に4人ずつ頭割り|Avoid the glowing half and stack four on each Water carrier.
ウォタガ対象者を中心に4人で頭割り|Four players stack on the Water carrier.
ホーリー対象者と頭割り|Stack on the Unholy Darkness carrier.
黄線の砂時計を避けて竜頭に備える|Avoid the yellow hourglasses and prepare to take a dragon head.
黄線の砂時計を避ける|Dodge the yellow hourglasses.
次のデバフ処理に備える|Prepare for your next debuff.
無色の砂時計を避ける|Dodge the unlinked hourglasses.
無色の砂時計を避けてから竜頭を取る|Dodge the unlinked hourglasses, then take your dragon head.
竜頭に当たったら無色の砂時計を避ける|Take your dragon head and dodge the unlinked hourglasses.
竜頭を避けて次の大波の向きを確認|Avoid the dragon head and check the next wave direction.
青3人を飛ばしたらすぐに自分側の竜頭を取る|Launch the three blues, then take your dragon head immediately.
味方を巻き込まずに一人で受ける|Take the hit alone without clipping the party.
味方と北の欠片を避けてエラプを捨てる|Drop Eruption clear of the party and the north fragment.
別の頭割りに重なっています|You are inside another stack.
ウォタガを4人ずつで受けてください|Each Water must hit four players.
誘導タンクを最遠にして円範囲を離してください|Keep the bait tank farthest away and clear the circle.
単独受けの円が味方に重なっています|The solo tank's circle clips the party.
赤風が味方に重なっています|Red Wind clips the party.
エラプが味方に重なっています|Eruption clips the party.
外周の帯を避けて次の攻撃に備えます|Dodge the outer lines and prepare for the next attack.
次の攻撃に備えます|Prepare for the next attack.
詠唱完了を待ちます|Wait for the cast to finish.
範囲回避|Dodge
誘導|Bait
操作は {}|Shortcut — {1}.
{}からの1発目だけを無効化|Block only the first push from {1}.
2発目は{}から{}へ吹き飛ぶ|Push 2 sends you from {1} to {2}.
{} が塔と扇の両方の対象です|{1} is taking both tower and cone.
中央から離れて扇を誘導|Move off center to bait the cone.
扇が北の欠片に当たります|The cone hits the north fragment.
{} の扇が {} に重なります|{1}'s cone hits {2}.
テイカーが北の欠片に当たります|Spirit Taker hits the north fragment.
{} のテイカーに {} が巻き込まれます|{1}'s Spirit Taker clips {2}.
{}の砂時計|{1} hourglass
{}の大波 {}列目|{1} wave · hit {2}
ウィング|Wings
{}のテイカー|{1}'s Spirit Taker
扇を塔の外で誘導|Bait the cone outside the tower.
担当する塔の中に入れていません|You missed your tower.
南北の担当が逆です|Wrong N/S assignment.
竜頭の鼻先に届いていません|You missed the dragon's nose.
赤風の少し内側で青3人が重なる|Three blues must stack just inside Red Wind.
エアロガの着地点が場外です|Aero sent you out of bounds.
対角に飛ぶように赤風と並ぶ|Line up with Red Wind to fly diagonally.
リターンの設置位置を確認|Check your Return placement.
北の欠片に近すぎます|Too close to the northern fragment.
担当するウォタガの頭割りへ|Join your Water stack.
東西の担当が逆です|Wrong E/W assignment.
初期配置の南北を確認|Check your N/S starting side.
ホーリーの頭割りへ|Join the Unholy Darkness stack.
北側へ移動|Move north.
東か西の外周に誘導|Bait at the east or west edge.
誘導タンク以外は中央で待機|Everyone except the bait tank waits at center.
南の外周でエアロガを受ける|Take Aero at the southern edge.
北の外周でエラプを捨てる|Drop Eruption at the northern edge.
担当位置から外れています|Outside your assigned area.
ノックバック対策が未発動|Knockback immunity missing
フィールドの外です|Out of bounds
{}に被弾|Hit by {1}
白円の番号が違います|Wrong white circle
担当の白円を踏んでいません|Missed your white circle
{}枚同時に被弾|Hit by {1} AoEs
ダメ低中に再被弾|Hit again with Damage Down
光塵の剣|Fulgent Blade
光塵の剣　{}発目|Fulgent Blade · Hit {1}
星霊の剣|Polarizing Strikes
星霊の剣・再発動 {}|Strikes · Repeat {1}
パラダイスリゲインド|Paradise Regained
パラダイス・リゲインド|Paradise Regained
光と闇の片翼|Wings Dark and Light
光と闇の片翼・②|Wings Dark and Light II
ペア塔 ③|Paired tower 3
パンドラの櫃|Pandora’s Box
パラダイスロスト|Paradise Lost
エクサ ① 待機|Exa 1 · Hold
エクサ ① 移動|Exa 1 · Move
エクサ ② 退避|Exa 2 · Dodge
エクサ ② 移動|Exa 2 · Move
エクサ ③ 退避|Exa 3 · Dodge
エクサ ③ 移動|Exa 3 · Move
エクサ ③ もう1発待機|Exa 3 · Hold one hit
外周の残り帯|Outer lines
次の攻撃に備える|Prepare for next hit
詠唱開始で正面が決まります|Facing locks at cast start.
もう1発待ちます|Wait one more hit.
次の着弾でボスを見て左右に分かれます|On the next hit, face the boss and split left and right.
{}側で視点を合わせ、十字の{}で待機|Align your camera at {1}. Wait in the {2} quadrant.
{}始動です|{1} start.
{}で待機|Hold {1}.
次の着弾で斜めに移動します|Move diagonally on the next hit.
斜めに{}上へ|Move diagonally up and {1}.
十字を越えたところで止まります|Stop just past the cross.
真下に移動して{}下へ|Go straight down into the lower {1} quadrant.
カメラはそのまま|Keep the camera still.
{}へ横移動|Move {1}.
上側のまま十字を越えます|Cross horizontally above the center.
斜めに{}へ|Move diagonally to the {1}.
最初の待機位置に戻ります|Return to your starting spot.
{}側へ|Go to {1}.
最初に光る2本の矢印を見て、帯が2回進んだ先で待機|Follow the first arrows. Wait beyond the second hit.
矢印の進む先で待機|Wait ahead of the arrows.
次の着弾で交点に入ります|Enter the crossing on the next hit.
3組目の交点へ|Enter the third crossing.
次の予兆はありません|No more telegraphs.
ボスの正面を確認|Check boss facing.
交点へ|Enter the crossing.
次の矢印を見て、金の点線で示す待機位置を確認|Read the next arrows. The gold dashed ring marks where to wait next.
{}組目の矢印に沿って少し下がります|Step back slightly along pair {1}'s arrows.
次の着弾で交点へ|Cross on the next hit.
{}側の広い場所へ|Move to the open area by {1}.
最初の2本が交わる位置を確認します|Find where the first two lines cross.
1組目の初弾|First pair, first hit.
次の着弾で光ったひし形に入ります|Enter the flashing diamond on the next hit.
3組目のひし形へ|Enter the third diamond.
ボスの正面を確認します|Check boss facing.
光ったひし形の内角寄りへ|Move toward the inside corner of the diamond.
光ったひし形の中央へ|Enter the center of the flashing diamond.
次の帯が作る広い角度を探します|Find the wider angle of the next pair.
{}組目が着弾|Pair {1} hits.
広く開いた側へ少し下がり、次の着弾を待ちます|Back into the wider angle and wait for the next hit.
外周に帯が残っています|Lines remain at the edge.
中央寄りで次の攻撃に備えます|Move inward for the next attack.
帯は通過しました|The lines have cleared.
中央で次の攻撃に備えます|Prepare at center.
今、ボスを見て{}組で4人頭割り|Face the boss now. Stack with {1}.
左のMT|MT on the left
右のST|ST on the right
残る帯にも注意|Avoid lingering lines.
外周注意|Watch edge
待機|Hold
右・ST組|R · ST
左・MT組|L · MT
{}基準・反時計回り|{1} · CCW
{}基準・時計回り|{1} · CW
ボス基準で左右の組が逆です|Wrong side relative to the boss.
4人の頭割りから離れています|Too far from your group of four.
反対組の頭割りに近すぎます|Too close to the other stack.
別のペアの塔に入っています|You are in another pair's tower.
担当の塔に入ってください|Enter your assigned tower.
{} に線が付いています|{1} has the tether.
{} が最遠へ|{1} must be farthest away.
{} が最近へ|{1} must be closest.
片翼が仲間に重なります|The wing clips a party member.
線の円範囲が仲間に重なります|The tether AoE clips a party member.
先頭で受けた後は反対側へ|Switch sides after taking the front.
担当する直線の中に入ってください|Enter your lane.
先頭はもう少しボス寄りへ|Front player must move closer to the boss.
{}より後ろへ|Stand behind {1}.
光塵の剣・{}組目{}発目（{}・{}）|Blade {1} · hit {2} ({3} {4})
内|in
外|out
星霊の剣・残留範囲|Polarizing Strikes · aftershock
片翼の扇|Wing cone
片翼の線|Wing tether
{}塔目|Tower {1}
{}・扇|{1} cone
最遠の線|Far tether
最近の線|Near tether
北へ退避|Go north
最後のペアは塔が消えるまで中で待機|Last pair, stay inside until the tower disappears.
最後の塔を空け、次の整列に備えます|Stay clear of the final tower and prepare to line up.
第1塔（{}）を6時に|Treat the first tower ({1}) as 6 o’clock.
交代後、{}時で扇を誘導|After the swap, bait the cone at {1} o’clock.
12時で扇を誘導|Bait the cone at 12 o’clock.
詠唱中にSTと交代|Swap with ST during the cast.
{}時外周で最遠の線を取り、単独受け|Take the far tether alone at the edge at {1} o’clock.
ボス直下の{}時寄りで最近の線を取る|Take the near tether under the boss toward {1} o’clock.
塔から12時方向へ|Leave the tower toward 12 o’clock.
タンクの円と次の塔を避けます|Avoid the tank AoE and next tower.
塔内の{}寄りで2人受け|Soak as a pair on the {1} side inside the tower.
反対側の塔へ渡り、北寄りへ|Cross to the opposite tower and move toward its north edge.
同じ塔の中で北寄りへ移動|Move north inside the same tower.
{}塔目を2人で受けます|Soak tower {1} with your partner.
{}側の塔の位置で南寄りに待機|Wait on the south side of the {1} tower location.
最初の塔が出たら、その方向を6時と見ます|Use the first tower as 6 o’clock when it appears.
最初の塔の反対、12時へ|Go to 12 o’clock opposite the first tower.
最初の塔へ|Enter the first tower.
翼の発光を確認します|Watch for the glowing wing.
最初の塔を6時にして、光る翼を確認します|Use the first tower as 6 o’clock and watch for the glowing wing.
光と闇の片翼・①|Wings Dark and Light I
片翼の線・光|Light tether
片翼の線・闇|Dark tether
線の円範囲が消えたら第1塔の対角へ移動|Move opposite tower 1 once the tether circle clears.
線の着弾|Tether hit
扇処理済み|Cone resolved
塔処理済み|Tower soaked
線の円範囲を避けます|Avoid the tether AoE.
線の円範囲を単独で受けてから移動|Take the tether AoE alone before moving.
最後の塔が消えるまで中で待機|Stay in the last tower until it disappears.
12時|12 o’clock
{}・先頭|{1} · Front
{}・交代済|{1} · Swapped
{}・後列|{1} · Back
{}の列へ|Join the {1} line.
今回は先頭|Your turn in front.
ボスに近づき、1人で前へ|Move closer to the boss, ahead of the group.
{} が先頭|{1} in front.
直線の中で後ろに並びます|Line up behind them inside the lane.
残留回避|Dodge repeat
光と闇の直線から出ます|Step out of the light and dark lines.
最後の爆発を回避|Dodge the last blast.
先頭で受けたので、次は反対側へ|You took the front. Switch sides next.
再爆発後も同じ側の列へ|Rejoin the same side after the blast.
光耐性↓|Light vuln
闇耐性↓|Dark vuln
{}LB3をゲージの点灯中に発動|Use {1} LB3 when the gauge lights up.
{} または画面下のボタン|Press {1} or use the button below.
{}LB3を確認|Watch for {1} LB3.
集まって次の攻撃に備えます|Group up for the next attack.
{}LB3|{1} LB3
集合|Group up
右始動|Right start
左始動|Left start
もう1発待機|Hold one hit
視点を{}へ {}°|Turn {1} {2}°
{}組目・内|Pair {1} · In
{} {}から|{1} from {2}
{}側|{1} side
{}上|On {1}
{} メイン|{1} primary
{} サブ|{1} secondary
`);
catalog(`最高|Best
連続成功|Streak
自己ベスト|Best
ミス分析|Mistakes
本番の記録|Raid stats
成功率|Clean rate
完走成功|Clean clears
対象の挑戦|Full attempts
ミスの多い場面|Most missed
直近のミス|Recent mistakes
まだミスはありません|No mistakes recorded
失敗|Failed
途中練習|Checkpoint
全体練習|Full attempt
現在のタブの記録です。先頭から本番モードで始め、ミスもダメ低もなく最後まで通すと連続成功に加算します。|Stats for this tab. Start in Raid mode at the first checkpoint and finish without mistakes or Damage Down to extend your streak.
途中開始とリトライはミス分析のみ。お手本は記録しません。|Checkpoint runs and retries count only toward mistakes. Demos are excluded.
直近100件を集計。場面を選ぶと同じギミックから練習できます。|Based on the last 100 mistakes. Pick a checkpoint to practice it.
この場面を練習|Practice here
保存できないため、このページを開いている間だけ記録します。|Storage unavailable. Stats last until you leave this page.
このタブは記録がありません|No attempts in this tab yet
{} 回|{1} times
タブ別の本番記録|Raid stats by tab
記録を表示|View stats
`);
templates.sort((a,b)=>b[2]-a[2]);
const cache=new Map();
function convert(s){
 if(!japanese.test(s))return s;
 if(exact.has(s))return exact.get(s);
 if(s.includes('。'))return s.split('。').filter(Boolean).map(english).join(' ').trim();
 if(/^(MT|ST|H[12]|D[1-4])　/.test(s))return s.split('　').map(english).join(' · ');
 for(const [re,out] of templates){
   const m=re.exec(s);
   if(!m)continue;
   const result=out.replace(/\{(\d+)\}/g,(_,i)=>english(m[+i]));
   if(!japanese.test(result))return result;
 }
 for(const delim of [' ／ ',' ＋ ','　','、',' ・ ',' / ',' ','・']){
   if(!s.includes(delim))continue;
   const text=s.split(delim).map(english).join(delim==='、'?', ':delim===' ／ '?' / ':delim===' ＋ '?' + ':delim.includes('・')?' · ':' ');
   if(!japanese.test(text))return text;
 }
 for(const [k,v] of exact){
   if(s.startsWith(k)&&!japanese.test(s.slice(k.length)))return v+s.slice(k.length);
 }
 return s;
}
export function english(raw){
 const s=String(raw).trim();
 if(!japanese.test(s))return s;
 if(cache.has(s))return cache.get(s);
 const result=convert(s);
 if(cache.size>3500)cache.clear();
 cache.set(s,result);
 return result;
}
const attrs=['title','aria-label','aria-description','aria-valuetext','label','placeholder','alt','content'];
const originals=new WeakMap();
export const isEnglish=()=>typeof document!=='undefined'&&document.documentElement?.lang==='en';
export const localized=s=>isEnglish()?english(s):s;
export function installLanguage(refresh){
 const button=document.getElementById('language');
 const key='fru-language';
 const params=new URLSearchParams(location.search);
 let language=params.get('lang');
 if(!['ja','en'].includes(language)){
   try{language=localStorage.getItem(key)}catch{}
 }
 const root=document.documentElement;
 const options={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs};
 function apply(node,key,raw){
   if(!raw)return;
   const old=originals.get(node)?.[key];
   const source=old&&old.rendered===raw?old.source:raw;
   if(!japanese.test(source))return;
   const rendered=isEnglish()?source.replace(source.trim(),()=>english(source)):source;
   if(raw===rendered)return;
   if(!originals.has(node))originals.set(node,Object.create(null));
   originals.get(node)[key]={source,rendered};
   if(key==='#')node.data=rendered;
   else node.setAttribute(key,rendered);
 }
 function walk(node){
   if(node.nodeType===3){if(node.parentNode===button)return;apply(node,'#',node.data);return}
   if(node.nodeType!==1||node===button||['SCRIPT','STYLE','SVG'].includes(node.tagName))return;
   for(const key of attrs)if(node.hasAttribute(key))apply(node,key,node.getAttribute(key));
   for(const child of node.childNodes)walk(child);
 }
 // UI updates are localized before paint without replacing controls, losing
 // focus, changing option values or touching the underlying encounter data.
 const observer=new MutationObserver(changes=>{
   observer.disconnect();
   try{
     for(const c of changes){
       if(c.type==='attributes')apply(c.target,c.attributeName,c.target.getAttribute(c.attributeName));
       else if(c.type==='characterData')walk(c.target);
       else for(const child of c.addedNodes)walk(child);
     }
   }finally{observer.observe(root,options)}
 });
 function set(lang,save){
   observer.disconnect();
   root.lang=lang;
   button.textContent=lang==='ja'?'EN':'日本語';
   button.lang=lang==='ja'?'en':'ja';
   button.title=lang==='ja'?'English':'日本語に切り替え';
   if(save){
     try{localStorage.setItem(key,lang)}catch{}
     const u=new URL(location.href);u.searchParams.set('lang',lang);
     history.replaceState(null,'',u);
     refresh();
   }
   walk(root);
   if(lang==='en')observer.observe(root,options);
 }
 button.onclick=()=>{button.blur();set(isEnglish()?'ja':'en',true)};
 set(language==='en'?'en':'ja',false);
}
