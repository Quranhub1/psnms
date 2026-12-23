# Admission email notification endpoint

This is a small PHP endpoint for the existing static St. Prosper College website. It does not convert the website to PHP.

## Install on Webstar

1. In DirectAdmin File Manager, open `public_html`.
2. Create a folder named `api` if it does not exist.
3. Upload `admission-mail.php` into `public_html/api/`.
4. Edit the file on the server and replace the `MAIL_API_TOKEN` placeholder with a random secret of at least 48 characters.
5. Keep the token private. Do not commit the real token to GitHub or send it in chat.

## Configure Cloudflare

In the `prosper-shs-api` Worker, add a Secret named `MAIL_API_TOKEN` with exactly the same token. The endpoint URL defaults to `https://spchs.ac.ug/api/admission-mail.php`.

Deploy the updated Worker from the repository root with:

```powershell
npx wrangler deploy --config cloudflare/worker/wrangler.toml
```

The Worker inserts the application into D1 before attempting the email call. If the email call fails, the application remains in D1 and in the Admin Portal.

## Important

The PHP endpoint uses the hosting account's local PHP `mail()` transport. A successful response means the host accepted the message for processing; it is not proof of final inbox delivery. Test with a real submission and check both the destination inbox and spam folder.
