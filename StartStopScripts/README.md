# StartStopScripts: PDF Intelligence documents site

Windows batch scripts that publish the documents site to Vercel and take it offline. Each run writes a timestamped log to [logs/](logs/).

| | |
|---|---|
| **Live URL** | https://pdf-intelligence-sow.vercel.app (password protected) |
| **Vercel project** | `pdf-intelligence-sow` (team `saurabh-kumar-vermas-projects`) |
| **Deployed folder** | `SOW-HTML/` in the project root |
| **Password gate** | `SOW-HTML/middleware.js`; the password is the `PASSWORD` setting of the Vercel project |

## Which file do I run?

Not sure? Double-click **`vercel-menu.bat`**.

| I want to... | Run | What happens |
|---|---|---|
| Publish the site as it is | `start-vercel.bat` | Deploys `SOW-HTML` and checks that the site answers 401 without the password |
| Rebuild the documents first, then publish | `start-vercel.bat rebuild` | Runs `build/rebuild-site.sh`, which calls the skill `publish-releases-site` (`build_documents_site.py`) with `site-manifest.json` in the project root: it copies the listed documents into `SOW-HTML/Delivery`, renders the landing page from the manifest, checks links, then deploys |
| Take the site offline for a while | `pause-vercel.bat` | Visitors see "This review site is paused". Nothing is deleted |
| Bring it back after a pause | `start-vercel.bat` | The full site is published again at the same URL |

There is no delete script on purpose. Deleting the project is done in the Vercel dashboard.

## Token and password

- The scripts read `VERCEL_TOKEN` from `.env` in the project root, and fall back to `SOW-HTML/.env`.
- The token is passed as an environment variable. It is never put on a command line and the log shows only its first six characters.
- The site password is not used by these scripts. Do not put it in any script or log.
- `.env` files must stay out of the deployment (`SOW-HTML/.vercelignore`).

## Rebuild needs

`start-vercel.bat rebuild` needs Git Bash (`bash`) and Python on PATH. The build script is in the shared skills folder (`publish-releases-site/scripts/`), as is the page renderer (`create-epic-lld/scripts/render_md.py`). To add a card or a document folder, edit `site-manifest.json`. Set `SKILLS_DIR` if the skills folder moves.

## Notes

- Keep CRLF line endings in the `.bat` files, otherwise `cmd.exe` fails with "The system cannot find the batch label specified".
- First run on a new computer: install Node.js; the script installs the Vercel CLI if it is missing.
