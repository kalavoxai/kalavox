# KalaVox LOCKED SPEC

## Account
- Signup mandatory 1,2,3: Email code verified, WhatsApp OTP verified, Facebook connected. No duplicate email, WhatsApp, Facebook ID.
- Follow KalaVox Facebook/TikTok optional, cannot auto-follow, not blocking coins.
- Password minimum 10 characters, letter + number.
- Login email/username + password. Facebook is identity check, not main login.
- Devices: 1 Mobile/Tablet + 1 Desktop active. New same-type login kicks out old same-type only. Message: Logged out, account signed in on another device. Remember login 30 days.
- Email change: password + new email code + WhatsApp OTP, old email notified, no duplicate, 30-day cooldown after change.
- WhatsApp change: password + new WhatsApp OTP + email code, no duplicate, 30-day cooldown after change.
- Facebook change: no self-service, permanent identity anchor, admin manual review only.
- Delete account: password + WhatsApp OTP, 30-day grace, login cancels, after 30 days data/creations deleted, unused coins forfeited no refund, email/WhatsApp/Facebook blocked re-register 12 months.

## Coins
- Signup 20 Free Coins after 1,2,3 complete.
- Referral 1 coin after friend verifies, max 20 referral coins, no self-referral.
- Separate balances: Paid Coins (bought) and Free Coins (signup/referral/bonus). Never mix in one generation.
- Generate toggle: Personal uses Free Coins, Commercial uses Paid Coins. Commercial cannot top up with Free Coins.
- Deduct on submit, balance updates immediately, auto refund full if system fail/no output/corrupted.
- Subjective dislike voice/style/pronunciation: no refund. Wrong song/lyrics due system bug: admin review refund if proven.
- 1 concurrent job per account, Paid and Free same.
- Queue ratio 3 Paid : 1 Free, show position + estimated wait.
- Generation cost AI Music: Song Standard 10 coins, Song Premium 20 coins, Song Licensed 50 coins.
- Generation cost AI Cover Image: 10 coins.
- Generation cost AI Video: Template Video 50 coins, Standard Video 15s 120 coins, Premium Video 15s 150 coins, Hero Video 8s 400 coins.
- Same cost Paid Coins or Free Coins, licence depends coin source. Free Coins normally max 40, higher tiers require Paid Coins or bonus.
- Song Cover vocal conversion cost/API: pending record, not AI Cover Image.
- Paid Coins price: 1 coin RM0.10, 10 coins RM1.00, no discount, manual payment no gateway fee. Packages 100/RM10, 300/RM30 Most Popular, 600/RM60, 1000/RM100 Best for Creators, 3000/RM300 Serious Creators.
- Magic Box Add-On: 1 Edit RM60, 5 Edits RM270, 10 Edits RM500. 1 Edit = 1 Try, no free re-try taste.
- Movie: Package 1 Short RM988, Package 2 Standard RM1,988, Package 3 Premium RM2,988, Custom quoted.

## Paid Account vs Paid Generation - HYBRID LOCKED
- Paid Account: once buy coins, Paid forever, even balance zero.
- Paid Account features forever: queue priority, Private, own logo setting, Paid badge.
- Commercial rights per generation, based on coin source, not account alone.
- Paid Coins generation: commercial, clean or own logo, MP3 download, licence certificate.
- Free Coins generation: personal only, KalaVox watermark, no commercial, even if account Paid. Prevents cheap one-time buyer farming free commercial songs forever.
- First purchase retroactive exception: existing unexpired free creations convert to commercial, watermark removed, own logo, MP3, Private, commercial rights.
- Queue priority only new jobs after Paid.

## Watermark and Logo
- Free generation: visual watermark only, audio clean.
- Design: mic + circle + sparkle icon left, KalaVox text, horizontal, bottom-right, semi-transparent, about 18% width, cover/video/thumbnail/shared image, cannot move/resize/remove.
- Overlay inside KalaVox, burned into exported/shared Free file.
- - Final watermark file: /watermark.svg approved, transparent, dark semi-transparent pill, white Kala + light purple Vox, readable on white and dark cover, small size.
- Paid own logo: PNG transparent recommended, min 500px wide, max 2MB, 1 active logo, replace anytime, fixed bottom-right same size, moderation/admin review if flagged, rejected not shown, no logo = clean.
- Paid logo applies only to Commercial/Paid Coins generations and retroactively converted creations, not future Free Coins generations.

## Commercial Scope
- Commercial generation: monetise YouTube/TikTok/Facebook, sell/distribute, business promotion/ads/events, no royalty to KalaVox.
- Original melody/lyrics rights remain original composer/publisher, user responsible licence if required.
- Cannot claim voice is original singer, cannot use singer name/photo to mislead.
- KalaVox licence covers generated arrangement, cover image, platform output only.
- Personal/Free generation: personal sharing only, no monetisation/selling.

## Storage Expiry - LOCKED A
- Personal Music/Cover: 14 days, then server file deleted.
- Commercial Music/Cover: kept forever, no expiry.
- Video: 24 hours all, Personal and Commercial, download now, large file.
- Retroactively converted creations: Music/Cover expiry cancelled, kept forever. Video already expired cannot restore.
- Library countdown: Personal Music/Cover days left, Commercial Music/Cover Kept forever, Video hours left.
- Warn before generate and in Library: download and save own copy, especially Video 24 hours.

## Library / Admin
- Library shows Paid Coins balance and Free Coins balance separately, generation licence type Personal/Commercial, expiry countdown.
- MP3 download only Commercial generations. Personal share with watermark.
- Private: owner only, share link disabled, back to Public share link works.
- Admin: users, 1,2,3 verification, Paid/Free balances, referrer, ban, adjust coins by type, pending payments confirm/reject, generations licence/coin source.

## Pending / Add On
- Cover input method A-E pending API capability: upload MP3, YouTube/TikTok link, song library, record voice, title+lyrics text.
- Settings page needed: change email/WhatsApp, delete account, upload logo, devices.
- Library text update to match Storage A and Paid/Free coin balances.