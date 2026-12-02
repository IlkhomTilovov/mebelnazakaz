# Architecture
- Store color-image variants in `products.color_variants` JSONB, separately from specification attributes; shared parsing keeps admin, cards, and details compatible with older products.
- Keep color selection local to each product view and pass its label and image to the existing cart API; do not change cart identity rules.
- Store optional hex swatches with color variants and allow image-free colors; preserve legacy images and use the main product image when a color has none.