# Deploy web cá nhân

Web là file tĩnh, không cần build. Chọn **một** trong hai cách. Web lên mạng là công khai, ai cũng xem được.

Xem thử trước khi đưa lên:

```bash
open ~/developer/personal-site/index.html
```

## Cách A: GitHub Pages

1. Trên github.com, tạo repo **public** tên `trungvu0612.github.io`, để trống (không README). Gói Free chỉ bật được Pages cho repo public. Nếu repo này đã có web khác thì đặt tên khác, ví dụ `personal-site`.
2. Commit và push:

```bash
cd ~/developer/personal-site
git init -b main
git add .
git commit -m "feat: web ca nhan"
git remote add origin https://github.com/trungvu0612/trungvu0612.github.io.git
git push -u origin main
```

3. Trên repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh `main`, thư mục `/ (root)`, bấm **Save**.
4. Chờ vài phút rồi mở `https://trungvu0612.github.io` (nếu đặt tên khác: `https://trungvu0612.github.io/<tên-repo>`).

File `.nojekyll` đã có sẵn để GitHub phục vụ nguyên file, không chạy Jekyll.

Tài liệu: [chọn nguồn publish](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [tạo site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Cách B: Cloudflare Pages

**Kéo thả (nhanh nhất, không cần git):** đăng nhập Cloudflare → Workers & Pages → **Create application** → **Get started** → **Drag and drop your files** → đặt tên dự án → kéo thư mục `personal-site` vào → **Deploy site**.

**Nối với GitHub (tự deploy mỗi lần push):** push lên một repo như bước 2 ở trên, rồi tạo dự án Pages từ repo đó. Framework preset: None. Build command: `exit 0`. Build output directory: `/`.

Lưu ý: dự án đã tạo bằng cách nối Git thì sau này không đổi sang kéo thả được. Cloudflare cũng đang hướng dự án mới sang Workers (static assets), giao diện có thể khác các bước trên.

Tài liệu: [kéo thả](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [nối Git](https://developers.cloudflare.com/pages/get-started/git-integration/) · [web HTML tĩnh](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)

`DEPLOY.md` nằm trong thư mục nên cũng được đưa lên theo. Không muốn thì chuyển nó ra ngoài trước khi deploy.
