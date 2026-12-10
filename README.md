# ~/garden

A digital garden kept as a lab notebook. Built with [Quartz](https://quartz.jzhao.xyz) and published to GitHub Pages by the Quartz GitHub Action on every push to `main`.

Live at: https://benajibayassine.github.io/digitalgarden

## Adding an entry

1. Copy `templates/entry.md` into `content/notes/` (writing) or `content/works/` (things you make).
2. Fill in the frontmatter: `title`, `no` (next entry number), `date`, `status` (`seedling`, `budding` or `evergreen`) and `tags`.
3. Put any images, PDFs or audio in `content/attachments/` and embed them as shown in the template.
4. Commit to `main`. The site rebuilds in about a minute.

You can do all of this from github.com in a browser, phone included: use "Add file" in the folder you want.

## Files

- `content/`: everything published on the site
- `templates/`: the entry template (not published)
- `quartz.config.yaml`: site settings (title, colors, fonts, plugins)
- `quartz/styles/custom.scss`: the lab-notebook look
- `.github/workflows/deploy.yml`: build and deploy

## Still to set up

- **Analytics**: create a free GoatCounter account and put its code in `quartz.config.yaml` (see the comment there).
- **Comments**: turn on Discussions in this repository, install the giscus app, then fill in and enable the `comments` plugin.
- **Email subscriptions**: create a Buttondown account and add its signup form to `content/subscribe.md`.
