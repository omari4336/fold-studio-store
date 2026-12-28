# Fold Studio

[Live website](https://omari4336.github.io/fold-studio-store/) · [Store](https://omari4336.github.io/fold-studio-store/store.html) · [Terms](https://omari4336.github.io/fold-studio-store/legal.html#terms)

The project card loads a scaled, non-interactive iframe of the real store when it approaches the viewport. Follow the E-Store link to shop. The preview and the standalone store are separate document loads. Each load requests products and categories once.

A static software studio and demo shop, built with HTML, CSS and browser JavaScript. Open index.html in Chrome. Internet access is needed for the Fake Store catalog. No build step, account or payment is involved. The contact address is illustrative.

## Walkthrough

- Switch language on Home or Legal. The document direction changes with the language. The theme starts from the OS preference and remembers a manual selection.
- In Store, try typing shirt, choose a category, then sort by price. The 300 ms timer cancels the previous search on every keystroke. Only the filtered, sorted results are sliced into groups of eight.
- Grid and List change one class on the products container. CSS controls layout. aria-pressed reports the current choice.
- Open a product, add it to the bag, press Escape and reload. Quantities and product details are saved locally because the demo service does not persist carts.
- The footer links select the legal panel by URL hash. Use the arrow keys or Home and End on the tabs.

## Screens

![Home](screens/index.png)
![Store](screens/store.png)
![Policies](screens/legal.png)
![Arabic terms on mobile](screens/arabic.png)

## Catalog checks

During a fresh load, each endpoint returned HTTP 200 once per page load in Chrome.

| Request                                          | Response      |
| ------------------------------------------------ | ------------- |
| GET https://fakestoreapi.com/products            | 200, 20 items |
| GET https://fakestoreapi.com/products/categories | 200           |

To reproduce, open DevTools → Network, filter by Fetch/XHR, clear the log and reload store.html. Changing a filter or page does not fetch the catalog again.

![Chrome Network panel showing both successful Fetch requests](screens/network.png)

## Development note

OpenAI Codex generated the implementation, documentation and browser tests for this project from the assignment brief. Screenshots show the running site and its live catalog requests.

