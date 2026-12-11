# CLAUDE.md

## Blog posts

Every blog post needs a hero image. Do not publish a post (remove `draft: true`) until it has one.

When you create a post at `src/content/blog/<slug>.mdx`:

1. Create the folder `public/post/<slug>/`, named with the post's slug.
2. Put the hero image in it as `hero.webp`. The name and format must match exactly. The post page and the `Hero` component load `/post/<slug>/hero.webp`, so a `hero.jpg` or `hero.png` shows a broken image.
3. If the photo is from Unsplash, set `heroAccount` (the photographer's Unsplash username) and `heroPhotographer` (their display name) in the frontmatter. The photo credit badge only shows when both are set.

Until the hero image is in place, keep `draft: true` in the frontmatter.
