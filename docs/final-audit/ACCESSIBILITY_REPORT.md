# Accessibility

Keyboard navigation, actual tab order, visible focus, contrast, modal keyboard behavior, screen-reader behavior and responsive readability are BLOCKED: no browser was available. No formal accessibility compliance claim is made.

Source evidence only: `src/css/app.css:50` declares `:focus-visible`; `home.css:3-4` provides a skip link; `src/css/app.css:64` includes reduced-motion rules; forms and several buttons have labels or accessible names. F15.3 Help tests exercise FAQ accordion controls and profile tests exercise input labels in jsdom. These checks do not establish effective focus visibility, color contrast or complete accessibility.
