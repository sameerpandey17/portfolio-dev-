# Sameer Pandey

Personal portfolio built with the Next.js App Router and TypeScript.

## Updating the portfolio

- Edit [src/data/content.ts](src/data/content.ts) for the introduction, projects, education, tools and contact links.
- Keep the Airflow introduction conversational. [Sameer’s pull requests](https://github.com/apache/airflow/pulls?q=is%3Apr+author%3Asameerpandey17) automatically include new work, so there’s no count or list of individual fixes to maintain.
- Keep existing project IDs stable for bookmarks. Each entry in `projects` needs a summary, details, stack and repository. Add an optional demo label and URL when available.
- Replace [public/resume.pdf](public/resume.pdf) in place. The original URL and the alternate résumé route serve the same file. Check the PDF's Portfolio link and review any contact details before publishing.

## Local review

Run `npm ci`, then `npm run dev -- --hostname 127.0.0.1`. For a production preview run `npm run lint`, `npm run build` and `npm run start -- --hostname 127.0.0.1`. Open [the preview](http://127.0.0.1:3000).

Check light and dark mode, the project disclosures, phone layout, résumé download and legacy anchors. The production domain is configured in the existing Vercel project. Keep its domain assignments and the other portfolio's redirects intact.

## Credits

Geist by Vercel, Lucide, Simple Icons and the [Apache Airflow mark from Devicon](https://github.com/devicons/devicon/blob/master/icons/apacheairflow/apacheairflow-original.svg). Brand marks belong to their respective owners.

## License

MIT License.
