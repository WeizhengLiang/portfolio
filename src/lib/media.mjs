// Says which files a clip has. The page and `npm run todo` both ask here.
import { existsSync } from 'node:fs'
/** @param {string} id @param {URL} folder the public folder, ending in a slash */
export const media = (id, folder) => ({ video: existsSync(new URL(`media/${id}.mp4`, folder)), still: existsSync(new URL(`media/${id}.jpg`, folder)) })
