# Design system

The page uses existing espresso, cream, oat, caramel and green theme values, with serif headings (`Playfair Display`, Georgia fallback) and sans-serif body (`Inter`, Arial fallback). Those preferred fonts are not bundled and will fall back if unavailable locally. The main content is capped at 1200px, with responsive grids, restrained borders, product image ratios, 250–300ms transitions and a dark shared footer. The global reduced-motion rule removes transition and animation duration; the event carousel does not autoplay.

Desktop product and customer grids use four columns; CSS switches to two at 900px and below. The brand grid uses five columns on desktop and two on small screens. The shared header switches to an expandable mobile menu. Layout is content-driven except for deliberate photographic aspect ratios. These are implementation breakpoints, not a claim of visually verified viewport results.
