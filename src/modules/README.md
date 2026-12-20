# Domain modules

The Foundation stage defines module boundaries only. Feature implementations are added in later stages.

- auth: account registration, OAuth and roles
- products: catalog, localized content, categories and bundles
- orders: cart, checkout and immutable order snapshots
- payments: PayPal webhooks and manually reviewed transfers
- video: direct browser upload and Bunny Stream playback
- telegram: account linking, notifications and access tasks
- feedback: six-month feedback entitlement and Telegram hand-off
- analytics: customer revenue, orders and product performance

Do not place provider secrets in source code or commit them to GitHub.
