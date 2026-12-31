# _archived - mobile adaptation (backed up, not in use)

The site is desktop-only again, like a 2008 personal homepage: a fixed 980px
table layout that simply overflows (or gets scaled by the browser) on small
screens. Everything that used to adapt the layout to phones/tablets was removed
from the live files and is kept here for reference:

| File | Content |
|------|---------|
| `style-responsive.css` | `img { max-width: 100% }` fluid-image rule and the `@media (max-width: 1000px)` block (95% width wrappers, sidebar stacked under the main column, smaller nav links, fluid konsole) from `css/style.css` |
| `viewport-and-misc.html.txt` | the `<meta name="viewport">` tag that was in all 9 pages, the fluid sizing of the About-page desktop image, and the YouTube `playsinline` flag |

## Restore

1. Append the contents of `style-responsive.css` to `css/style.css`.
2. Add `<meta name="viewport" content="width=device-width, initial-scale=1.0">` to the `<head>` of each page listed in `viewport-and-misc.html.txt`.
3. Optionally re-add the inline `max-width` style and `playsinline: 1` as described there.
